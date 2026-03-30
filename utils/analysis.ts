
import { UserProfile, AnalysisResult, ActivityLevel, DietType } from '../types';

export const calculateAnalysis = (profile: UserProfile): AnalysisResult => {
  // Use the latest weight from history if available, otherwise the base weight
  const currentWeight = profile.weightHistory.length > 0 
    ? profile.weightHistory[profile.weightHistory.length - 1].weight 
    : profile.weight;

  // 1. BMI Calculation
  const heightM = profile.height / 100;
  const bmi = Number((currentWeight / (heightM * heightM)).toFixed(1));
  
  let bmiCategory = '';
  if (bmi < 18.5) bmiCategory = 'Sottopeso';
  else if (bmi < 25) bmiCategory = 'Normopeso';
  else if (bmi < 30) bmiCategory = 'Sovrappeso';
  else bmiCategory = 'Obesità';

  // 2. BMR Calculation (Mifflin-St Jeor)
  let bmr = (10 * currentWeight) + (6.25 * profile.height) - (5 * profile.age);
  if (profile.gender === 'male') {
    bmr += 5;
  } else {
    bmr -= 161;
  }

  // 3. TDEE Calculation (Activity Multiplier)
  let multiplier = 1.2;
  switch (profile.activityLevel) {
    case ActivityLevel.LIGHT: multiplier = 1.375; break;
    case ActivityLevel.MODERATE: multiplier = 1.55; break;
    case ActivityLevel.ACTIVE: multiplier = 1.725; break;
    case ActivityLevel.VERY_ACTIVE: multiplier = 1.9; break;
  }
  const tdee = Math.round(bmr * multiplier);

  // 4. Weight Loss Calculation based on Time
  const kgToLose = currentWeight - profile.targetWeight;
  let recommendedCalories = tdee;
  let dailyDeficit = 0;
  let isGoalRealistic = true;
  let realisticDate = undefined;
  let projectedWeightLossPerWeek = 0;

  // Se l'utente ha impostato calorie manuali, usiamo quelle
  if (profile.macroPreferences?.isCustom && profile.macroPreferences.calories) {
      recommendedCalories = profile.macroPreferences.calories;
      dailyDeficit = tdee - recommendedCalories;
      // Recalculate projection based on manual calories
      projectedWeightLossPerWeek = (dailyDeficit * 7) / 7700;
      // Logic for realistic date based on new speed
      if (kgToLose > 0) {
          const weeksNeeded = kgToLose / projectedWeightLossPerWeek;
          const newDate = new Date();
          newDate.setDate(newDate.getDate() + (weeksNeeded * 7));
          realisticDate = newDate.toLocaleDateString('it-IT');
      }
  } else {
      // Standard calculation logic
      if (kgToLose > 0) {
          const totalCaloriesToBurn = kgToLose * 7700;
          const start = new Date();
          const end = new Date(profile.targetDate);
          const daysDiff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 3600 * 24));
          
          if (daysDiff <= 0) {
              dailyDeficit = 500;
          } else {
              dailyDeficit = Math.round(totalCaloriesToBurn / daysDiff);
          }

          const safeMinCalories = profile.gender === 'male' ? 1500 : 1200;
          const maxDeficit = tdee - safeMinCalories;

          if (dailyDeficit > maxDeficit) {
              isGoalRealistic = false;
              dailyDeficit = 500;
              const realisticDays = totalCaloriesToBurn / 500;
              const newDate = new Date();
              newDate.setDate(newDate.getDate() + realisticDays);
              realisticDate = newDate.toLocaleDateString('it-IT');
          }

          recommendedCalories = tdee - dailyDeficit;
          projectedWeightLossPerWeek = (dailyDeficit * 7) / 7700;
      } else if (kgToLose < 0) {
          dailyDeficit = -300;
          recommendedCalories = tdee + 300;
          projectedWeightLossPerWeek = 0.3;
      }
  }

  const waterNeeds = Number((currentWeight * 0.035).toFixed(1));

  // 5. Macro Calculation Strategy (Scientific Standard)
  let carbsRatio = 0.05;
  let proteinRatio = 0.25;
  let fatRatio = 0.70;

  if (profile.macroPreferences?.isCustom) {
      carbsRatio = profile.macroPreferences.carbsRatio / 100;
      proteinRatio = profile.macroPreferences.proteinRatio / 100;
      fatRatio = profile.macroPreferences.fatRatio / 100;
  } else {
      switch (profile.dietType) {
          case DietType.KETO:
              carbsRatio = 0.05; proteinRatio = 0.25; fatRatio = 0.70;
              break;
          case DietType.LOW_CARB:
              carbsRatio = 0.20; proteinRatio = 0.35; fatRatio = 0.45;
              break;
          case DietType.HIGH_PROTEIN:
              carbsRatio = 0.30; proteinRatio = 0.40; fatRatio = 0.30;
              break;
          case DietType.MEDITERRANEAN:
              carbsRatio = 0.50; proteinRatio = 0.20; fatRatio = 0.30;
              break;
          case DietType.PLANT_BASED:
              carbsRatio = 0.55; proteinRatio = 0.15; fatRatio = 0.30;
              break;
          case DietType.CARNIVORE:
              carbsRatio = 0.02; proteinRatio = 0.40; fatRatio = 0.58;
              break;
          case DietType.DASH:
              carbsRatio = 0.55; proteinRatio = 0.18; fatRatio = 0.27;
              break;
          case DietType.PALEO:
              carbsRatio = 0.25; proteinRatio = 0.35; fatRatio = 0.40;
              break;
          default: // Balanced fallback
              carbsRatio = 0.45; proteinRatio = 0.25; fatRatio = 0.30;
      }
  }

  // Ensure they sum to 1 (normalization in case of float errors)
  const totalRatio = carbsRatio + proteinRatio + fatRatio;
  
  const carbsCals = recommendedCalories * (carbsRatio / totalRatio);
  const proteinCals = recommendedCalories * (proteinRatio / totalRatio);
  const fatCals = recommendedCalories * (fatRatio / totalRatio);

  return {
    bmi,
    bmiCategory,
    bmr: Math.round(bmr),
    tdee,
    recommendedCalories: Math.round(recommendedCalories),
    waterNeeds,
    dailyDeficit,
    projectedWeightLossPerWeek: Number(projectedWeightLossPerWeek.toFixed(2)),
    isGoalRealistic,
    realisticDate,
    currentWeight,
    macroTargets: {
        carbs: {
            grams: Math.round(carbsCals / 4),
            calories: Math.round(carbsCals),
            percentage: Math.round((carbsRatio / totalRatio) * 100)
        },
        protein: {
            grams: Math.round(proteinCals / 4),
            calories: Math.round(proteinCals),
            percentage: Math.round((proteinRatio / totalRatio) * 100)
        },
        fat: {
            grams: Math.round(fatCals / 9),
            calories: Math.round(fatCals),
            percentage: Math.round((fatRatio / totalRatio) * 100)
        }
    }
  };
};
