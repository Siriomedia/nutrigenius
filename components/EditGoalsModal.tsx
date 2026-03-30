
import React, { useState, useEffect } from 'react';
import { UserProfile, AnalysisResult, DietType } from '../types';
import { X, Check, RefreshCw, Flame, AlertTriangle, Info, AlertCircle } from 'lucide-react';
import { MacroDonutChart } from './MacroDonutChart';
import { calculateAnalysis } from '../utils/analysis';

interface EditGoalsModalProps {
  profile: UserProfile;
  analysis: AnalysisResult;
  onSave: (updatedProfile: UserProfile, updatedAnalysis: AnalysisResult) => void;
  onClose: () => void;
}

export const EditGoalsModal: React.FC<EditGoalsModalProps> = ({ profile, analysis, onSave, onClose }) => {
  // Local state for the form
  const [calories, setCalories] = useState(analysis.recommendedCalories);
  const [ratios, setRatios] = useState({
      carbs: analysis.macroTargets.carbs.percentage,
      protein: analysis.macroTargets.protein.percentage,
      fat: analysis.macroTargets.fat.percentage
  });

  const tdee = analysis.tdee;
  const maintenance = tdee;

  // Calculate current grams based on slider values
  const currentGrams = {
      carbs: Math.round((calories * (ratios.carbs / 100)) / 4),
      protein: Math.round((calories * (ratios.protein / 100)) / 4),
      fat: Math.round((calories * (ratios.fat / 100)) / 9),
  };

  const totalPercentage = ratios.carbs + ratios.protein + ratios.fat;
  const isValid = totalPercentage === 100;

  const handleRatioChange = (key: keyof typeof ratios, value: number) => {
      setRatios(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
      if (!isValid) return;

      const updatedProfile: UserProfile = {
          ...profile,
          macroPreferences: {
              isCustom: true,
              calories: calories,
              carbsRatio: ratios.carbs,
              proteinRatio: ratios.protein,
              fatRatio: ratios.fat
          }
      };

      const updatedAnalysis = calculateAnalysis(updatedProfile);
      onSave(updatedProfile, updatedAnalysis);
      onClose();
  };

  const handleReset = () => {
    // Reset to diet defaults
    if (profile.dietType === DietType.LOW_CARB) {
        setRatios({ carbs: 20, protein: 40, fat: 40 });
    } else {
        setRatios({ carbs: 5, protein: 25, fat: 70 });
    }
    // Reset calories to calculated deficit
    setCalories(Math.round(maintenance - (analysis.dailyDeficit || 500)));
  };

  // Logica di Analisi Intelligente delle Scelte
  const getFeedbackMessages = () => {
    const msgs: { type: 'warning' | 'danger' | 'info', text: string }[] = [];

    // 1. Analisi Carboidrati
    if (profile.dietType === DietType.KETO) {
        if (ratios.carbs > 10) {
            msgs.push({ 
                type: 'danger', 
                text: `Attenzione: Con il ${ratios.carbs}% di carboidrati (${currentGrams.carbs}g) uscirai quasi sicuramente dalla chetosi. Per la Keto stretta, resta sotto il 5-10%.` 
            });
        } else if (ratios.carbs > 5) {
            msgs.push({ 
                type: 'warning', 
                text: "Sei al limite superiore per la Keto. Assicurati di fare attività fisica." 
            });
        }
    } else if (profile.dietType === DietType.LOW_CARB) {
        if (ratios.carbs > 30) {
            msgs.push({
                type: 'warning',
                text: `Stai superando il 30% di carboidrati. Questo si avvicina a una dieta bilanciata standard, non Low Carb.`
            });
        }
    }

    // 2. Analisi Proteine
    if (ratios.protein > 40) {
        msgs.push({
            type: 'info',
            text: "Quota proteica molto alta. Ottimo per la massa muscolare, ma in alcuni soggetti l'eccesso può rallentare la chetosi."
        });
    } else if (ratios.protein < 15) {
        msgs.push({
            type: 'danger',
            text: "Proteine troppo basse (<15%). Rischi di perdere massa muscolare invece di grasso."
        });
    }

    // 3. Analisi Grassi (Energy Balance)
    if (ratios.carbs < 20 && ratios.fat < 50) {
        msgs.push({
            type: 'danger',
            text: "CRITICO: Hai ridotto sia i carboidrati che i grassi. Ti mancherà il carburante principale. Aumenta i grassi per avere energia!"
        });
    }

    return msgs;
  };

  const feedbackMessages = getFeedbackMessages();

  return (
    <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
        <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Header */}
            <div className="bg-gradient-to-r from-slate-800 to-slate-700 p-4 flex justify-between items-center text-white shrink-0">
                <h3 className="font-bold text-lg flex items-center gap-2">
                    <Flame size={20} className="text-orange-400" /> Obiettivi Nutrizionali
                </h3>
                <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-full transition-colors">
                    <X size={24} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8">
                
                {/* 1. Calorie Slider */}
                <div className="space-y-4">
                    <div className="flex justify-between items-end">
                         <label className="font-bold text-slate-700 text-lg">Requisito Calorico</label>
                         <div className="text-right">
                             <span className="text-3xl font-black text-slate-800">{calories}</span>
                             <span className="text-sm font-bold text-slate-400"> kcal</span>
                         </div>
                    </div>
                    
                    <div className="relative pt-6 pb-2">
                        <input 
                            type="range" 
                            min={Math.max(1000, maintenance - 1000)} 
                            max={maintenance + 500} 
                            step={10}
                            value={calories}
                            onChange={(e) => setCalories(Number(e.target.value))}
                            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                        />
                        {/* Marker for Maintenance */}
                        <div 
                            className="absolute top-0 flex flex-col items-center -translate-x-1/2 pointer-events-none"
                            style={{ left: `${((maintenance - Math.max(1000, maintenance - 1000)) / (maintenance + 500 - Math.max(1000, maintenance - 1000))) * 100}%` }}
                        >
                            <div className="w-1 h-3 bg-slate-300"></div>
                            <span className="text-[10px] uppercase font-bold text-slate-400">Mantenimento</span>
                        </div>
                    </div>
                    
                    <div className="flex justify-between text-xs font-medium text-slate-500">
                        <span>Deficit Aggressivo</span>
                        <span>Surplus</span>
                    </div>

                    <div className="bg-blue-50 p-3 rounded-xl text-xs text-blue-700 leading-relaxed border border-blue-100">
                        Calorie di mantenimento stimate: <strong>{maintenance} kcal</strong>. 
                        Modificare questo valore cambierà la velocità prevista di dimagrimento.
                    </div>
                </div>

                <hr className="border-slate-100" />

                {/* 2. Macros & Chart */}
                <div>
                     <div className="flex justify-between items-center mb-6">
                        <label className="font-bold text-slate-700 text-lg">Macronutrienti</label>
                        <button onClick={handleReset} className="text-xs font-bold text-indigo-600 flex items-center gap-1 hover:bg-indigo-50 px-2 py-1 rounded">
                            <RefreshCw size={12} /> Ripristina
                        </button>
                     </div>

                     <div className="flex flex-col sm:flex-row items-center gap-8 mb-8">
                         <div className="shrink-0">
                            <MacroDonutChart 
                                carbs={ratios.carbs} 
                                protein={ratios.protein} 
                                fat={ratios.fat} 
                                totalCalories={calories}
                                size={140}
                            />
                         </div>
                         
                         <div className="flex-1 w-full space-y-4">
                            {/* Carbs Input */}
                            <div className="space-y-1">
                                <div className="flex justify-between text-sm font-bold">
                                    <span className="text-rose-500">Carboidrati</span>
                                    <span className="text-slate-700">{ratios.carbs}% ({currentGrams.carbs}g)</span>
                                </div>
                                <input 
                                    type="range" min="0" max="100" step="5"
                                    value={ratios.carbs}
                                    onChange={(e) => handleRatioChange('carbs', Number(e.target.value))}
                                    className="w-full h-1.5 bg-rose-100 rounded-lg appearance-none cursor-pointer accent-rose-500"
                                />
                            </div>

                            {/* Protein Input */}
                            <div className="space-y-1">
                                <div className="flex justify-between text-sm font-bold">
                                    <span className="text-blue-500">Proteine</span>
                                    <span className="text-slate-700">{ratios.protein}% ({currentGrams.protein}g)</span>
                                </div>
                                <input 
                                    type="range" min="0" max="100" step="5"
                                    value={ratios.protein}
                                    onChange={(e) => handleRatioChange('protein', Number(e.target.value))}
                                    className="w-full h-1.5 bg-blue-100 rounded-lg appearance-none cursor-pointer accent-blue-500"
                                />
                            </div>

                            {/* Fat Input */}
                            <div className="space-y-1">
                                <div className="flex justify-between text-sm font-bold">
                                    <span className="text-amber-500">Grassi</span>
                                    <span className="text-slate-700">{ratios.fat}% ({currentGrams.fat}g)</span>
                                </div>
                                <input 
                                    type="range" min="0" max="100" step="5"
                                    value={ratios.fat}
                                    onChange={(e) => handleRatioChange('fat', Number(e.target.value))}
                                    className="w-full h-1.5 bg-amber-100 rounded-lg appearance-none cursor-pointer accent-amber-500"
                                />
                            </div>
                         </div>
                     </div>

                     <div className={`text-center text-sm font-bold p-2 rounded-lg mb-4 ${isValid ? 'text-emerald-600 bg-emerald-50' : 'text-red-600 bg-red-50'}`}>
                        Totale Percentuale: {totalPercentage}% {isValid ? <Check size={16} className="inline"/> : '(Deve essere 100%)'}
                     </div>

                     {/* FEEDBACK MESSAGES AREA */}
                     <div className="space-y-2">
                        {feedbackMessages.map((msg, idx) => (
                            <div 
                                key={idx} 
                                className={`p-3 rounded-xl border flex items-start gap-3 text-xs sm:text-sm leading-relaxed ${
                                    msg.type === 'danger' ? 'bg-red-50 border-red-200 text-red-800' :
                                    msg.type === 'warning' ? 'bg-amber-50 border-amber-200 text-amber-800' :
                                    'bg-blue-50 border-blue-200 text-blue-800'
                                }`}
                            >
                                <div className="shrink-0 mt-0.5">
                                    {msg.type === 'danger' ? <AlertCircle size={16}/> : 
                                     msg.type === 'warning' ? <AlertTriangle size={16}/> : <Info size={16}/>}
                                </div>
                                <span>{msg.text}</span>
                            </div>
                        ))}
                     </div>
                </div>

            </div>

            {/* Footer Actions */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex gap-3 shrink-0">
                <button 
                    onClick={onClose}
                    className="flex-1 py-3 font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors"
                >
                    Annulla
                </button>
                <button 
                    onClick={handleSave}
                    disabled={!isValid}
                    className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                >
                    Salva Modifiche
                </button>
            </div>

        </div>
    </div>
  );
};
