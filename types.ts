
export enum DietType {
  KETO = 'Ketogenic (Strict)',
  LOW_CARB = 'Low Carb (Flexible)',
  MEDITERRANEAN = 'Mediterranea',
  HIGH_PROTEIN = 'High Protein',
  PLANT_BASED = 'Plant-Based / Vegan',
  CARNIVORE = 'Carnivore (Animal Based)',
  DASH = 'DASH (Salute Cuore)',
  PALEO = 'Paleo / Ancestrale',
  INTERMITTENT_FASTING = 'Digiuno Intermittente',
  LONGEVITY = 'Longevità'
}

export enum ActivityLevel {
  SEDENTARY = 'Sedentario (poco o nessun esercizio)',
  LIGHT = 'Leggero (esercizio 1-3 giorni/settimana)',
  MODERATE = 'Moderato (esercizio 3-5 giorni/settimana)',
  ACTIVE = 'Attivo (esercizio 6-7 giorni/settimana)',
  VERY_ACTIVE = 'Molto Attivo (lavoro fisico o allenamento 2x/giorno)'
}

export enum IntermittentFasting {
  NONE = 'Nessuno',
  F_12_12 = '12/12 (Finestra morbida)',
  F_16_8 = '16/8 (Salta colazione o cena)',
  F_20_4 = '20/4 (Warrior Diet)'
}

export enum PlanDuration {
  DAYS_3 = '3 Giorni (Prova)',
  WEEKLY = '1 Settimana'
}

export interface Macros {
  protein: number; // in grams
  fat: number;    // in grams
  carbs: number;  // in grams (net carbs)
  calories: number;
}

export interface Meal {
  name: string;
  description: string;
  ingredients: string[];
  instructions: string[]; // Step-by-step instructions
  cookingTime: string;    // e.g. "20 min"
  macros: Macros;
  alternatives: string[]; // List of alternative meal names
  tags?: string[]; // New field for diet filtering
}

export interface DailyPlan {
  day: number;
  breakfast: Meal;
  lunch: Meal;
  dinner: Meal;
  snack?: Meal; // Optional snack
  dailyTotals: Macros;
}

export interface PlanTips {
  hydration: string; // Consiglio su come bere
  emergencySnacks: string[]; // Lista snack se si ha fame
  forbiddenFoods: string[]; // Cosa non toccare assolutamente
  cheatMealStrategy: string; // Regole per il pasto libero
  mealAccompaniments: string; // Consigli su contorni/condimenti
}

export interface MealPlanResponse {
  introduction: string; // A brief advice based on the knowledge base
  tips?: PlanTips; // New structured tips (optional for backward compatibility)
  days: DailyPlan[];
  duration: string;
}

export interface SavedMealPlan {
  id: string;
  name: string; // User customizable name
  createdAt: string; // ISO date
  isFavorite: boolean;
  plan: MealPlanResponse;
  profileSnapshot: UserProfile; // Snapshot of settings used to generate it
}

export interface WeightLog {
  date: string; // ISO format
  weight: number;
}

export interface KetoneLog {
  date: string; // ISO format
  level: number; // mmol/L
  notes?: string;
}

export interface MeasurementLog {
  date: string;
  waist: number; // Vita (cm)
  hips: number;  // Fianchi (cm)
  chest: number; // Petto (cm)
  arm: number;   // Braccio (cm)
  thigh: number; // Coscia (cm)
  glutes: number; // Glutei (cm) - NEW
}

export interface MacroPreferences {
  isCustom: boolean;
  calories?: number; // Override manuale calorie
  proteinRatio: number; // Percentuale (0-100)
  fatRatio: number;     // Percentuale (0-100)
  carbsRatio: number;   // Percentuale (0-100)
}

export type PriorityFocus = 'satiety' | 'taste' | 'budget' | 'speed' | 'variety' | 'wellness';

export interface UserProfile {
  // Bio
  age: number;
  weight: number; // Initial weight
  height: number; // cm
  gender: 'male' | 'female';
  startDate: string; // ISO Date string for progress tracking
  weightHistory: WeightLog[]; // Logged weights over time
  ketoneHistory: KetoneLog[]; // Logged ketone levels
  measurementHistory: MeasurementLog[]; // Logged body measurements
  
  // Lifestyle & Goals
  dietType: DietType;
  activityLevel: ActivityLevel;
  goal: string; 
  targetWeight: number; 
  targetDate: string; // YYYY-MM-DD
  planDuration: PlanDuration;
  
  // Advanced Preferences
  fastingType: IntermittentFasting;
  mealSizePreference: 'balanced' | 'larger_lunch' | 'larger_dinner';
  cookingTime: 'quick' | 'moderate' | 'elaborate';
  waterIntake: 'low' | 'medium' | 'high'; 
  sleepQuality: 'poor' | 'average' | 'good';
  stressLevel: 'low' | 'medium' | 'high';
  allergies?: string;
  foodDislikes?: string;
  
  // New Personalization Fields
  priorityFocus?: PriorityFocus;
  extraNotes?: string;

  // New: Custom Macros
  macroPreferences?: MacroPreferences;
}

export interface AnalysisResult {
  bmr: number; // Basal Metabolic Rate
  tdee: number; // Total Daily Energy Expenditure
  bmi: number; // Body Mass Index
  waterNeeds: number; // Liters per day
  recommendedCalories: number;
  bmiCategory: string;
  currentWeight: number; // Latest logged weight
  
  // Weight Loss Projections
  dailyDeficit: number;
  projectedWeightLossPerWeek: number; // in kg
  isGoalRealistic: boolean;
  realisticDate?: string;

  // Target Macros (Calculated)
  macroTargets: {
    protein: { grams: number, calories: number, percentage: number };
    fat: { grams: number, calories: number, percentage: number };
    carbs: { grams: number, calories: number, percentage: number };
  };
}

export interface ShoppingItem {
  id: string;
  name: string;
  checked: boolean;
  fromMeal?: string;
}

export type AppView = 'advice' | 'form' | 'analysis' | 'plan' | 'shopping-list' | 'recipe-detail' | 'all-recipes' | 'progress' | 'history' | 'user-profile';

export interface UserPersonalData {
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

export interface PreloadedBook {
  id: string;
  title: string;
  author: string;
  coverColor: string;
  content: string;
}

// Credit System Types
export interface UserCredits {
  balance: number;
  freePlansRemaining: number;
  totalPaidCredits: number;
  lastUpdated: string;
  isAdmin?: boolean;
}

export interface PlanUsage {
  planId: string;
  freeModsUsed: number;
  totalMods: number;
}

export interface CreditTransaction {
  id: string;
  type: 'purchase' | 'usage';
  amount: number;
  credits: number;
  packageId?: string;
  description: string;
  paypalOrderId?: string;
  createdAt: string;
}

export interface CreditPackage {
  id: string;
  credits: number;
  price: number;
  currency: string;
  popular?: boolean;
}

export const CREDIT_PACKAGES: CreditPackage[] = [
  { id: 'pack_100', credits: 100, price: 0.99, currency: 'EUR' },
  { id: 'pack_250', credits: 250, price: 1.99, currency: 'EUR', popular: true },
  { id: 'pack_500', credits: 500, price: 3.99, currency: 'EUR' }
];

export const CREDIT_COSTS = {
  GENERATE_PLAN: 10,
  MODIFY_PLAN: 2,
  ASK_ASSISTANT: 1
};

export const FREE_TIER = {
  PLANS: 10,
  MODS_PER_PLAN: 5
};
