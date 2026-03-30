
import React, { useState, useMemo } from 'react';
import { MealPlanResponse, Meal, DietType } from '../types';
import { Search, Clock, ChevronRight, BookOpen, ArrowLeft, ShoppingCart, Eye, Library, Filter } from 'lucide-react';
import { MacroBadge } from './MacroBadge';

interface AllRecipesViewProps {
  plan: MealPlanResponse | null;
  staticRecipes: Meal[];
  onViewRecipe: (meal: Meal) => void;
  onAddToShoppingList: (ingredients: string[], mealName: string) => void;
  onBack: () => void;
}

export const AllRecipesView: React.FC<AllRecipesViewProps> = ({ plan, staticRecipes, onViewRecipe, onAddToShoppingList, onBack }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'breakfast' | 'lunch' | 'dinner' | 'snack'>('all');
  const [filterDiet, setFilterDiet] = useState<string>('all'); // Diet Filter

  // Extract all unique meals combining Plan + Static Library
  const uniqueMeals = useMemo(() => {
    const mealsMap = new Map<string, Meal & { type: string, source: 'plan' | 'library' }>();

    // 1. Add Static Library
    staticRecipes.forEach(meal => {
        let type = 'lunch';
        const nameLower = meal.name.toLowerCase();
        const descLower = meal.description?.toLowerCase() || '';

        // Improved categorization logic based on keywords
        const snackKeywords = ['snack', 'spuntino', 'chips', 'mandorle', 'noci', 'parmigiano', 'olive', 'cioccolato', 'yogurt', 'kefir', 'fat bomb', 'bocconcini', 'sedano', 'cetrioli', 'fragole', 'mousse', 'pudding', 'cracker', 'barretta', 'semi', 'salamini', 'kabanos'];
        const breakfastKeywords = ['uova', 'pancake', 'muffin', 'colazione', 'toast', 'omelette', 'crepes', 'caffè', 'coffee', 'waffle', 'porridge', 'bowl', 'yogurt'];

        if(breakfastKeywords.some(k => nameLower.includes(k))) {
            type = 'breakfast';
        } else if(snackKeywords.some(k => nameLower.includes(k) || descLower.includes(k))) {
            type = 'snack';
        }
        
        mealsMap.set(meal.name, { ...meal, type, source: 'library' });
    });

    // 2. Add Plan Meals (Overwriting static if name matches, or adding new)
    if (plan) {
        plan.days.forEach(day => {
            const add = (meal: Meal, type: string) => {
                // We prefer 'plan' source tag if it exists in the user's current plan
                mealsMap.set(meal.name, { ...meal, type, source: 'plan' });
            };
            add(day.breakfast, 'breakfast');
            add(day.lunch, 'lunch');
            add(day.dinner, 'dinner');
            if (day.snack) add(day.snack, 'snack');
        });
    }

    return Array.from(mealsMap.values());
  }, [plan, staticRecipes]);

  // Filter logic
  const filteredMeals = uniqueMeals.filter(meal => {
    const matchesSearch = meal.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          meal.ingredients.some(i => i.toLowerCase().includes(searchTerm.toLowerCase()));
    
    // Meal Type Filter
    const matchesType = filterType === 'all' || meal.type === filterType || (filterType === 'dinner' && meal.type === 'lunch' && meal.source === 'library');
    
    // Diet Type Filter (New)
    const matchesDiet = filterDiet === 'all' || (meal.tags && meal.tags.includes(filterDiet));

    return matchesSearch && matchesType && matchesDiet;
  });

  const getTypeLabel = (type: string) => {
    switch(type) {
      case 'breakfast': return 'Colazione';
      case 'lunch': return 'Pranzo';
      case 'dinner': return 'Cena';
      case 'snack': return 'Spuntino';
      default: return 'Pasto';
    }
  };

  const getTypeColor = (type: string) => {
    switch(type) {
      case 'breakfast': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'lunch': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'dinner': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'snack': return 'bg-pink-100 text-pink-800 border-pink-200';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  return (
    <div className="max-w-6xl mx-auto animate-fade-in pb-12">
      <div className="flex flex-col gap-6 mb-8">
         <div className="flex justify-between items-center">
            <div>
                <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-2 transition-colors font-medium">
                    <ArrowLeft size={20} /> Torna Indietro
                </button>
                <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
                    <Library className="text-indigo-600" /> Ricettario KetoGenius
                </h2>
                <p className="text-slate-500">Accesso a {uniqueMeals.length} ricette esclusive dai nostri libri.</p>
            </div>
            
            <div className="hidden md:block bg-indigo-50 px-4 py-2 rounded-xl text-indigo-800 text-sm font-bold">
                 {filteredMeals.length} Ricette Trovate
            </div>
         </div>

         <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4">
             {/* Search */}
             <div className="relative flex-1">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                 <input 
                    type="text" 
                    placeholder="Cerca pollo, avocado, uova..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none w-full"
                 />
             </div>
             
             {/* Filter Diet Type (NEW) */}
             <div className="relative md:w-64">
                 <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none">
                     <Filter size={18} />
                 </div>
                 <select 
                    value={filterDiet}
                    onChange={(e) => setFilterDiet(e.target.value)}
                    className="pl-10 pr-8 py-3 w-full border border-slate-200 rounded-xl bg-slate-50 focus:ring-2 focus:ring-indigo-500 outline-none font-medium text-slate-700 appearance-none cursor-pointer hover:bg-slate-100 transition-colors"
                 >
                     <option value="all">Tutte le Diete</option>
                     {Object.values(DietType).map(d => (
                         <option key={d} value={d}>{d}</option>
                     ))}
                 </select>
             </div>

             {/* Filter Meal Type */}
             <div className="md:w-48">
                 <select 
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value as any)}
                    className="px-4 py-3 w-full border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-indigo-500 outline-none font-medium cursor-pointer"
                 >
                     <option value="all">Tutti i Pasti</option>
                     <option value="breakfast">Colazione</option>
                     <option value="lunch">Pranzo</option>
                     <option value="dinner">Cena</option>
                     <option value="snack">Spuntino</option>
                 </select>
             </div>
         </div>
      </div>

      {filteredMeals.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-slate-100 shadow-sm">
             <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                 <Search size={32} className="text-slate-300" />
             </div>
             <p className="text-slate-500 font-medium">Nessuna ricetta trovata con questi filtri.</p>
             <button onClick={() => {setFilterDiet('all'); setFilterType('all'); setSearchTerm('');}} className="mt-4 text-indigo-600 font-bold hover:underline">
                 Resetta Filtri
             </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMeals.slice(0, 100).map((meal, idx) => ( // Pagination simulation (limit render)
                <div key={idx} className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-lg transition-all flex flex-col group">
                    <div className="p-5 flex-1">
                        <div className="flex justify-between items-start mb-3">
                            <div className="flex flex-wrap gap-2">
                                <span className={`text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-md border ${getTypeColor(meal.type)}`}>
                                    {getTypeLabel(meal.type)}
                                </span>
                                {/* Display Diet Tag if specific */}
                                {meal.tags && meal.tags.length > 0 && meal.tags[0] !== 'Generato' && (
                                     <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-md border bg-slate-100 text-slate-600 border-slate-200 truncate max-w-[100px]">
                                        {meal.tags[0]}
                                     </span>
                                )}
                            </div>
                            <div className="flex items-center gap-1 text-slate-400 text-xs shrink-0">
                                <Clock size={14} /> {meal.cookingTime}
                            </div>
                        </div>
                        
                        <h3 className="font-bold text-xl text-slate-800 mb-2 line-clamp-2 group-hover:text-indigo-600 transition-colors" title={meal.name}>
                            {meal.name}
                        </h3>
                        <p className="text-slate-500 text-sm line-clamp-2 mb-4">
                            {meal.description}
                        </p>

                        <div className="grid grid-cols-4 gap-1 mb-4 bg-slate-50 p-2 rounded-lg">
                            <div className="text-center">
                                <span className="block text-[10px] text-slate-400 uppercase font-bold">Kcal</span>
                                <span className="font-bold text-slate-700">{meal.macros.calories}</span>
                            </div>
                            <div className="text-center">
                                <span className="block text-[10px] text-slate-400 uppercase font-bold">Carb</span>
                                <span className="font-bold text-blue-600">{meal.macros.carbs}</span>
                            </div>
                            <div className="text-center">
                                <span className="block text-[10px] text-slate-400 uppercase font-bold">Prot</span>
                                <span className="font-bold text-red-600">{meal.macros.protein}</span>
                            </div>
                            <div className="text-center">
                                <span className="block text-[10px] text-slate-400 uppercase font-bold">Gras</span>
                                <span className="font-bold text-amber-500">{meal.macros.fat}</span>
                            </div>
                        </div>
                    </div>

                    <div className="p-4 bg-white border-t border-slate-100 flex gap-2">
                         <button 
                            onClick={() => onViewRecipe(meal)}
                            className="flex-1 flex items-center justify-center gap-2 py-2 bg-indigo-50 border border-indigo-100 rounded-lg text-indigo-700 font-bold hover:bg-indigo-100 transition-colors text-sm"
                         >
                            <Eye size={16} /> Dettagli
                         </button>
                         <button 
                            onClick={() => onAddToShoppingList(meal.ingredients, meal.name)}
                            className="flex items-center justify-center p-2 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-600 hover:bg-emerald-100 transition-colors"
                            title="Aggiungi alla spesa"
                         >
                            <ShoppingCart size={18} />
                         </button>
                    </div>
                </div>
            ))}
        </div>
      )}
      {filteredMeals.length > 100 && (
          <div className="text-center mt-8 text-slate-400 text-sm">
              Mostrando le prime 100 ricette di {filteredMeals.length}. Usa la ricerca per trovarne altre.
          </div>
      )}
    </div>
  );
};
