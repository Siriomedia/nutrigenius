
import React, { useState } from 'react';
import { SavedMealPlan } from '../types';
import { Trash2, Star, Upload, Calendar, Edit2, Check, X, ArrowRight, ArrowLeft, History } from 'lucide-react';

interface PlanHistoryViewProps {
  history: SavedMealPlan[];
  onLoadPlan: (savedPlan: SavedMealPlan) => void;
  onDeletePlan: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onRenamePlan: (id: string, newName: string) => void;
  onBack: () => void;
}

export const PlanHistoryView: React.FC<PlanHistoryViewProps> = ({ 
    history, 
    onLoadPlan, 
    onDeletePlan, 
    onToggleFavorite, 
    onRenamePlan,
    onBack
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tempName, setTempName] = useState('');
  const [filter, setFilter] = useState<'all' | 'favorites'>('all');

  const startEditing = (plan: SavedMealPlan) => {
      setEditingId(plan.id);
      setTempName(plan.name);
  };

  const saveName = (id: string) => {
      if(tempName.trim()) {
          onRenamePlan(id, tempName);
      }
      setEditingId(null);
  };

  const filteredHistory = history
    .filter(p => filter === 'all' || (filter === 'favorites' && p.isFavorite))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="max-w-4xl mx-auto animate-fade-in pb-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <div>
                <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-2 transition-colors font-medium">
                    <ArrowLeft size={20} /> Torna Indietro
                </button>
                <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
                    <History className="text-indigo-600" /> Storico Piani
                </h2>
                <p className="text-slate-500">I tuoi piani elaborati salvati in locale.</p>
            </div>

            <div className="flex bg-slate-100 p-1 rounded-xl">
                <button 
                    onClick={() => setFilter('all')}
                    className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${filter === 'all' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    Tutti
                </button>
                <button 
                    onClick={() => setFilter('favorites')}
                    className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${filter === 'favorites' ? 'bg-white text-amber-500 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    <Star size={14} fill="currentColor" /> Preferiti
                </button>
            </div>
        </div>

        {filteredHistory.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-slate-100 shadow-sm">
                <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <History size={32} className="text-slate-300" />
                </div>
                <p className="text-slate-500 font-medium">Nessun piano nello storico.</p>
                <p className="text-slate-400 text-sm mt-1">Genera un nuovo piano per vederlo apparire qui.</p>
            </div>
        ) : (
            <div className="grid grid-cols-1 gap-4">
                {filteredHistory.map((item) => (
                    <div key={item.id} className={`bg-white p-5 rounded-2xl border transition-all hover:shadow-md ${item.isFavorite ? 'border-amber-200 bg-amber-50/10' : 'border-slate-200'}`}>
                        <div className="flex flex-col sm:flex-row justify-between gap-4">
                            
                            {/* Left Info */}
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded border ${
                                        item.profileSnapshot.dietType.includes('Keto') ? 'bg-emerald-100 text-emerald-700 border-emerald-200' :
                                        item.profileSnapshot.dietType.includes('Protein') ? 'bg-blue-100 text-blue-700 border-blue-200' :
                                        'bg-slate-100 text-slate-600 border-slate-200'
                                    }`}>
                                        {item.profileSnapshot.dietType}
                                    </span>
                                    <span className="text-xs text-slate-400 flex items-center gap-1">
                                        <Calendar size={12} /> {new Date(item.createdAt).toLocaleDateString()}
                                    </span>
                                </div>

                                {editingId === item.id ? (
                                    <div className="flex items-center gap-2 mb-2">
                                        <input 
                                            type="text" 
                                            value={tempName}
                                            onChange={(e) => setTempName(e.target.value)}
                                            className="border border-indigo-300 rounded px-2 py-1 text-lg font-bold text-slate-800 outline-none focus:ring-2 focus:ring-indigo-200"
                                            autoFocus
                                        />
                                        <button onClick={() => saveName(item.id)} className="p-1 bg-green-100 text-green-700 rounded hover:bg-green-200"><Check size={16}/></button>
                                        <button onClick={() => setEditingId(null)} className="p-1 bg-red-100 text-red-700 rounded hover:bg-red-200"><X size={16}/></button>
                                    </div>
                                ) : (
                                    <h3 className="text-xl font-bold text-slate-800 mb-1 flex items-center gap-2 group">
                                        {item.name}
                                        <button onClick={() => startEditing(item)} className="text-slate-300 hover:text-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Edit2 size={14} />
                                        </button>
                                    </h3>
                                )}

                                <div className="text-sm text-slate-500 flex flex-wrap gap-x-4 gap-y-1 mt-2">
                                    <span>Calorie: <strong>{item.plan.days[0].dailyTotals.calories} kcal</strong></span>
                                    <span>Carbo: <strong>{item.plan.days[0].dailyTotals.carbs}g</strong></span>
                                    <span>Giorni: <strong>{item.plan.days.length}</strong></span>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex flex-row sm:flex-col items-center gap-2 shrink-0 border-t sm:border-t-0 sm:border-l border-slate-100 pt-4 sm:pt-0 sm:pl-4">
                                <button 
                                    onClick={() => onToggleFavorite(item.id)}
                                    className={`p-2 rounded-lg transition-colors ${item.isFavorite ? 'bg-amber-100 text-amber-500' : 'bg-slate-50 text-slate-300 hover:text-amber-400'}`}
                                    title="Aggiungi ai preferiti"
                                >
                                    <Star size={20} fill={item.isFavorite ? "currentColor" : "none"} />
                                </button>
                                
                                <button 
                                    onClick={() => { if(window.confirm('Sei sicuro di voler eliminare questo piano?')) onDeletePlan(item.id); }}
                                    className="p-2 bg-slate-50 text-slate-400 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors"
                                    title="Elimina piano"
                                >
                                    <Trash2 size={20} />
                                </button>

                                <button 
                                    onClick={() => onLoadPlan(item)}
                                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md transition-colors whitespace-nowrap ml-auto sm:ml-0"
                                >
                                    Carica <Upload size={16} />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        )}
    </div>
  );
};
