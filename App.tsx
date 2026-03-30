
import React, { useState, useEffect } from 'react';
import { UserProfile, MealPlanResponse, AnalysisResult, Meal, DailyPlan, ShoppingItem, AppView, WeightLog, KetoneLog, MeasurementLog, SavedMealPlan, DietType, ActivityLevel, IntermittentFasting, PlanDuration, UserPersonalData, UserCredits, CREDIT_COSTS, FREE_TIER } from './types';
import { generateMealPlan, generateAlternativeMeal } from './services/geminiService';
import { calculateAnalysis } from './utils/analysis';
import { InputForm } from './components/InputForm';
import { PlanDisplay } from './components/PlanDisplay';
import { AdviceScreen } from './components/AdviceScreen';
import { AnalysisView } from './components/AnalysisView';
import { Sidebar } from './components/Sidebar';
import { ShoppingListView } from './components/ShoppingListView';
import { RecipeDetailView } from './components/RecipeDetailView';
import { AllRecipesView } from './components/AllRecipesView';
import { ProgressView } from './components/ProgressView';
import { PlanHistoryView } from './components/PlanHistoryView';
import { ChatWidget } from './components/ChatWidget';
import { AuthScreen } from './components/AuthScreen';
import { 
  auth, 
  subscribeToAuthChanges, 
  logOut, 
  User,
  getMealPlansFromFirestore,
  saveMealPlanToFirestore,
  deleteMealPlanFromFirestore,
  updateMealPlanInFirestore,
  saveUserProfileToFirestore,
  getUserProfileFromFirestore,
  saveUserPersonalDataToFirestore,
  getUserPersonalDataFromFirestore,
  getUserCreditsFromFirestore,
  consumeFreePlan,
  deductCreditsFromUser,
  addCreditsToUser,
  initializePlanUsage,
  incrementPlanModification,
  updateUserLastLogin,
  initializeUserCredits
} from './services/firebase';
import ProfileSetupModal from './components/ProfileSetupModal';
import UserProfileView from './components/UserProfileView';
import CreditBadge from './components/CreditBadge';
import CreditPurchaseModal from './components/CreditPurchaseModal';
import InsufficientCreditsModal from './components/InsufficientCreditsModal';
import { ChefHat, Menu, ArrowLeft, ShoppingCart, ShieldAlert, LogOut } from 'lucide-react';
import { RECIPE_LIBRARY } from './constants';

const STORAGE_KEYS = {
  PROFILE: 'keto_genius_profile',
  ANALYSIS: 'keto_genius_analysis',
  PLAN: 'keto_genius_plan',
  SHOPPING: 'keto_genius_shopping',
  DISCLAIMER: 'keto_genius_disclaimer_accepted_v1',
  THEME: 'keto_genius_theme',
  PLAN_HISTORY: 'keto_genius_plan_history'
};

// --- DEFAULT STATE DEFINITIONS (Source of Truth) ---
// Questo garantisce che se aggiungiamo campi in futuro, i vecchi salvataggi non rompano l'app
const DEFAULT_PROFILE: UserProfile = {
    age: 30,
    weight: 70,
    height: 170,
    gender: 'female',
    startDate: new Date().toISOString().split('T')[0],
    weightHistory: [],
    ketoneHistory: [],
    measurementHistory: [],
    activityLevel: ActivityLevel.SEDENTARY,
    sleepQuality: 'average',
    stressLevel: 'medium',
    waterIntake: 'medium',
    dietType: DietType.KETO,
    fastingType: IntermittentFasting.NONE,
    mealSizePreference: 'balanced',
    cookingTime: 'moderate',
    allergies: '',
    foodDislikes: '',
    goal: 'Benessere',
    targetWeight: 65,
    targetDate: new Date().toISOString().split('T')[0],
    planDuration: PlanDuration.WEEKLY,
    priorityFocus: 'variety',
    extraNotes: '',
    macroPreferences: {
        isCustom: false,
        carbsRatio: 5,
        proteinRatio: 25,
        fatRatio: 70,
        calories: 0 // 0 means auto-calculated
    }
};

// Helper: Deep Merge per recuperare i dati salvati senza perdere i nuovi campi del codice aggiornato
const loadAndSanitizeProfile = (): UserProfile | null => {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.PROFILE);
    if (!saved) return null;
    
    const parsed = JSON.parse(saved);
    
    // Merge Strategy: Default < Parsed. 
    // Se un campo manca in 'parsed' (vecchia versione), viene usato 'default'.
    // Se un campo esiste in 'parsed', viene mantenuto.
    return {
        ...DEFAULT_PROFILE,
        ...parsed,
        // Nested objects need explicit merge to avoid overwriting defaults with undefined
        macroPreferences: { 
            ...DEFAULT_PROFILE.macroPreferences, 
            ...(parsed.macroPreferences || {}) 
        },
        // Ensure arrays are arrays
        weightHistory: Array.isArray(parsed.weightHistory) ? parsed.weightHistory : [],
        ketoneHistory: Array.isArray(parsed.ketoneHistory) ? parsed.ketoneHistory : [],
        measurementHistory: Array.isArray(parsed.measurementHistory) ? parsed.measurementHistory : [],
    };
  } catch (e) {
    console.error("Error migrating profile data", e);
    return null; // Fallback to null (user creates new) if corruption matches
  }
};

const loadInitialState = <T,>(key: string, fallback: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch (e) {
    console.warn(`Errore nel caricamento di ${key}`, e);
    return fallback;
  }
};

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [firestoreLoaded, setFirestoreLoaded] = useState(false);
  const [previousUserId, setPreviousUserId] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges(async (user) => {
      const newUserId = user?.uid || null;
      
      if (previousUserId !== null && previousUserId !== newUserId) {
        setFirestoreLoaded(false);
        setPlanHistory([]);
        setUserProfile(null);
        setMealPlan(null);
        setAnalysis(null);
        setUserPersonalData(null);
        setShowProfileSetupModal(false);
      }
      
      if (user) {
        try {
          await updateUserLastLogin(user.uid, user.email || undefined);
          await initializeUserCredits(user.uid, user.email || undefined);
        } catch (error) {
          console.error('Error updating user login:', error);
        }
      }
      
      setPreviousUserId(newUserId);
      setCurrentUser(user);
      setAuthLoading(false);
    });
    
    return () => unsubscribe();
  }, [previousUserId]);

  useEffect(() => {
    const loadFromFirestore = async () => {
      if (!currentUser || firestoreLoaded) return;
      
      try {
        const firestorePlans = await getMealPlansFromFirestore(currentUser.uid);
        
        if (firestorePlans.length > 0) {
          setPlanHistory(firestorePlans as SavedMealPlan[]);
          console.log('Loaded', firestorePlans.length, 'plans from cloud');
        } else {
          const localPlans = loadInitialState<SavedMealPlan[]>(STORAGE_KEYS.PLAN_HISTORY, []);
          if (localPlans.length > 0) {
            console.log('Migrating', localPlans.length, 'local plans to cloud');
            const migratedPlans: SavedMealPlan[] = [];
            for (const plan of localPlans) {
              const firestoreId = await saveMealPlanToFirestore(currentUser.uid, { ...plan, id: '' });
              migratedPlans.push({ ...plan, id: firestoreId });
            }
            setPlanHistory(migratedPlans);
          }
        }

        const firestoreProfile = await getUserProfileFromFirestore(currentUser.uid);
        if (firestoreProfile) {
          const mergedProfile = { ...DEFAULT_PROFILE, ...firestoreProfile };
          setUserProfile(mergedProfile);
          console.log('Loaded profile from cloud');
        }

        const personalData = await getUserPersonalDataFromFirestore(currentUser.uid);
        if (personalData) {
          setUserPersonalData(personalData);
          setIsNewRegistration(false);
          console.log('Loaded personal data from cloud');
        } else {
          setShowProfileSetupModal(true);
        }

        setCreditsLoading(true);
        try {
          const credits = await getUserCreditsFromFirestore(currentUser.uid);
          setUserCredits(credits);
          console.log('Loaded credits from cloud:', credits);
        } catch (creditErr) {
          console.error('Error loading credits:', creditErr);
          // Set default credits on error
          setUserCredits({ balance: 100, freePlansRemaining: 10, totalPaidCredits: 0, lastUpdated: new Date().toISOString() });
        } finally {
          setCreditsLoading(false);
        }
        
        setFirestoreLoaded(true);
      } catch (err) {
        console.error('Error loading from Firestore:', err);
        setCreditsLoading(false);
        setFirestoreLoaded(true);
      }
    };
    
    loadFromFirestore();
  }, [currentUser, firestoreLoaded]);

  // Theme State
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
      const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
      return (savedTheme === 'light' || savedTheme === 'dark') ? savedTheme : 'light';
  });

  // Inizializzazione con Sanitizzazione
  const [userProfile, setUserProfile] = useState<UserProfile | null>(() => loadAndSanitizeProfile());
  
  // Stato temporaneo per pre-caricare scelte dalla home
  const [tempProfile, setTempProfile] = useState<UserProfile | null>(null);
  
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(() => 
    loadInitialState(STORAGE_KEYS.ANALYSIS, null)
  );
  
  const [mealPlan, setMealPlan] = useState<MealPlanResponse | null>(() => 
    loadInitialState(STORAGE_KEYS.PLAN, null)
  );
  
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>(() => 
    loadInitialState(STORAGE_KEYS.SHOPPING, [])
  );

  const [planHistory, setPlanHistory] = useState<SavedMealPlan[]>(() => 
    loadInitialState(STORAGE_KEYS.PLAN_HISTORY, [])
  );

  // Disclaimer state
  const [showDisclaimer, setShowDisclaimer] = useState(() => !localStorage.getItem(STORAGE_KEYS.DISCLAIMER));

  // Personal data state
  const [userPersonalData, setUserPersonalData] = useState<UserPersonalData | null>(null);
  const [showProfileSetupModal, setShowProfileSetupModal] = useState(false);
  const [isNewRegistration, setIsNewRegistration] = useState(false);

  // Credit system state
  const [userCredits, setUserCredits] = useState<UserCredits | null>(null);
  const [creditsLoading, setCreditsLoading] = useState(true);
  const [showCreditPurchaseModal, setShowCreditPurchaseModal] = useState(false);
  const [showInsufficientCreditsModal, setShowInsufficientCreditsModal] = useState(false);
  const [insufficientCreditsInfo, setInsufficientCreditsInfo] = useState({ required: 0, current: 0, action: '' });
  const [currentPlanId, setCurrentPlanId] = useState<string | null>(null);

  // Determina la vista iniziale
  const [view, setView] = useState<AppView>(() => {
      if (mealPlan) return 'plan';
      if (userProfile && analysis) return 'analysis';
      return 'advice';
  });

  const [returnView, setReturnView] = useState<AppView>('plan');
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState<Meal | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Effetto di Salvataggio Automatico (PERSISTENZA LOCALE + CLOUD)
  useEffect(() => {
    if (userProfile) localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(userProfile));
    if (analysis) localStorage.setItem(STORAGE_KEYS.ANALYSIS, JSON.stringify(analysis));
    if (mealPlan) localStorage.setItem(STORAGE_KEYS.PLAN, JSON.stringify(mealPlan));
    localStorage.setItem(STORAGE_KEYS.SHOPPING, JSON.stringify(shoppingList));
    localStorage.setItem(STORAGE_KEYS.PLAN_HISTORY, JSON.stringify(planHistory));
  }, [userProfile, analysis, mealPlan, shoppingList, planHistory]);

  useEffect(() => {
    if (currentUser && userProfile && firestoreLoaded) {
      const saveProfileDebounced = setTimeout(() => {
        saveUserProfileToFirestore(currentUser.uid, userProfile)
          .catch(err => console.error('Error saving profile to cloud:', err));
      }, 2000);
      return () => clearTimeout(saveProfileDebounced);
    }
  }, [currentUser, userProfile, firestoreLoaded]);

  // Theme Toggle Handler
  const toggleTheme = () => {
      const newTheme = theme === 'light' ? 'dark' : 'light';
      setTheme(newTheme);
      localStorage.setItem(STORAGE_KEYS.THEME, newTheme);
  };

  const handleAcceptDisclaimer = () => {
    localStorage.setItem(STORAGE_KEYS.DISCLAIMER, 'true');
    setShowDisclaimer(false);
  };

  const handleAnalysisComplete = (profile: UserProfile, result: AnalysisResult) => {
    setUserProfile(profile);
    setTempProfile(null); // Clear temp
    setAnalysis(result);
    setView('analysis');
    window.scrollTo(0, 0);
  };

  // Funzione chiamata quando si clicca una dieta nella Home
  const handleStartWithDiet = (dietType?: DietType) => {
      if (dietType) {
          // Merge parziale con i default per la form
          const partial: any = { ...DEFAULT_PROFILE, dietType: dietType };
          setTempProfile(partial);
      } else {
          setTempProfile(null);
      }
      setView('form');
      window.scrollTo(0, 0);
  };

  const handleUpdateProfileFromAnalysis = (updatedProfile: UserProfile, updatedAnalysis: AnalysisResult) => {
      setUserProfile(updatedProfile);
      setAnalysis(updatedAnalysis);
  };

  const handleUpdateWeight = (newWeight: number) => {
    if (!userProfile) return;
    
    const today = new Date().toISOString().split('T')[0];
    const newLog: WeightLog = { date: today, weight: newWeight };
    
    const newHistory = [...userProfile.weightHistory];
    const todayIdx = newHistory.findIndex(h => h.date === today);
    if (todayIdx !== -1) {
      newHistory[todayIdx] = newLog;
    } else {
      newHistory.push(newLog);
    }

    const updatedProfile = { ...userProfile, weightHistory: newHistory };
    const newAnalysis = calculateAnalysis(updatedProfile);
    
    setUserProfile(updatedProfile);
    setAnalysis(newAnalysis);
  };

  const handleEditWeightLog = (index: number, date: string, weight: number) => {
    if (!userProfile) return;
    
    const newHistory = [...userProfile.weightHistory];
    newHistory[index] = { date, weight };
    newHistory.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const updatedProfile = { ...userProfile, weightHistory: newHistory };
    const newAnalysis = calculateAnalysis(updatedProfile);
    
    setUserProfile(updatedProfile);
    setAnalysis(newAnalysis);
  };

  const handleDeleteWeightLog = (index: number) => {
    if (!userProfile) return;
    const newHistory = userProfile.weightHistory.filter((_, i) => i !== index);
    const updatedProfile = { ...userProfile, weightHistory: newHistory };
    const newAnalysis = calculateAnalysis(updatedProfile);
    setUserProfile(updatedProfile);
    setAnalysis(newAnalysis);
  };

  const handleUpdateKetones = (level: number) => {
      if (!userProfile) return;
      const today = new Date().toISOString().split('T')[0];
      const newLog: KetoneLog = { date: today, level };

      const newHistory = userProfile.ketoneHistory ? [...userProfile.ketoneHistory] : [];
      // Se esiste già un log per oggi, aggiornalo, altrimenti aggiungilo
      const todayIdx = newHistory.findIndex(h => h.date === today);
      if (todayIdx !== -1) {
          newHistory[todayIdx] = newLog;
      } else {
          newHistory.push(newLog);
      }
      
      setUserProfile({ ...userProfile, ketoneHistory: newHistory });
  };

  const handleDeleteKetoneLog = (index: number) => {
      if (!userProfile || !userProfile.ketoneHistory) return;
      const newHistory = userProfile.ketoneHistory.filter((_, i) => i !== index);
      setUserProfile({ ...userProfile, ketoneHistory: newHistory });
  };

  // --- MEASUREMENTS HANDLERS ---
  const handleUpdateMeasurements = (log: MeasurementLog) => {
      if (!userProfile) return;
      
      const newHistory = userProfile.measurementHistory ? [...userProfile.measurementHistory] : [];
      
      const existingIdx = newHistory.findIndex(h => h.date === log.date);
      if (existingIdx !== -1) {
          newHistory[existingIdx] = log;
      } else {
          newHistory.push(log);
      }
      
      newHistory.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

      setUserProfile({ ...userProfile, measurementHistory: newHistory });
  };

  const handleDeleteMeasurementLog = (index: number) => {
      if (!userProfile || !userProfile.measurementHistory) return;
      const newHistory = userProfile.measurementHistory.filter((_, i) => i !== index);
      setUserProfile({ ...userProfile, measurementHistory: newHistory });
  };
  // -----------------------------

  // --- HISTORY HANDLERS ---
  const savePlanToHistory = async (plan: MealPlanResponse, profile: UserProfile): Promise<string> => {
      const tempId = `temp_${Date.now()}`;
      const newSavedPlan: SavedMealPlan = {
          id: tempId,
          name: `Piano ${profile.dietType} - ${new Date().toLocaleDateString()}`,
          createdAt: new Date().toISOString(),
          isFavorite: false,
          plan: plan,
          profileSnapshot: profile
      };
      
      // Immediately add to local state
      setPlanHistory(prev => [newSavedPlan, ...prev]);
      
      if (currentUser) {
          try {
              // Wait for Firestore to return the real ID
              const firestoreId = await saveMealPlanToFirestore(currentUser.uid, { ...newSavedPlan, id: '' });
              // Update the local state with the real ID
              setPlanHistory(prev => prev.map(p => 
                  p.id === tempId ? { ...p, id: firestoreId } : p
              ));
              console.log('Plan saved to cloud with ID:', firestoreId);
              return firestoreId; // Return the real Firestore ID
          } catch (err) {
              console.error('Error saving plan to cloud:', err);
              setError('Errore nel salvare il piano nel cloud. I dati sono salvati localmente.');
              return tempId; // Fallback to temp ID on error
          }
      }
      return tempId;
  };

  const handleLoadPlan = (savedPlan: SavedMealPlan) => {
      setMealPlan(savedPlan.plan);
      
      if (userProfile) {
          const restoredProfile: UserProfile = {
              ...DEFAULT_PROFILE,
              ...savedPlan.profileSnapshot,
              weightHistory: userProfile.weightHistory,
              ketoneHistory: userProfile.ketoneHistory,
              measurementHistory: userProfile.measurementHistory,
              startDate: userProfile.startDate,
          };
          
          setUserProfile(restoredProfile);
          
          const newAnalysis = calculateAnalysis(restoredProfile);
          setAnalysis(newAnalysis);
      }
      
      setView('plan');
  };

  const handleDeletePlan = async (id: string) => {
      setPlanHistory(prev => prev.filter(p => p.id !== id));
      
      if (currentUser) {
          try {
              await deleteMealPlanFromFirestore(currentUser.uid, id);
              console.log('Plan deleted from cloud');
          } catch (err) {
              console.error('Error deleting plan from cloud:', err);
          }
      }
  };

  const handleToggleFavoritePlan = async (id: string) => {
      const plan = planHistory.find(p => p.id === id);
      if (!plan) return;
      
      const newFavorite = !plan.isFavorite;
      setPlanHistory(prev => prev.map(p => p.id === id ? { ...p, isFavorite: newFavorite } : p));
      
      if (currentUser) {
          try {
              await updateMealPlanInFirestore(currentUser.uid, id, { isFavorite: newFavorite });
          } catch (err) {
              console.error('Error updating plan in cloud:', err);
          }
      }
  };

  const handleRenamePlan = async (id: string, newName: string) => {
      setPlanHistory(prev => prev.map(p => p.id === id ? { ...p, name: newName } : p));
      
      if (currentUser) {
          try {
              await updateMealPlanInFirestore(currentUser.uid, id, { name: newName });
          } catch (err) {
              console.error('Error renaming plan in cloud:', err);
          }
      }
  };
  // -------------------------

  const handleGeneratePlan = async () => {
    if (!userProfile || !analysis || !currentUser) return;

    // Ensure credits are loaded
    let credits = userCredits;
    if (!credits) {
      credits = await getUserCreditsFromFirestore(currentUser.uid);
      setUserCredits(credits);
    }
    
    // Check if user has credits available (free or paid)
    const hasFreePlans = credits.freePlansRemaining > 0;
    const hasPaidCredits = credits.balance >= CREDIT_COSTS.GENERATE_PLAN;
    
    if (!hasFreePlans && !hasPaidCredits) {
      setInsufficientCreditsInfo({
        required: CREDIT_COSTS.GENERATE_PLAN,
        current: credits.balance,
        action: 'generare un piano alimentare'
      });
      setShowInsufficientCreditsModal(true);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      // Generate the plan FIRST
      const plan = await generateMealPlan(userProfile, analysis);
      
      // Only deduct credits AFTER successful generation
      if (hasFreePlans) {
        const consumed = await consumeFreePlan(currentUser.uid);
        if (consumed) {
          setUserCredits(prev => prev ? { ...prev, freePlansRemaining: prev.freePlansRemaining - 1 } : null);
        }
      } else {
        const success = await deductCreditsFromUser(currentUser.uid, CREDIT_COSTS.GENERATE_PLAN, 'Generazione piano alimentare');
        if (success) {
          setUserCredits(prev => prev ? { ...prev, balance: prev.balance - CREDIT_COSTS.GENERATE_PLAN } : null);
        }
      }
      
      setMealPlan(plan);
      // Auto-save to history and wait for final Firestore ID
      const planId = await savePlanToHistory(plan, userProfile);
      if (planId && !planId.startsWith('temp_')) {
        await initializePlanUsage(currentUser.uid, planId);
        setCurrentPlanId(planId);
      }
      setView('plan');
    } catch (err) {
      console.error(err);
      setError("Impossibile generare il piano. Assicurati di aver impostato una API KEY valida.");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePurchaseCredits = async (packageId: string, credits: number, price: number, orderId: string) => {
    if (!currentUser) return;
    
    // This will be called after PayPal payment is confirmed and captured
    const newBalance = await addCreditsToUser(currentUser.uid, credits, {
      type: 'purchase',
      amount: price,
      credits: credits,
      packageId: packageId,
      description: `Acquisto ${credits} crediti`,
      paypalOrderId: orderId
    });
    
    setUserCredits(prev => prev ? { 
      ...prev, 
      balance: newBalance,
      totalPaidCredits: prev.totalPaidCredits + credits 
    } : null);
  };

  const handleSwapMeal = async (dayNumber: number, mealType: keyof DailyPlan, altName?: string) => {
    if (!userProfile || !mealPlan) return;
    const dayIndex = mealPlan.days.findIndex(d => d.day === dayNumber);
    if (dayIndex === -1) return;
    const originalMeal = mealPlan.days[dayIndex][mealType] as Meal;
    if (!originalMeal) return;

    try {
      const newMeal = await generateAlternativeMeal(originalMeal, userProfile, altName);
      const newDays = [...mealPlan.days];
      newDays[dayIndex] = { ...newDays[dayIndex], [mealType]: newMeal };
      setMealPlan({ ...mealPlan, days: newDays });
    } catch (err) {
      console.error("Failed to swap meal", err);
    }
  };

  const handleReset = () => {
    if(window.confirm("Sei sicuro di voler cancellare TUTTI i dati e ricominciare da zero? Questa azione è irreversibile.")) {
        setMealPlan(null);
        setAnalysis(null);
        setUserProfile(null);
        setTempProfile(null);
        setShoppingList([]);
        setSelectedRecipe(null);
        setError(null);
        // Reset History too if complete reset
        setPlanHistory([]); 
        
        localStorage.clear();
        
        // Manteniamo solo disclaimer e tema per UX
        localStorage.setItem(STORAGE_KEYS.DISCLAIMER, 'true');
        localStorage.setItem(STORAGE_KEYS.THEME, theme);
        
        setView('advice');
        window.scrollTo(0, 0);
    }
  };

  const handleNavigate = (newView: AppView) => {
     setView(newView);
     setIsSidebarOpen(false);
     window.scrollTo(0, 0);
  };

  const handleBack = () => {
    if (view === 'recipe-detail') setView(returnView); 
    else if (view === 'shopping-list') setView(mealPlan ? 'plan' : 'advice');
    else if (view === 'all-recipes') setView(mealPlan ? 'plan' : 'advice');
    else if (view === 'progress') setView('plan');
    else if (view === 'history') setView('plan');
    else if (view === 'user-profile') setView('advice');
    else if (view === 'analysis') setView('form');
    else if (view === 'plan') setView('analysis');
    else if (view === 'form') setView('advice');
    window.scrollTo(0, 0);
  };

  const handleSavePersonalData = async (data: UserPersonalData) => {
    setUserPersonalData(data);
    setShowProfileSetupModal(false);
    setIsNewRegistration(false);
    
    if (currentUser) {
      try {
        await saveUserPersonalDataToFirestore(currentUser.uid, data);
        console.log('Personal data saved to cloud');
      } catch (err) {
        console.error('Error saving personal data:', err);
        setError('Errore nel salvare i dati personali. Riprova più tardi.');
      }
    }
  };

  const addToShoppingList = (ingredients: string[], mealName: string) => {
    const newItems: ShoppingItem[] = ingredients.map(ing => ({
        id: Math.random().toString(36).substr(2, 9),
        name: ing,
        checked: false,
        fromMeal: mealName
    }));
    setShoppingList(prev => [...prev, ...newItems]);
  };

  const toggleShoppingItem = (id: string) => {
    setShoppingList(prev => prev.map(item => item.id === id ? { ...item, checked: !item.checked } : item));
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const handleAuthSuccess = (isNewUser: boolean) => {
    if (isNewUser) {
      setIsNewRegistration(true);
      setShowProfileSetupModal(true);
    }
  };

  if (!currentUser) {
    return <AuthScreen onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen bg-slate-50 font-sans text-slate-900 print:bg-white transition-colors duration-300">
        
        {/* Disclaimer Modal */}
        {showDisclaimer && (
          <div className="fixed inset-0 bg-slate-900/95 backdrop-blur-md z-[100] flex items-center justify-center p-4">
              <div className="bg-white max-w-lg w-full rounded-2xl shadow-2xl overflow-hidden animate-fade-in-up">
                <div className="bg-amber-50 p-6 border-b border-amber-100 flex items-center gap-4">
                    <div className="p-3 bg-amber-100 rounded-full text-amber-600 shrink-0">
                      <ShieldAlert size={32} />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-amber-900">Disclaimer & Dati</h2>
                      <p className="text-xs text-amber-700 uppercase font-bold tracking-wider">Leggere Attentamente</p>
                    </div>
                </div>
                
                <div className="p-6 text-slate-600 space-y-4 text-sm leading-relaxed max-h-[60vh] overflow-y-auto">
                    <p>Benvenuto su <strong>NutriGenius AI</strong>.</p>
                    
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <p className="font-semibold text-slate-800 mb-2">PRIVACY & DATI LOCALI:</p>
                      <ul className="list-disc pl-5 space-y-2 text-slate-700">
                          <li><strong>I tuoi dati restano sul tuo dispositivo.</strong> Questa app non invia dati personali a server esterni per archiviazione (escluso l'uso anonimo dell'IA per generare ricette).</li>
                          <li>Se cancelli la cache del browser, potresti perdere i dati.</li>
                      </ul>
                    </div>

                    <p className="font-bold text-slate-800 mt-4">ESONERO RESPONSABILITÀ:</p>
                    <ol className="list-decimal pl-5 space-y-1">
                        <li>L'IA fornisce suggerimenti a scopo informativo/ricreativo.</li>
                        <li>Non sostituisce il parere di un medico o nutrizionista.</li>
                        <li>Sei responsabile delle tue scelte alimentari.</li>
                    </ol>
                </div>
                
                <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
                    <button
                      onClick={handleAcceptDisclaimer}
                      className="w-full sm:w-auto px-8 py-4 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl transition-colors shadow-lg flex items-center justify-center gap-2"
                    >
                      <ShieldAlert size={18} /> Ho capito, Procedi
                    </button>
                </div>
              </div>
          </div>
        )}

        {!showDisclaimer && <ChatWidget />}

        <ProfileSetupModal
          isOpen={showProfileSetupModal}
          onClose={() => setShowProfileSetupModal(false)}
          onSave={handleSavePersonalData}
          initialEmail={currentUser?.email || ''}
          editMode={false}
        />

        <CreditPurchaseModal
          isOpen={showCreditPurchaseModal}
          onClose={() => setShowCreditPurchaseModal(false)}
          credits={userCredits}
          onPurchase={handlePurchaseCredits}
        />

        <InsufficientCreditsModal
          isOpen={showInsufficientCreditsModal}
          onClose={() => setShowInsufficientCreditsModal(false)}
          onBuyCredits={() => {
            setShowInsufficientCreditsModal(false);
            setShowCreditPurchaseModal(true);
          }}
          requiredCredits={insufficientCreditsInfo.required}
          currentCredits={insufficientCreditsInfo.current}
          action={insufficientCreditsInfo.action}
        />

        <Sidebar 
          isOpen={isSidebarOpen} 
          onClose={() => setIsSidebarOpen(false)} 
          currentView={view}
          onNavigate={handleNavigate}
          hasPlan={!!mealPlan}
          hasAnalysis={!!analysis}
          onReset={handleReset}
          onOpenInfo={() => setShowDisclaimer(true)}
          currentTheme={theme}
          onToggleTheme={toggleTheme}
          userPersonalData={userPersonalData}
        />

        <header className="bg-white border-b border-slate-200 sticky top-0 z-40 print:hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={() => setIsSidebarOpen(true)} className="p-2 -ml-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors">
                  <Menu size={24} />
              </button>
              <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView(mealPlan ? 'plan' : 'advice')}>
                  <img src="/app-icon.png" alt="NutriGenius AI" className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg shadow-sm" />
                  <h1 className="text-lg sm:text-xl font-bold bg-gradient-to-r from-emerald-600 to-indigo-600 bg-clip-text text-transparent">NutriGenius AI</h1>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <CreditBadge 
                credits={userCredits} 
                onClick={() => setShowCreditPurchaseModal(true)}
                loading={creditsLoading}
              />
              {userPersonalData && (
                <span className="hidden md:block text-sm text-slate-600">
                  Ciao, <span className="font-semibold text-slate-800">{userPersonalData.firstName}</span>
                </span>
              )}
              {shoppingList.length > 0 && (
                  <button onClick={() => setView('shopping-list')} className="relative p-2 text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors">
                      <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                          {shoppingList.filter(i => !i.checked).length}
                      </span>
                      <ShoppingCart size={20} />
                  </button>
              )}
              <button 
                onClick={() => logOut()} 
                className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-2"
                title="Esci"
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 relative print:p-0 print:w-full print:max-w-none">
          {error && <div className="max-w-xl mx-auto mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">{error}</div>}

          {view === 'advice' && <AdviceScreen onStart={handleStartWithDiet} />}
          {view === 'form' && <InputForm onAnalysisComplete={handleAnalysisComplete} initialProfile={tempProfile || userProfile} />}
          {view === 'analysis' && userProfile && analysis && (
            <AnalysisView 
              analysis={analysis} 
              profile={userProfile} 
              onGenerate={handleGeneratePlan} 
              isLoading={isLoading} 
              onBack={handleBack} 
              onUpdateProfile={handleUpdateProfileFromAnalysis}
            />
          )}
          {view === 'plan' && mealPlan && userProfile && analysis && (
            <PlanDisplay 
              plan={mealPlan} 
              profile={userProfile}
              analysis={analysis}
              onReset={handleReset} 
              onSwapMeal={handleSwapMeal} 
              onViewRecipe={(m) => { setSelectedRecipe(m); setReturnView('plan'); setView('recipe-detail'); }} 
              onAddToShoppingList={addToShoppingList} 
              onUpdatePlan={(newPlan) => setMealPlan(newPlan)}
            />
          )}
          {view === 'history' && (
              <PlanHistoryView 
                history={planHistory} 
                onLoadPlan={handleLoadPlan}
                onDeletePlan={handleDeletePlan}
                onToggleFavorite={handleToggleFavoritePlan}
                onRenamePlan={handleRenamePlan}
                onBack={() => setView(mealPlan ? 'plan' : 'advice')}
              />
          )}
          {view === 'all-recipes' && (
            <AllRecipesView 
              plan={mealPlan} 
              staticRecipes={RECIPE_LIBRARY}
              onViewRecipe={(m) => { setSelectedRecipe(m); setReturnView('all-recipes'); setView('recipe-detail'); }} 
              onAddToShoppingList={addToShoppingList} 
              onBack={handleBack} 
            />
          )}
          {view === 'progress' && userProfile && analysis && (
              <ProgressView 
                profile={userProfile} 
                analysis={analysis} 
                onBack={handleBack} 
                onUpdateWeight={handleUpdateWeight} 
                onDeleteLog={handleDeleteWeightLog} 
                onEditLog={handleEditWeightLog}
                onUpdateKetones={handleUpdateKetones}
                onDeleteKetoneLog={handleDeleteKetoneLog}
                onUpdateMeasurements={handleUpdateMeasurements}
                onDeleteMeasurementLog={handleDeleteMeasurementLog}
              />
          )}
          {view === 'shopping-list' && (
              <ShoppingListView items={shoppingList} onToggleItem={toggleShoppingItem} onClearList={() => setShoppingList([])} onBack={handleBack} />
          )}
          {view === 'recipe-detail' && selectedRecipe && (
              <RecipeDetailView meal={selectedRecipe} onAddIngredients={addToShoppingList} onBack={handleBack} currentShoppingList={shoppingList} />
          )}
          {view === 'user-profile' && (
              <UserProfileView 
                personalData={userPersonalData}
                onUpdateProfile={handleSavePersonalData}
              />
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
