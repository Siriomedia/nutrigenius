
import React, { useState } from 'react';
import { AnalysisResult, UserProfile } from '../types';
import { Activity, Droplets, TrendingUp, Zap, Calendar, AlertTriangle, ArrowLeft, ChevronRight, Edit3 } from 'lucide-react';
import { MacroDonutChart } from './MacroDonutChart';
import { EditGoalsModal } from './EditGoalsModal';

interface AnalysisViewProps {
  analysis: AnalysisResult;
  profile: UserProfile;
  onGenerate: () => void;
  isLoading: boolean;
  onBack: () => void;
  onUpdateProfile?: (profile: UserProfile, analysis: AnalysisResult) => void;
}

export const AnalysisView: React.FC<AnalysisViewProps> = ({ analysis, profile, onGenerate, isLoading, onBack, onUpdateProfile }) => {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const handleSaveGoals = (updatedProfile: UserProfile, updatedAnalysis: AnalysisResult) => {
      if (onUpdateProfile) {
          onUpdateProfile(updatedProfile, updatedAnalysis);
      }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in pb-10">
        
        {/* Top Navigation */}
        <div className="flex justify-between items-center mb-2">
            <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors font-medium">
                <ArrowLeft size={20} /> Torna ai Dati
            </button>
        </div>

        {/* Title Section */}
        <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-slate-800 mb-1">I Tuoi Obiettivi</h2>
            <p className="text-slate-500">Calcolati per il peso di <strong>{analysis.currentWeight} kg</strong></p>
        </div>

        {/* Main Card: Calories & Macros Chart */}
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100 relative">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-rose-400 via-indigo-500 to-amber-400"></div>
            
            <div className="p-6 sm:p-8">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Requisito Giornaliero</span>
                        <div className="flex items-baseline gap-2 mt-1">
                            <h3 className="text-4xl sm:text-5xl font-black text-slate-800">{analysis.recommendedCalories}</h3>
                            <span className="text-lg font-bold text-slate-400">kcal</span>
                        </div>
                    </div>
                    <button 
                        onClick={() => setIsEditModalOpen(true)}
                        className="p-3 bg-slate-50 hover:bg-slate-100 rounded-xl text-indigo-600 transition-colors"
                        title="Modifica Obiettivi"
                    >
                        <Edit3 size={20} />
                    </button>
                </div>

                <div className="flex flex-col md:flex-row items-center gap-10">
                    {/* Donut Chart */}
                    <div className="shrink-0">
                        <MacroDonutChart 
                            carbs={analysis.macroTargets.carbs.percentage}
                            protein={analysis.macroTargets.protein.percentage}
                            fat={analysis.macroTargets.fat.percentage}
                            totalCalories={analysis.recommendedCalories}
                            size={180}
                        />
                    </div>

                    {/* Macro Details List */}
                    <div className="flex-1 w-full space-y-4">
                        {/* Carbs */}
                        <div className="flex items-center justify-between p-3 rounded-2xl bg-rose-50 border border-rose-100">
                            <div className="flex items-center gap-3">
                                <div className="w-3 h-10 rounded-full bg-rose-500"></div>
                                <div>
                                    <div className="text-xs font-bold text-rose-400 uppercase">Carboidrati</div>
                                    <div className="text-rose-900 font-bold">{analysis.macroTargets.carbs.percentage}%</div>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-2xl font-black text-rose-600">{analysis.macroTargets.carbs.grams}g</div>
                                <div className="text-xs font-medium text-rose-400">{analysis.macroTargets.carbs.calories} kcal</div>
                            </div>
                        </div>

                        {/* Protein */}
                        <div className="flex items-center justify-between p-3 rounded-2xl bg-blue-50 border border-blue-100">
                             <div className="flex items-center gap-3">
                                <div className="w-3 h-10 rounded-full bg-blue-500"></div>
                                <div>
                                    <div className="text-xs font-bold text-blue-400 uppercase">Proteine</div>
                                    <div className="text-blue-900 font-bold">{analysis.macroTargets.protein.percentage}%</div>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-2xl font-black text-blue-600">{analysis.macroTargets.protein.grams}g</div>
                                <div className="text-xs font-medium text-blue-400">{analysis.macroTargets.protein.calories} kcal</div>
                            </div>
                        </div>

                        {/* Fat */}
                        <div className="flex items-center justify-between p-3 rounded-2xl bg-amber-50 border border-amber-100">
                             <div className="flex items-center gap-3">
                                <div className="w-3 h-10 rounded-full bg-amber-500"></div>
                                <div>
                                    <div className="text-xs font-bold text-amber-400 uppercase">Grassi</div>
                                    <div className="text-amber-900 font-bold">{analysis.macroTargets.fat.percentage}%</div>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-2xl font-black text-amber-600">{analysis.macroTargets.fat.grams}g</div>
                                <div className="text-xs font-medium text-amber-400">{analysis.macroTargets.fat.calories} kcal</div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div className="mt-8 pt-4 border-t border-slate-100 text-center text-xs text-slate-400 font-medium">
                    <p>Tipo di dieta: <span className="text-indigo-600 font-bold">{profile.dietType}</span> {profile.macroPreferences?.isCustom && '(Personalizzata)'}</p>
                </div>
            </div>
        </div>

        {/* Secondary Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Projection Card */}
            <div className={`bg-white p-5 rounded-3xl border shadow-sm ${analysis.isGoalRealistic ? 'border-slate-200' : 'border-amber-200 bg-amber-50/50'}`}>
                <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-indigo-100 rounded-xl text-indigo-600"><Calendar size={18} /></div>
                    <h3 className="font-bold text-slate-700 text-sm uppercase">Proiezione</h3>
                </div>
                
                {!analysis.isGoalRealistic ? (
                    <div className="space-y-2">
                        <div className="flex items-start gap-2 text-amber-600 text-xs font-medium leading-relaxed">
                            <AlertTriangle className="shrink-0" size={14} />
                            <p>Obiettivo aggressivo. Data ricalcolata per sicurezza.</p>
                        </div>
                        <p className="text-slate-800 text-lg">Nuova data: <strong>{analysis.realisticDate}</strong></p>
                    </div>
                ) : (
                    <div>
                         <p className="text-slate-500 text-xs mb-1">Perdita stimata a settimana</p>
                         <p className="text-2xl font-black text-emerald-600">{Math.abs(analysis.projectedWeightLossPerWeek)} kg</p>
                         <p className="text-slate-400 text-xs mt-1">Obiettivo: {profile.targetWeight} kg</p>
                    </div>
                )}
            </div>

            {/* Metabolic Stats */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                 <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-slate-100 rounded-lg text-slate-500"><Activity size={16} /></div>
                        <span className="text-sm font-bold text-slate-600">BMR</span>
                    </div>
                    <span className="font-bold text-slate-800">{analysis.bmr} kcal</span>
                 </div>
                 <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-slate-100 rounded-lg text-slate-500"><Zap size={16} /></div>
                        <span className="text-sm font-bold text-slate-600">TDEE</span>
                    </div>
                    <span className="font-bold text-slate-800">{analysis.tdee} kcal</span>
                 </div>
                 <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-cyan-100 rounded-lg text-cyan-600"><Droplets size={16} /></div>
                        <span className="text-sm font-bold text-slate-600">Acqua</span>
                    </div>
                    <span className="font-bold text-cyan-600">{analysis.waterNeeds} L</span>
                 </div>
            </div>
        </div>

        {/* Action Button */}
        <button 
          onClick={onGenerate}
          disabled={isLoading}
          className="w-full py-5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white font-black text-lg rounded-2xl shadow-lg hover:shadow-indigo-200 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-3"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Generazione Piano in corso...</span>
            </>
          ) : (
            <>
                <span>Genera Piano Alimentare</span>
                <ChevronRight className="opacity-70" />
            </>
          )}
        </button>

        {isEditModalOpen && (
            <EditGoalsModal 
                profile={profile}
                analysis={analysis}
                onSave={handleSaveGoals}
                onClose={() => setIsEditModalOpen(false)}
            />
        )}
    </div>
  );
};
