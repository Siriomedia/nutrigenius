
import React, { useState } from 'react';
import { Meal, ShoppingItem } from '../types';
import { ArrowLeft, Clock, ShoppingCart, Info, Flame, ChefHat, Check, X, AlertCircle } from 'lucide-react';
import { MacroBadge } from './MacroBadge';

interface RecipeDetailViewProps {
  meal: Meal;
  onAddIngredients: (ingredients: string[], mealName: string) => void;
  onBack: () => void;
  currentShoppingList: ShoppingItem[];
}

export const RecipeDetailView: React.FC<RecipeDetailViewProps> = ({ meal, onAddIngredients, onBack, currentShoppingList }) => {
  const [isSelectionModalOpen, setIsSelectionModalOpen] = useState(false);
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);

  // Function to normalize string for comparison (simple check)
  const normalize = (s: string) => s.toLowerCase().trim();

  const handleOpenSelection = () => {
    // Select all by default when opening
    setSelectedIngredients(meal.ingredients);
    setIsSelectionModalOpen(true);
  };

  const toggleIngredient = (ingredient: string) => {
    if (selectedIngredients.includes(ingredient)) {
      setSelectedIngredients(prev => prev.filter(i => i !== ingredient));
    } else {
      setSelectedIngredients(prev => [...prev, ingredient]);
    }
  };

  const handleConfirmAdd = () => {
    if (selectedIngredients.length > 0) {
      onAddIngredients(selectedIngredients, meal.name);
      setIsSelectionModalOpen(false);
    }
  };

  const isIngredientInList = (ingredient: string) => {
    return currentShoppingList.some(item => normalize(item.name) === normalize(ingredient) && !item.checked);
  };

  return (
    <div className="max-w-3xl mx-auto animate-fade-in pb-12 relative">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-6 transition-colors font-medium">
            <ArrowLeft size={20} /> Torna Indietro
        </button>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
            {/* Header - Responsive padding and text */}
            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-6 sm:p-8 text-white relative">
                 <div className="flex justify-between items-start mb-4">
                     <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
                        Ricetta KetoGenius
                     </span>
                     <ChefHat className="text-white/30" size={64} />
                 </div>
                 <h2 className="text-2xl sm:text-3xl font-bold mb-2">{meal.name}</h2>
                 <p className="text-emerald-50 text-base sm:text-lg opacity-90 mb-4">{meal.description}</p>
                 
                 {meal.cookingTime && (
                    <div className="inline-flex items-center gap-2 bg-black/20 px-3 py-1.5 rounded-lg text-sm font-medium">
                        <Clock size={16} /> 
                        Tempo: {meal.cookingTime}
                    </div>
                 )}
            </div>

            <div className="p-6 sm:p-8">
                {/* Macros Responsive Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                    <MacroBadge label="Kcal" value={meal.macros.calories} unit="" color="green" />
                    <MacroBadge label="Prot" value={meal.macros.protein} color="red" />
                    <MacroBadge label="Grassi" value={meal.macros.fat} color="yellow" />
                    <MacroBadge label="Carbo" value={meal.macros.carbs} color="blue" />
                </div>

                <div className="grid md:grid-cols-2 gap-6 md:gap-8">
                    {/* Ingredients */}
                    <div>
                         <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                                Ingredienti
                            </h3>
                         </div>
                         <ul className="space-y-3 mb-6">
                            {meal.ingredients.map((ing, idx) => (
                                <li key={idx} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg text-slate-700 text-sm sm:text-base">
                                    <span className="mt-1.5 w-1.5 h-1.5 bg-indigo-500 rounded-full flex-shrink-0"></span>
                                    <span>{ing}</span>
                                </li>
                            ))}
                         </ul>
                         
                         <button 
                            onClick={handleOpenSelection}
                            className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all shadow-md hover:shadow-lg"
                         >
                            <ShoppingCart size={20} /> Aggiungi alla Spesa
                         </button>
                    </div>

                    {/* Instructions */}
                    <div>
                        <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                            <Info size={20} className="text-indigo-500"/> Preparazione
                        </h3>
                        <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 text-slate-600 space-y-4 text-sm sm:text-base">
                             {meal.instructions && meal.instructions.length > 0 ? (
                                meal.instructions.map((step, idx) => (
                                    <div key={idx} className="flex gap-4">
                                        <div className="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold mt-0.5">
                                            {idx + 1}
                                        </div>
                                        <p className="leading-relaxed">{step}</p>
                                    </div>
                                ))
                             ) : (
                                 <p className="italic">Nessuna istruzione dettagliata disponibile.</p>
                             )}
                             
                             <div className="flex items-center gap-2 text-amber-600 text-sm font-medium pt-4 border-t border-slate-200 mt-4">
                                <Flame size={16} /> Ricetta compatibile con i tuoi macro.
                             </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* Selection Modal */}
        {isSelectionModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
             <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden flex flex-col max-h-[90vh]">
                <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 shrink-0">
                   <h3 className="font-bold text-slate-800 flex items-center gap-2">
                      <ShoppingCart className="text-indigo-600" size={20} /> Seleziona Articoli
                   </h3>
                   <button onClick={() => setIsSelectionModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                      <X size={24} />
                   </button>
                </div>
                
                <div className="p-4 overflow-y-auto flex-1">
                    <p className="text-sm text-slate-500 mb-4">Seleziona gli ingredienti da aggiungere alla tua lista della spesa.</p>
                    <div className="space-y-2">
                        {meal.ingredients.map((ing, idx) => {
                            const isPresent = isIngredientInList(ing);
                            const isSelected = selectedIngredients.includes(ing);
                            
                            return (
                              <div 
                                key={idx} 
                                onClick={() => toggleIngredient(ing)}
                                className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${isSelected ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-indigo-200'}`}
                              >
                                  <div className="flex items-center gap-3">
                                      <div className={`w-5 h-5 rounded border flex items-center justify-center ${isSelected ? 'bg-indigo-600 border-indigo-600' : 'bg-white border-slate-300'}`}>
                                          {isSelected && <Check size={14} className="text-white" />}
                                      </div>
                                      <span className={`text-sm font-medium ${isSelected ? 'text-indigo-900' : 'text-slate-600'}`}>{ing}</span>
                                  </div>
                                  
                                  {isPresent && (
                                      <div className="flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-100 px-2 py-1 rounded-full uppercase tracking-wide">
                                          <AlertCircle size={10} /> In Lista
                                      </div>
                                  )}
                              </div>
                            );
                        })}
                    </div>
                </div>

                <div className="p-4 border-t border-slate-100 bg-slate-50 flex gap-3 shrink-0">
                    <button 
                        onClick={() => setIsSelectionModalOpen(false)}
                        className="flex-1 py-3 text-slate-600 font-bold hover:bg-slate-200 rounded-xl transition-colors"
                    >
                        Annulla
                    </button>
                    <button 
                        onClick={handleConfirmAdd}
                        disabled={selectedIngredients.length === 0}
                        className="flex-[2] py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                        Aggiungi ({selectedIngredients.length})
                    </button>
                </div>
             </div>
          </div>
        )}
    </div>
  );
};
