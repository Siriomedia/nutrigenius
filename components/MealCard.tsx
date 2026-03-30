import React, { useState } from 'react';
import { Meal } from '../types';
import { MacroBadge } from './MacroBadge';
import { ChevronDown, ChevronUp, RefreshCw, Eye, ShoppingCart } from 'lucide-react';

interface MealCardProps {
  title: string;
  meal: Meal;
  onSwap: (altName?: string) => Promise<void>;
  onViewRecipe: () => void;
  onAddToList: () => void;
}

export const MealCard: React.FC<MealCardProps> = ({ title, meal, onSwap, onViewRecipe, onAddToList }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isSwapping, setIsSwapping] = useState(false);

  const handleSwapClick = async (altName?: string) => {
    setIsSwapping(true);
    try {
        await onSwap(altName);
    } finally {
        setIsSwapping(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-4 transition-all hover:shadow-md">
      <div 
        className="p-4 flex justify-between items-center cursor-pointer bg-slate-50"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex flex-col">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">{title}</span>
          <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            {meal.name}
            {isSwapping && <RefreshCw className="animate-spin text-indigo-500" size={16} />}
          </h3>
        </div>
        <div className="flex items-center gap-2">
           <div className="text-right mr-2 hidden sm:block">
            <span className="text-sm text-slate-600 block">{meal.macros.calories} kcal</span>
            <span className="text-xs text-emerald-600 font-medium">{meal.macros.carbs}g Carbo</span>
          </div>
          {isOpen ? <ChevronUp size={20} className="text-slate-400" /> : <ChevronDown size={20} className="text-slate-400" />}
        </div>
      </div>

      {isOpen && (
        <div className="p-4 border-t border-slate-100">
          <p className="text-slate-600 mb-4 italic text-sm sm:text-base">{meal.description}</p>
          
          <div className="flex flex-col sm:flex-row gap-2 mb-6">
             <button 
                onClick={(e) => { e.stopPropagation(); onViewRecipe(); }}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 transition-colors text-sm font-semibold"
             >
                <Eye size={16} /> Vedi Ricetta
             </button>
             <button 
                onClick={(e) => { e.stopPropagation(); onAddToList(); }}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100 transition-colors text-sm font-semibold"
             >
                <ShoppingCart size={16} /> Aggiungi Spesa
             </button>
          </div>

          {/* Macros Grid - Responsive: 2 cols on mobile, 4 cols on tablet+ */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
             <MacroBadge label="Kcal" value={meal.macros.calories} unit="" color="green" />
             <MacroBadge label="Prot" value={meal.macros.protein} color="red" />
             <MacroBadge label="Gras" value={meal.macros.fat} color="yellow" />
             <MacroBadge label="Carb" value={meal.macros.carbs} color="blue" />
          </div>

          {/* Alternatives Section */}
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
              <div className="flex items-center justify-between mb-3">
                 <div className="flex items-center gap-2">
                    <RefreshCw size={14} className="text-indigo-500" />
                    <h4 className="text-xs font-bold text-indigo-700 uppercase">Non ti piace? Scegli un'alternativa</h4>
                 </div>
              </div>
              
              <div className="flex flex-wrap gap-2">
                 <button 
                    onClick={(e) => { e.stopPropagation(); handleSwapClick(); }}
                    disabled={isSwapping}
                    className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 text-slate-600 rounded-full hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-600 transition-colors disabled:opacity-50"
                 >
                    {isSwapping ? 'Generazione...' : 'Genera Alternativa Casuale'}
                 </button>

                 {meal.alternatives.map((alt, idx) => (
                   <button 
                        key={idx}
                        onClick={(e) => { e.stopPropagation(); handleSwapClick(alt); }}
                        disabled={isSwapping}
                        className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 text-slate-600 rounded-full hover:bg-emerald-50 hover:border-emerald-200 hover:text-emerald-600 transition-colors disabled:opacity-50"
                   >
                        {alt}
                   </button>
                 ))}
              </div>
            </div>
        </div>
      )}
    </div>
  );
};