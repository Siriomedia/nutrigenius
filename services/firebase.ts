import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  signInWithPopup, 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  User
} from "firebase/auth";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  deleteDoc,
  updateDoc,
  query,
  orderBy,
  Timestamp,
  addDoc
} from "firebase/firestore";
import { UserCredits, CreditTransaction, PlanUsage, FREE_TIER } from '../types';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.firebaseapp.com`,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.firebasestorage.app`,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

const googleProvider = new GoogleAuthProvider();

export const signInWithGoogle = () => {
  return signInWithPopup(auth, googleProvider);
};

export const signInWithEmail = (email: string, password: string) => {
  return signInWithEmailAndPassword(auth, email, password);
};

export const registerWithEmail = (email: string, password: string) => {
  return createUserWithEmailAndPassword(auth, email, password);
};

export const logOut = () => {
  return signOut(auth);
};

export const subscribeToAuthChanges = (callback: (user: User | null) => void) => {
  return onAuthStateChanged(auth, callback);
};

export interface SavedMealPlanFirestore {
  id: string;
  name: string;
  createdAt: string;
  isFavorite: boolean;
  plan: any;
  profileSnapshot: any;
}

export const saveMealPlanToFirestore = async (userId: string, mealPlan: SavedMealPlanFirestore): Promise<string> => {
  const plansRef = collection(db, 'users', userId, 'mealPlans');
  const planData = {
    ...mealPlan,
    updatedAt: Timestamp.now()
  };
  
  if (mealPlan.id && mealPlan.id.length > 0) {
    const planRef = doc(db, 'users', userId, 'mealPlans', mealPlan.id);
    await setDoc(planRef, planData);
    return mealPlan.id;
  } else {
    const docRef = await addDoc(plansRef, planData);
    await updateDoc(docRef, { id: docRef.id });
    return docRef.id;
  }
};

export const getMealPlansFromFirestore = async (userId: string): Promise<SavedMealPlanFirestore[]> => {
  const plansRef = collection(db, 'users', userId, 'mealPlans');
  const q = query(plansRef, orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(docSnapshot => ({
    ...docSnapshot.data(),
    id: docSnapshot.id
  } as SavedMealPlanFirestore));
};

export const deleteMealPlanFromFirestore = async (userId: string, planId: string) => {
  const planRef = doc(db, 'users', userId, 'mealPlans', planId);
  await deleteDoc(planRef);
};

export const updateMealPlanInFirestore = async (userId: string, planId: string, updates: Partial<SavedMealPlanFirestore>) => {
  const planRef = doc(db, 'users', userId, 'mealPlans', planId);
  await updateDoc(planRef, updates);
};

export const saveUserProfileToFirestore = async (userId: string, profile: any) => {
  const profileRef = doc(db, 'users', userId, 'profile', 'current');
  await setDoc(profileRef, {
    ...profile,
    updatedAt: Timestamp.now()
  });
};

export const getUserProfileFromFirestore = async (userId: string): Promise<any | null> => {
  const profileRef = doc(db, 'users', userId, 'profile', 'current');
  const snapshot = await getDoc(profileRef);
  return snapshot.exists() ? snapshot.data() : null;
};

export interface UserPersonalDataFirestore {
  firstName: string;
  lastName: string;
  birthDate: string;
  email: string;
  phone: string;
  privacyConsent: boolean;
  privacyConsentDate: string;
  createdAt: string;
  updatedAt?: string;
}

export interface UserDocumentFirestore {
  uid: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  birthDate: string;
  userType: 'free' | 'paying' | 'admin';
  credits: number;
  freePlansRemaining: number;
  totalPaidCredits: number;
  totalPlansGenerated: number;
  privacyConsent: boolean;
  privacyConsentDate: string;
  registrationDate: string;
  lastLoginDate: string;
  lastActivityDate: string;
}

const INITIAL_CREDITS = 100;

const DEFAULT_USER_CREDITS: UserCredits = {
  balance: INITIAL_CREDITS,
  freePlansRemaining: FREE_TIER.PLANS,
  totalPaidCredits: 0,
  lastUpdated: new Date().toISOString(),
  isAdmin: false
};

export const checkIfUserIsAdmin = async (userId: string): Promise<boolean> => {
  try {
    // First check the user document for userType === 'admin'
    const userRef = doc(db, 'users', userId);
    const userSnapshot = await getDoc(userRef);
    if (userSnapshot.exists()) {
      const userData = userSnapshot.data() as UserDocumentFirestore;
      if (userData.userType === 'admin') {
        return true;
      }
    }
    
    // Fallback: check admins collection
    const adminRef = doc(db, 'admins', userId);
    const adminSnapshot = await getDoc(adminRef);
    return adminSnapshot.exists();
  } catch (error) {
    console.error('Error checking admin status:', error);
    return false;
  }
};

export const createOrUpdateUserDocument = async (
  userId: string, 
  data: Partial<UserDocumentFirestore>
) => {
  const userRef = doc(db, 'users', userId);
  const snapshot = await getDoc(userRef);
  
  if (snapshot.exists()) {
    await updateDoc(userRef, {
      ...data,
      lastActivityDate: new Date().toISOString()
    });
  } else {
    const now = new Date().toISOString();
    await setDoc(userRef, {
      uid: userId,
      email: data.email || '',
      firstName: data.firstName || '',
      lastName: data.lastName || '',
      phone: data.phone || '',
      birthDate: data.birthDate || '',
      userType: 'free',
      credits: INITIAL_CREDITS,
      freePlansRemaining: FREE_TIER.PLANS,
      totalPaidCredits: 0,
      totalPlansGenerated: 0,
      privacyConsent: false,
      privacyConsentDate: '',
      registrationDate: now,
      lastLoginDate: now,
      lastActivityDate: now,
      ...data
    });
  }
};

export const getUserDocument = async (userId: string): Promise<UserDocumentFirestore | null> => {
  try {
    const userRef = doc(db, 'users', userId);
    const snapshot = await getDoc(userRef);
    return snapshot.exists() ? snapshot.data() as UserDocumentFirestore : null;
  } catch (error) {
    console.error('Error getting user document:', error);
    return null;
  }
};

export const updateUserLastLogin = async (userId: string, email?: string) => {
  try {
    const userRef = doc(db, 'users', userId);
    const snapshot = await getDoc(userRef);
    
    if (snapshot.exists()) {
      await updateDoc(userRef, {
        lastLoginDate: new Date().toISOString(),
        lastActivityDate: new Date().toISOString(),
        ...(email && { email })
      });
    } else {
      await createOrUpdateUserDocument(userId, { email: email || '' });
    }
  } catch (error) {
    console.error('Error updating last login:', error);
  }
};

export const saveUserPersonalDataToFirestore = async (userId: string, personalData: UserPersonalDataFirestore) => {
  const personalRef = doc(db, 'users', userId, 'personalData', 'info');
  await setDoc(personalRef, {
    ...personalData,
    updatedAt: new Date().toISOString()
  });
  
  await createOrUpdateUserDocument(userId, {
    firstName: personalData.firstName,
    lastName: personalData.lastName,
    email: personalData.email,
    phone: personalData.phone,
    birthDate: personalData.birthDate,
    privacyConsent: personalData.privacyConsent,
    privacyConsentDate: personalData.privacyConsentDate
  });
};

export const getUserPersonalDataFromFirestore = async (userId: string): Promise<UserPersonalDataFirestore | null> => {
  try {
    const personalRef = doc(db, 'users', userId, 'personalData', 'info');
    const snapshot = await getDoc(personalRef);
    return snapshot.exists() ? snapshot.data() as UserPersonalDataFirestore : null;
  } catch (error) {
    console.error('Error getting personal data:', error);
    return null;
  }
};

export const getUserCreditsFromFirestore = async (userId: string): Promise<UserCredits> => {
  try {
    const creditsRef = doc(db, 'users', userId, 'credits', 'summary');
    const snapshot = await getDoc(creditsRef);
    
    const isAdmin = await checkIfUserIsAdmin(userId);
    
    if (snapshot.exists()) {
      const credits = snapshot.data() as UserCredits;
      if (isAdmin) {
        return { ...credits, balance: 999999, isAdmin: true };
      }
      return { ...credits, isAdmin: false };
    }
    
    const newCredits = { ...DEFAULT_USER_CREDITS, isAdmin };
    if (isAdmin) {
      newCredits.balance = 999999;
    }
    await setDoc(creditsRef, newCredits);
    
    await syncCreditsToUserDocument(userId, newCredits);
    
    return newCredits;
  } catch (error) {
    console.error('Error getting user credits:', error);
    return DEFAULT_USER_CREDITS;
  }
};

const syncCreditsToUserDocument = async (userId: string, credits: UserCredits) => {
  try {
    const userRef = doc(db, 'users', userId);
    const snapshot = await getDoc(userRef);
    
    let userType: 'free' | 'paying' | 'admin' = 'free';
    if (credits.isAdmin) {
      userType = 'admin';
    } else if (credits.totalPaidCredits > 0) {
      userType = 'paying';
    }
    
    if (snapshot.exists()) {
      await updateDoc(userRef, {
        credits: credits.balance,
        freePlansRemaining: credits.freePlansRemaining,
        totalPaidCredits: credits.totalPaidCredits,
        userType,
        lastActivityDate: new Date().toISOString()
      });
    }
  } catch (error) {
    console.error('Error syncing credits to user document:', error);
  }
};

export const updateUserCreditsInFirestore = async (userId: string, credits: Partial<UserCredits>) => {
  const creditsRef = doc(db, 'users', userId, 'credits', 'summary');
  const updatedData = {
    ...credits,
    lastUpdated: new Date().toISOString()
  };
  await updateDoc(creditsRef, updatedData);
  
  const currentCredits = await getUserCreditsFromFirestore(userId);
  await syncCreditsToUserDocument(userId, currentCredits);
};

export const initializeUserCredits = async (userId: string, email?: string) => {
  const creditsRef = doc(db, 'users', userId, 'credits', 'summary');
  const snapshot = await getDoc(creditsRef);
  
  if (!snapshot.exists()) {
    await setDoc(creditsRef, DEFAULT_USER_CREDITS);
    await createOrUpdateUserDocument(userId, { 
      email: email || '',
      credits: INITIAL_CREDITS,
      freePlansRemaining: FREE_TIER.PLANS
    });
  }
};

export const addCreditsToUser = async (userId: string, credits: number, transaction: Omit<CreditTransaction, 'id' | 'createdAt'>) => {
  const creditsRef = doc(db, 'users', userId, 'credits', 'summary');
  const currentCredits = await getUserCreditsFromFirestore(userId);
  
  const newBalance = currentCredits.balance + credits;
  const newTotalPaid = currentCredits.totalPaidCredits + credits;
  
  await updateDoc(creditsRef, {
    balance: newBalance,
    totalPaidCredits: newTotalPaid,
    lastUpdated: new Date().toISOString()
  });
  
  const transactionsRef = collection(db, 'users', userId, 'credits', 'transactions');
  await addDoc(transactionsRef, {
    ...transaction,
    createdAt: new Date().toISOString()
  });
  
  await syncCreditsToUserDocument(userId, {
    ...currentCredits,
    balance: newBalance,
    totalPaidCredits: newTotalPaid
  });
  
  return newBalance;
};

export const deductCreditsFromUser = async (userId: string, credits: number, description: string): Promise<boolean> => {
  try {
    const creditsRef = doc(db, 'users', userId, 'credits', 'summary');
    const currentCredits = await getUserCreditsFromFirestore(userId);
    
    if (currentCredits.isAdmin) {
      return true;
    }
    
    if (currentCredits.balance < credits) {
      return false;
    }
    
    const newBalance = currentCredits.balance - credits;
    
    await updateDoc(creditsRef, {
      balance: newBalance,
      lastUpdated: new Date().toISOString()
    });
    
    const transactionsRef = collection(db, 'users', userId, 'credits', 'transactions');
    await addDoc(transactionsRef, {
      type: 'usage',
      amount: 0,
      credits: -credits,
      description,
      createdAt: new Date().toISOString()
    });
    
    await syncCreditsToUserDocument(userId, {
      ...currentCredits,
      balance: newBalance
    });
    
    return true;
  } catch (error) {
    console.error('Error deducting credits:', error);
    return false;
  }
};

export const consumeFreePlan = async (userId: string): Promise<boolean> => {
  try {
    const creditsRef = doc(db, 'users', userId, 'credits', 'summary');
    const currentCredits = await getUserCreditsFromFirestore(userId);
    
    if (currentCredits.freePlansRemaining > 0) {
      await updateDoc(creditsRef, {
        freePlansRemaining: currentCredits.freePlansRemaining - 1,
        lastUpdated: new Date().toISOString()
      });
      
      const userRef = doc(db, 'users', userId);
      const userSnapshot = await getDoc(userRef);
      if (userSnapshot.exists()) {
        const userData = userSnapshot.data();
        await updateDoc(userRef, {
          freePlansRemaining: currentCredits.freePlansRemaining - 1,
          totalPlansGenerated: (userData.totalPlansGenerated || 0) + 1,
          lastActivityDate: new Date().toISOString()
        });
      }
      
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error consuming free plan:', error);
    return false;
  }
};

export const getPlanUsageFromFirestore = async (userId: string, planId: string): Promise<PlanUsage | null> => {
  try {
    const usageRef = doc(db, 'users', userId, 'planUsage', planId);
    const snapshot = await getDoc(usageRef);
    return snapshot.exists() ? snapshot.data() as PlanUsage : null;
  } catch (error) {
    console.error('Error getting plan usage:', error);
    return null;
  }
};

export const initializePlanUsage = async (userId: string, planId: string) => {
  const usageRef = doc(db, 'users', userId, 'planUsage', planId);
  await setDoc(usageRef, {
    planId,
    freeModsUsed: 0,
    totalMods: 0
  });
};

export const incrementPlanModification = async (userId: string, planId: string): Promise<{ usedFree: boolean; freeModsRemaining: number }> => {
  const usageRef = doc(db, 'users', userId, 'planUsage', planId);
  let usage = await getPlanUsageFromFirestore(userId, planId);
  
  if (!usage) {
    await initializePlanUsage(userId, planId);
    usage = { planId, freeModsUsed: 0, totalMods: 0 };
  }
  
  const freeModsRemaining = FREE_TIER.MODS_PER_PLAN - usage.freeModsUsed;
  const usedFree = freeModsRemaining > 0;
  
  await updateDoc(usageRef, {
    freeModsUsed: usedFree ? usage.freeModsUsed + 1 : usage.freeModsUsed,
    totalMods: usage.totalMods + 1
  });
  
  return { usedFree, freeModsRemaining: usedFree ? freeModsRemaining - 1 : 0 };
};

export const giftCreditsToUser = async (userId: string, credits: number, reason: string) => {
  return addCreditsToUser(userId, credits, {
    type: 'purchase',
    amount: 0,
    credits,
    description: `Regalo: ${reason}`,
    packageId: 'gift'
  });
};

export type { User };
