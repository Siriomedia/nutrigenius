
import React, { useState } from 'react';
import { UserProfile, AnalysisResult, WeightLog, MeasurementLog } from '../types';
import { ArrowLeft, Flag, TrendingDown, Calendar, Trophy, Target, TrendingUp, Plus, Trash2, History, AlertCircle, Scale, Pencil, Check, X, Beaker, Zap, Activity, Droplets, Ruler, MoveDiagonal } from 'lucide-react';

interface ProgressViewProps {
  profile: UserProfile;
  analysis: AnalysisResult;
  onBack: () => void;
  onUpdateWeight: (newWeight: number) => void;
  onDeleteLog: (index: number) => void;
  onEditLog: (index: number, date: string, weight: number) => void;
  onUpdateKetones: (level: number) => void;
  onDeleteKetoneLog: (index: number) => void;
  onUpdateMeasurements: (log: MeasurementLog) => void;
  onDeleteMeasurementLog: (index: number) => void;
}

// Scala cromatica standard per striscette reattive
const KETONE_STRIPS = [
    { value: 0, label: 'Negativo', color: '#eaccad', textColor: '#5d4037', desc: '0' },      // Beige
    { value: 0.5, label: 'Tracce', color: '#f4b996', textColor: '#5d2e1e', desc: '0.5' },    // Peach
    { value: 1.5, label: 'Basso', color: '#f08080', textColor: '#ffffff', desc: '1.5' },     // Light Red
    { value: 4.0, label: 'Medio', color: '#cd5c5c', textColor: '#ffffff', desc: '4.0' },     // Darker Red
    { value: 8.0, label: 'Alto', color: '#800080', textColor: '#ffffff', desc: '8.0' },      // Purple
    { value: 16.0, label: 'Max', color: '#4b0082', textColor: '#ffffff', desc: '>16' }       // Dark Purple
];

export const ProgressView: React.FC<ProgressViewProps> = ({ 
    profile, 
    analysis, 
    onBack, 
    onUpdateWeight, 
    onDeleteLog, 
    onEditLog,
    onUpdateKetones, 
    onDeleteKetoneLog,
    onUpdateMeasurements,
    onDeleteMeasurementLog
}) => {
  const [activeTab, setActiveTab] = useState<'weight' | 'ketones' | 'measurements'>('weight');

  const [newWeightInput, setNewWeightInput] = useState<string>('');
  
  // Per i chetoni usiamo direttamente il valore numerico selezionato dalla palette
  const [selectedKetoneValue, setSelectedKetoneValue] = useState<number | null>(null);
  
  // Per le misure corporee
  const [newMeasurements, setNewMeasurements] = useState<{
      waist: string;
      hips: string;
      glutes: string;
      chest: string;
      arm: string;
      thigh: string;
  }>({ waist: '', hips: '', glutes: '', chest: '', arm: '', thigh: '' });

  const [isAdding, setIsAdding] = useState(false);

  // Edit State (Weight Only for now)
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editWeight, setEditWeight] = useState<string>('');
  const [editDate, setEditDate] = useState<string>('');

  // Calculations for Weight
  const startWeight = profile.weight;
  const targetWeight = profile.targetWeight;
  const totalLossGoal = startWeight - targetWeight;
  const weeklyLossProj = Math.abs(analysis.projectedWeightLossPerWeek);
  
  const currentWeight = analysis.currentWeight;
  const actualLoss = startWeight - currentWeight;
  const progressPercentage = Math.min(100, Math.max(0, (actualLoss / totalLossGoal) * 100));

  // Safe access to logs
  const lastWeightLog = profile.weightHistory.length > 0 ? profile.weightHistory[profile.weightHistory.length - 1] : null;
  const lastKetoneLog = profile.ketoneHistory && profile.ketoneHistory.length > 0 ? profile.ketoneHistory[profile.ketoneHistory.length - 1] : null;

  const handleAddWeight = () => {
    const w = parseFloat(newWeightInput);
    if (!isNaN(w) && w > 0) {
      onUpdateWeight(w);
      setNewWeightInput('');
      setIsAdding(false);
    }
  };

  const handleAddKetone = () => {
    if (selectedKetoneValue !== null) {
        onUpdateKetones(selectedKetoneValue);
        setSelectedKetoneValue(null);
        setIsAdding(false);
    }
  };

  const handleAddMeasurement = () => {
      const { waist, hips, glutes, chest, arm, thigh } = newMeasurements;
      // Permetti salvataggio anche se solo un campo è compilato
      if (waist || hips || glutes || chest || arm || thigh) {
          const log: MeasurementLog = {
              date: new Date().toISOString().split('T')[0],
              waist: parseFloat(waist) || 0,
              hips: parseFloat(hips) || 0,
              glutes: parseFloat(glutes) || 0,
              chest: parseFloat(chest) || 0,
              arm: parseFloat(arm) || 0,
              thigh: parseFloat(thigh) || 0
          };
          onUpdateMeasurements(log);
          setNewMeasurements({ waist: '', hips: '', glutes: '', chest: '', arm: '', thigh: '' });
          setIsAdding(false);
      }
  };

  const startEditing = (index: number, log: WeightLog) => {
    setEditingIndex(index);
    setEditWeight(log.weight.toString());
    setEditDate(log.date);
  };

  const saveEdit = (index: number) => {
    const w = parseFloat(editWeight);
    if (!isNaN(w) && w > 0 && editDate) {
      onEditLog(index, editDate, w);
      setEditingIndex(null);
    }
  };

  const cancelEdit = () => {
    setEditingIndex(null);
  };

  // --- CHART HELPERS ---
  const width = 600;
  const height = 200;
  const padding = 40;

  // 1. Projection line points (Weight)
  const totalWeeksProj = Math.abs(totalLossGoal) / Math.max(0.1, weeklyLossProj);
  const projPoints = [];
  for (let i = 0; i <= 10; i++) {
     const x = (i / 10) * (width - padding * 2) + padding;
     const w = startWeight - (weeklyLossProj * (totalWeeksProj * (i / 10)));
     const maxY = Math.max(startWeight, targetWeight) + 5;
     const minY = Math.min(startWeight, targetWeight) - 5;
     const y = height - padding - ((w - minY) / (maxY - minY)) * (height - padding * 2);
     projPoints.push(`${x},${y}`);
  }

  // 2. Actual weight history points
  const historyPoints = profile.weightHistory.map((log, idx) => {
    const x = (idx / Math.max(1, profile.weightHistory.length - 1)) * (width - padding * 2) + padding;
    const maxY = Math.max(startWeight, targetWeight) + 5;
    const minY = Math.min(startWeight, targetWeight) - 5;
    const y = height - padding - ((log.weight - minY) / (maxY - minY)) * (height - padding * 2);
    return { x, y, weight: log.weight, date: log.date };
  });

  // 3. Ketone History Points
  const ketoneHistory = profile.ketoneHistory || [];
  const ketonePoints = ketoneHistory.map((log, idx) => {
      const x = (idx / Math.max(1, ketoneHistory.length - 1)) * (width - padding * 2) + padding;
      // Ketone range typically 0 to 4. Scale to height.
      const maxY = 5; 
      const minY = 0;
      const y = height - padding - ((Math.min(log.level, 5) - minY) / (maxY - minY)) * (height - padding * 2);
      return { x, y, level: log.level, date: log.date };
  });

  // --- KETONE STATUS HELPER ---
  const getKetoneStatus = (level: number) => {
      if (level < 0.5) return { label: 'Fuori Chetosi', color: 'text-slate-500', bg: 'bg-slate-100', barColor: '#eaccad' };
      if (level < 1.5) return { label: 'Chetosi Leggera', color: 'text-orange-500', bg: 'bg-orange-100', barColor: '#f4b996' };
      if (level <= 4.0) return { label: 'Chetosi Ottimale', color: 'text-emerald-500', bg: 'bg-emerald-100', barColor: '#cd5c5c' };
      if (level <= 8.0) return { label: 'Chetosi Profonda', color: 'text-purple-500', bg: 'bg-purple-100', barColor: '#800080' };
      return { label: 'Molto Alta', color: 'text-indigo-900', bg: 'bg-indigo-100', barColor: '#4b0082' };
  };

  // Helper for difference text
  const getDiffText = (current: number, first: number) => {
      if (!current || !first) return null;
      const diff = current - first;
      if (diff === 0) return null;
      return diff > 0 ? `+${diff.toFixed(1)}` : diff.toFixed(1);
  };

  return (
    <div className="max-w-4xl mx-auto animate-fade-in pb-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors font-medium">
              <ArrowLeft size={20} /> Torna Indietro
          </button>
          
          <button 
            onClick={() => setIsAdding(!isAdding)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold shadow-md transition-all text-sm text-white ${
                activeTab === 'weight' ? 'bg-indigo-600 hover:bg-indigo-700' : 
                activeTab === 'ketones' ? 'bg-purple-600 hover:bg-purple-700' :
                'bg-emerald-600 hover:bg-emerald-700'
            }`}
          >
            {isAdding ? <XIcon /> : <Plus size={18} />} {isAdding ? 'Annulla' : (
                activeTab === 'weight' ? 'Nuovo Peso' : 
                activeTab === 'ketones' ? 'Nuovo Test' : 
                'Nuove Misure'
            )}
          </button>
      </div>

      {/* Tabs Scrollable on mobile */}
      <div className="flex overflow-x-auto pb-2 sm:pb-0 mb-6 w-full no-scrollbar">
          <div className="flex p-1 bg-slate-100 rounded-xl whitespace-nowrap">
            <button 
                onClick={() => { setActiveTab('weight'); setIsAdding(false); }}
                className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'weight' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
                Monitoraggio Peso
            </button>
            <button 
                onClick={() => { setActiveTab('ketones'); setIsAdding(false); }}
                className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'ketones' ? 'bg-white text-purple-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
                Test Chetoni
            </button>
            <button 
                onClick={() => { setActiveTab('measurements'); setIsAdding(false); }}
                className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'measurements' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
                Misure Corporee
            </button>
          </div>
      </div>

      {isAdding && (
          <div className={`p-6 rounded-2xl border-2 shadow-xl mb-8 animate-fade-in-up bg-white ${
              activeTab === 'weight' ? 'border-indigo-100' : 
              activeTab === 'ketones' ? 'border-purple-100' : 
              'border-emerald-100'
            }`}>
              <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                  {activeTab === 'weight' ? <Scale size={20} className="text-indigo-600" /> : 
                   activeTab === 'ketones' ? <Droplets size={20} className="text-purple-600" /> :
                   <Ruler size={20} className="text-emerald-600" />}
                  
                  {activeTab === 'weight' ? 'Registra il tuo peso di oggi' : 
                   activeTab === 'ketones' ? 'Confronta la striscetta con i colori:' :
                   'Inserisci le misure in cm'}
              </h3>
              
              {activeTab === 'weight' ? (
                  // Input Peso Standard
                  <div className="flex gap-3">
                      <div className="relative flex-1">
                          <input 
                            type="number" 
                            step="0.1" 
                            value={newWeightInput}
                            onChange={(e) => setNewWeightInput(e.target.value)}
                            placeholder="Es. 72.5" 
                            className="w-full pl-4 pr-12 py-3 rounded-xl border border-slate-200 outline-none text-xl font-bold focus:ring-2 focus:ring-indigo-500"
                            autoFocus
                          />
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-slate-400">
                              kg
                          </span>
                      </div>
                      <button 
                        onClick={handleAddWeight}
                        className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-colors"
                      >
                        Salva
                      </button>
                  </div>
              ) : activeTab === 'ketones' ? (
                  // SELETTORE COLORI CHETONI
                  <div className="space-y-6">
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                          {KETONE_STRIPS.map((level) => (
                              <button
                                key={level.value}
                                onClick={() => setSelectedKetoneValue(level.value)}
                                className={`group relative flex flex-col items-center gap-2 p-2 rounded-xl border-2 transition-all ${selectedKetoneValue === level.value ? 'border-indigo-600 bg-indigo-50 scale-105 shadow-md' : 'border-slate-100 hover:border-slate-300'}`}
                              >
                                  {/* Color Box */}
                                  <div 
                                    className="w-full h-12 rounded-lg shadow-sm mb-1 relative flex items-center justify-center"
                                    style={{ backgroundColor: level.color }}
                                  >
                                      {selectedKetoneValue === level.value && (
                                          <div className="bg-white/30 backdrop-blur-sm rounded-full p-1">
                                              <Check size={16} className="text-white drop-shadow-md" />
                                          </div>
                                      )}
                                  </div>
                                  
                                  {/* Label */}
                                  <div className="text-center">
                                      <span className="block text-xs font-bold text-slate-700">{level.label}</span>
                                      <span className="block text-[10px] font-mono text-slate-400">{level.desc}</span>
                                  </div>
                              </button>
                          ))}
                      </div>

                      <div className="flex justify-end pt-4 border-t border-slate-100">
                          <button 
                            onClick={handleAddKetone}
                            disabled={selectedKetoneValue === null}
                            className="px-8 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-colors shadow-lg flex items-center gap-2"
                          >
                            <Check size={18} /> Registra Risultato
                          </button>
                      </div>
                  </div>
              ) : (
                  // FORM MISURE
                  <div className="space-y-4">
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                          {[
                              { label: 'Vita', key: 'waist' },
                              { label: 'Fianchi', key: 'hips' },
                              { label: 'Glutei', key: 'glutes' },
                              { label: 'Petto', key: 'chest' },
                              { label: 'Braccio', key: 'arm' },
                              { label: 'Coscia', key: 'thigh' },
                          ].map((field) => (
                              <div key={field.key} className="relative">
                                  <label className="text-xs font-bold text-slate-500 mb-1 block uppercase">{field.label}</label>
                                  <div className="relative">
                                      <input 
                                        type="number"
                                        step="0.5"
                                        placeholder="0"
                                        value={newMeasurements[field.key as keyof typeof newMeasurements]}
                                        onChange={(e) => setNewMeasurements({...newMeasurements, [field.key]: e.target.value})}
                                        className="w-full pl-3 pr-8 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none font-bold text-slate-700"
                                      />
                                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-bold">cm</span>
                                  </div>
                              </div>
                          ))}
                      </div>
                      
                      <div className="flex justify-end pt-4 border-t border-slate-100">
                          <button 
                            onClick={handleAddMeasurement}
                            className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-colors shadow-lg flex items-center gap-2"
                          >
                            <Check size={18} /> Salva Misure
                          </button>
                      </div>
                  </div>
              )}
              
              <p className="text-xs text-slate-400 mt-3 flex items-center gap-1 italic">
                  <AlertCircle size={12} /> Salvando, i grafici si aggiorneranno automaticamente.
              </p>
          </div>
      )}

      {/* --- WEIGHT VIEW --- */}
      {activeTab === 'weight' && (
        <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {/* Progress Card */}
                <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl p-6 text-white shadow-xl md:col-span-2 relative overflow-hidden">
                    <div className="relative z-10">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h2 className="text-2xl font-bold mb-1">Stato Peso</h2>
                                <p className="text-indigo-200 text-xs">
                                Ultimo rilevamento: {lastWeightLog ? new Date(lastWeightLog.date).toLocaleDateString() : 'Nessun dato'}
                                </p>
                            </div>
                            <div className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold">
                                {progressPercentage.toFixed(0)}% Obiettivo
                            </div>
                        </div>
                        
                        <div className="flex items-end gap-3 mb-6">
                            <span className="text-6xl font-black">{currentWeight.toFixed(1)}</span>
                            <span className="text-2xl font-medium mb-2">kg</span>
                            <div className="flex flex-col mb-2 ml-4">
                                <span className={`text-sm font-bold ${actualLoss > 0 ? 'text-emerald-300' : 'text-amber-300'}`}>
                                    {actualLoss > 0 ? '-' : '+'}{Math.abs(actualLoss).toFixed(1)} kg
                                </span>
                                <span className="text-[10px] text-indigo-200 uppercase tracking-wider">Dall'inizio</span>
                            </div>
                        </div>

                        <div className="w-full bg-black/20 h-3 rounded-full overflow-hidden">
                            <div className="bg-emerald-400 h-full transition-all duration-1000" style={{ width: `${progressPercentage}%` }}></div>
                        </div>
                    </div>
                    <TrendingUp className="absolute right-[-20px] bottom-[-20px] text-white/10 w-48 h-48" />
                </div>

                {/* Goal Summary */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
                    <div>
                        <div className="flex items-center gap-3 mb-2 text-slate-500 text-xs font-bold uppercase tracking-wider">
                            <Target size={16} /> Target Finale
                        </div>
                        <div className="text-4xl font-black text-slate-800 mb-1">{targetWeight} <span className="text-lg font-medium text-slate-400">kg</span></div>
                    </div>
                    
                    <div className="mt-4 space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Mancano:</span>
                                <span className="font-bold text-indigo-600">{Math.max(0, currentWeight - targetWeight).toFixed(1)} kg</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Trend stimato:</span>
                                <span className="font-bold text-slate-700">-{weeklyLossProj.toFixed(2)} kg/sett</span>
                            </div>
                            <div className="flex justify-between text-sm pt-2 border-t border-slate-100">
                                <span className="text-slate-500">Data Arrivo:</span>
                                <span className="font-bold text-slate-800">{analysis.realisticDate || profile.targetDate}</span>
                            </div>
                    </div>
                </div>
            </div>

            {/* Chart */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm mb-8 overflow-hidden">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                        <History className="text-indigo-600" /> Analisi Storica
                    </h3>
                    <div className="flex gap-4 text-[10px] font-bold uppercase tracking-tighter">
                        <div className="flex items-center gap-1"><span className="w-3 h-0.5 bg-indigo-500"></span> Proiezione</div>
                        <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-indigo-800"></span> Reale</div>
                    </div>
                </div>
                
                <div className="w-full overflow-x-auto">
                    <div className="min-w-[500px]">
                        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
                            {[0, 0.5, 1].map(v => (
                                <line key={v} x1={padding} y1={padding + (height - padding*2)*v} x2={width-padding} y2={padding + (height - padding*2)*v} stroke="#f1f5f9" strokeWidth="1" />
                            ))}

                            <polyline 
                                fill="none" 
                                stroke="#cbd5e1" 
                                strokeWidth="2" 
                                strokeDasharray="4"
                                points={projPoints.join(' ')} 
                            />
                            
                            {historyPoints.length > 1 && (
                                <polyline 
                                    fill="none" 
                                    stroke="#4338ca" 
                                    strokeWidth="3" 
                                    strokeLinecap="round" 
                                    strokeLinejoin="round"
                                    points={historyPoints.map(p => `${p.x},${p.y}`).join(' ')}
                                />
                            )}

                            {historyPoints.map((p, i) => (
                                <g key={i}>
                                    <circle cx={p.x} cy={p.y} r="5" fill="#4338ca" />
                                    <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#1e293b">{p.weight}</text>
                                </g>
                            ))}
                        </svg>
                    </div>
                </div>
            </div>

             {/* History Table */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-slate-700 flex items-center gap-2">
                    <History size={18} /> Cronologia Peso
                </div>
                <div className="divide-y divide-slate-100">
                    {profile.weightHistory.length === 0 && (
                        <div className="p-8 text-center text-slate-400 italic">
                            Nessuna misurazione registrata.
                        </div>
                    )}
                    {[...profile.weightHistory].reverse().map((log, idx) => {
                        const originalIndex = profile.weightHistory.length - 1 - idx;
                        const isEditing = editingIndex === originalIndex;

                        return (
                            <div key={`${log.date}-${log.weight}-${idx}`} className={`p-4 transition-colors ${isEditing ? 'bg-indigo-50' : 'hover:bg-slate-50'}`}>
                                {isEditing ? (
                                    <div className="flex items-center gap-4">
                                        <input 
                                            type="date" 
                                            value={editDate}
                                            onChange={(e) => setEditDate(e.target.value)}
                                            className="p-2 rounded border border-slate-300 text-sm"
                                        />
                                        <div className="relative w-24">
                                            <input 
                                                type="number" 
                                                step="0.1"
                                                value={editWeight}
                                                onChange={(e) => setEditWeight(e.target.value)}
                                                className="w-full p-2 rounded border border-slate-300 text-sm font-bold"
                                            />
                                            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-400">kg</span>
                                        </div>
                                        <div className="flex gap-2 ml-auto">
                                            <button onClick={() => saveEdit(originalIndex)} className="p-2 bg-emerald-100 text-emerald-600 rounded-lg hover:bg-emerald-200"><Check size={16} /></button>
                                            <button onClick={cancelEdit} className="p-2 bg-slate-200 text-slate-600 rounded-lg hover:bg-slate-300"><X size={16} /></button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex justify-between items-center">
                                        <div className="flex items-center gap-4">
                                            <div className="bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-lg text-sm font-bold shadow-sm">
                                                {new Date(log.date).toLocaleDateString()}
                                            </div>
                                            <span className="font-bold text-slate-800 text-lg">{log.weight} kg</span>
                                        </div>
                                        <div className="flex gap-2">
                                            <button onClick={() => startEditing(originalIndex, log)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"><Pencil size={16} /></button>
                                            <button onClick={() => { if (window.confirm('Eliminare?')) onDeleteLog(originalIndex); }} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={16} /></button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>
            </div>
        </>
      )}

      {/* --- KETONES VIEW --- */}
      {activeTab === 'ketones' && (
         <>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                 {/* Current Ketone Status Card */}
                 <div className="bg-gradient-to-br from-purple-600 to-fuchsia-700 rounded-2xl p-6 text-white shadow-xl md:col-span-2 relative overflow-hidden">
                    <div className="relative z-10">
                         <div className="flex justify-between items-start mb-4">
                             <div>
                                 <h2 className="text-2xl font-bold mb-1">Stato Chetoni</h2>
                                 <p className="text-purple-200 text-xs">
                                    Misurato con strisce (sangue/urine)
                                 </p>
                             </div>
                         </div>
                         
                         {lastKetoneLog ? (
                             <>
                                <div className="flex items-end gap-3 mb-4">
                                    <span className="text-6xl font-black">{lastKetoneLog.level.toFixed(1)}</span>
                                    <span className="text-2xl font-medium mb-2">mmol/L</span>
                                </div>
                                <div className={`inline-block px-4 py-2 rounded-xl text-sm font-bold bg-white text-purple-900 shadow-lg`}>
                                    {getKetoneStatus(lastKetoneLog.level).label}
                                </div>
                             </>
                         ) : (
                             <div className="py-8 text-purple-200 italic">
                                 Nessun dato registrato. Inserisci il risultato delle tue striscette.
                             </div>
                         )}
                    </div>
                    <Zap className="absolute right-[-20px] bottom-[-20px] text-white/10 w-48 h-48" />
                 </div>

                 {/* Legend / Range Info */}
                 <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-center space-y-4">
                     <h4 className="font-bold text-slate-700 text-sm flex items-center gap-2"><Activity size={16}/> Legenda Striscette</h4>
                     
                     <div className="space-y-3 text-xs">
                         {KETONE_STRIPS.slice(0, 4).map(k => (
                             <div key={k.value} className="flex items-center gap-3">
                                 <div className="w-8 h-4 rounded shadow-sm border border-slate-200" style={{backgroundColor: k.color}}></div>
                                 <span className="text-slate-600 font-medium">{k.label} ({k.value})</span>
                             </div>
                         ))}
                         <div className="flex items-center gap-3">
                             <div className="w-8 h-4 rounded shadow-sm border border-slate-200" style={{backgroundColor: '#800080'}}></div>
                             <span className="text-slate-600 font-medium">Alto / Max (&gt;8)</span>
                         </div>
                     </div>
                 </div>
             </div>

            {/* Ketone Chart */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm mb-8 overflow-hidden">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                        <TrendingUp className="text-purple-600" /> Andamento Chetoni
                    </h3>
                </div>
                
                <div className="w-full overflow-x-auto">
                    <div className="min-w-[500px]">
                        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
                             {/* Background Zones */}
                             <rect x={padding} y={padding} width={width - padding * 2} height={(height - padding * 2) * 0.4} fill="#ecfdf5" opacity="0.5" /> {/* Optimal Zone approx */}
                             
                             {[0, 0.25, 0.5, 0.75, 1].map(v => (
                                <line key={v} x1={padding} y1={padding + (height - padding*2)*v} x2={width-padding} y2={padding + (height - padding*2)*v} stroke="#f1f5f9" strokeWidth="1" />
                            ))}

                            {ketonePoints.length > 1 && (
                                <polyline 
                                    fill="none" 
                                    stroke="#a855f7" 
                                    strokeWidth="3" 
                                    strokeLinecap="round" 
                                    strokeLinejoin="round"
                                    points={ketonePoints.map(p => `${p.x},${p.y}`).join(' ')}
                                />
                            )}

                            {ketonePoints.map((p, i) => (
                                <g key={i}>
                                    <circle cx={p.x} cy={p.y} r="5" fill="#a855f7" />
                                    <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#1e293b">{p.level}</text>
                                </g>
                            ))}
                        </svg>
                    </div>
                </div>
            </div>

            {/* Ketone History List */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-slate-700 flex items-center gap-2">
                    <History size={18} /> Storico Misurazioni
                </div>
                <div className="divide-y divide-slate-100">
                    {(!profile.ketoneHistory || profile.ketoneHistory.length === 0) && (
                        <div className="p-8 text-center text-slate-400 italic">
                            Nessun test registrato.
                        </div>
                    )}
                    {[...(profile.ketoneHistory || [])].reverse().map((log, idx) => {
                         const originalIndex = (profile.ketoneHistory || []).length - 1 - idx;
                         const status = getKetoneStatus(log.level);
                         
                         return (
                            <div key={idx} className="p-4 hover:bg-slate-50 transition-colors flex justify-between items-center">
                                <div className="flex items-center gap-4">
                                     <div className="bg-purple-100 text-purple-700 px-3 py-1.5 rounded-lg text-sm font-bold shadow-sm">
                                        {new Date(log.date).toLocaleDateString()}
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="w-4 h-4 rounded-full border border-slate-200" style={{backgroundColor: status.barColor}}></div>
                                        <div>
                                            <div className="font-bold text-slate-800 text-lg">{log.level} mmol/L</div>
                                            <div className={`text-xs font-bold ${status.color}`}>{status.label}</div>
                                        </div>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => { if(window.confirm('Eliminare misurazione?')) onDeleteKetoneLog(originalIndex); }}
                                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                         );
                    })}
                </div>
            </div>
         </>
      )}

      {/* --- MEASUREMENTS VIEW --- */}
      {activeTab === 'measurements' && (
          <>
            <div className="bg-gradient-to-br from-emerald-600 to-teal-700 rounded-2xl p-6 text-white shadow-xl mb-8 relative overflow-hidden">
                <div className="relative z-10">
                    <h2 className="text-2xl font-bold mb-4 flex items-center gap-2"><Ruler size={24}/> Riepilogo Misure</h2>
                    
                    {(!profile.measurementHistory || profile.measurementHistory.length === 0) ? (
                        <p className="text-emerald-100 italic">Nessuna misura registrata.</p>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-6 gap-4">
                           {(() => {
                               const latest = profile.measurementHistory[profile.measurementHistory.length - 1];
                               const first = profile.measurementHistory[0];
                               
                               const renderStat = (label: string, val: number, firstVal: number) => {
                                   if (!val) return null;
                                   const diff = getDiffText(val, firstVal);
                                   return (
                                       <div className="bg-white/10 p-3 rounded-xl border border-white/10">
                                           <div className="text-[10px] text-emerald-200 uppercase font-bold tracking-wider">{label}</div>
                                           <div className="text-2xl font-black">{val} <span className="text-sm font-medium">cm</span></div>
                                           {diff && (
                                               <div className={`text-xs font-bold ${diff.startsWith('-') ? 'text-emerald-300' : 'text-white'}`}>
                                                   {diff} cm
                                               </div>
                                           )}
                                       </div>
                                   )
                               };

                               return (
                                   <>
                                    {renderStat('Vita', latest.waist, first.waist)}
                                    {renderStat('Fianchi', latest.hips, first.hips)}
                                    {renderStat('Glutei', latest.glutes, first.glutes)}
                                    {renderStat('Petto', latest.chest, first.chest)}
                                    {renderStat('Braccio', latest.arm, first.arm)}
                                    {renderStat('Coscia', latest.thigh, first.thigh)}
                                   </>
                               )
                           })()}
                        </div>
                    )}
                </div>
                 <MoveDiagonal className="absolute right-[-20px] bottom-[-20px] text-white/10 w-48 h-48" />
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-slate-700 flex items-center gap-2">
                    <History size={18} /> Cronologia Misure
                </div>
                <div className="divide-y divide-slate-100">
                    {(!profile.measurementHistory || profile.measurementHistory.length === 0) && (
                        <div className="p-8 text-center text-slate-400 italic">
                            Nessun dato registrato.
                        </div>
                    )}
                    {[...(profile.measurementHistory || [])].reverse().map((log, idx) => {
                         const originalIndex = (profile.measurementHistory || []).length - 1 - idx;
                         
                         return (
                            <div key={idx} className="p-4 hover:bg-slate-50 transition-colors">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-lg text-sm font-bold shadow-sm inline-block">
                                        {new Date(log.date).toLocaleDateString()}
                                    </div>
                                    <button 
                                        onClick={() => { if(window.confirm('Eliminare misurazione?')) onDeleteMeasurementLog(originalIndex); }}
                                        className="text-slate-400 hover:text-red-600 transition-colors"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                                
                                <div className="grid grid-cols-3 sm:grid-cols-6 gap-y-2 gap-x-4 text-sm text-slate-600">
                                    {log.waist > 0 && <div>Vita: <span className="font-bold text-slate-800">{log.waist}</span></div>}
                                    {log.hips > 0 && <div>Fianchi: <span className="font-bold text-slate-800">{log.hips}</span></div>}
                                    {log.glutes > 0 && <div>Glutei: <span className="font-bold text-slate-800">{log.glutes}</span></div>}
                                    {log.chest > 0 && <div>Petto: <span className="font-bold text-slate-800">{log.chest}</span></div>}
                                    {log.arm > 0 && <div>Braccio: <span className="font-bold text-slate-800">{log.arm}</span></div>}
                                    {log.thigh > 0 && <div>Coscia: <span className="font-bold text-slate-800">{log.thigh}</span></div>}
                                </div>
                            </div>
                         );
                    })}
                </div>
            </div>
          </>
      )}

    </div>
  );
};

const XIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
);
