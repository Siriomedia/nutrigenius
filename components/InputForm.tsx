
import React, { useState, useEffect } from 'react';
import { UserProfile, DietType, ActivityLevel, IntermittentFasting, AnalysisResult, PlanDuration, PriorityFocus } from '../types';
import { calculateAnalysis } from '../utils/analysis';
import { Scale, Ruler, User, Utensils, Target, Activity, Clock, Droplets, Moon, Brain, Flame, ArrowRight, ArrowLeft, Calendar as CalendarIcon, Sparkles, Zap, DollarSign, ChefHat, Layers, Check, Heart, Beef, Leaf, Fish, Dumbbell } from 'lucide-react';

interface InputFormProps {
  onAnalysisComplete: (profile: UserProfile, analysis: AnalysisResult) => void;
  initialProfile: UserProfile | null;
}

export const InputForm: React.FC<InputFormProps> = ({ onAnalysisComplete, initialProfile }) => {
  const [step, setStep] = useState(1);
  const totalSteps = 4;

  const defaultDate = new Date();
  defaultDate.setMonth(defaultDate.getMonth() + 3);
  const defaultDateString = defaultDate.toISOString().split('T')[0];
  const todayString = new Date().toISOString().split('T')[0];

  const [formData, setFormData] = useState<UserProfile>({
    age: 30,
    weight: 70,
    height: 170,
    gender: 'female',
    startDate: todayString,
    weightHistory: [],
    ketoneHistory: [],
    measurementHistory: [], // Inizializzato array vuoto
    activityLevel: ActivityLevel.SEDENTARY,
    sleepQuality: 'average',
    stressLevel: 'medium',
    waterIntake: 'medium',
    dietType: DietType.KETO,
    fastingType: IntermittentFasting.NONE,
    mealSizePreference: 'balanced',
    cookingTime: 'moderate',
    allergies: '',
    foodDislikes: '',
    goal: 'Perdita di peso',
    targetWeight: 65,
    targetDate: defaultDateString,
    planDuration: PlanDuration.WEEKLY,
    priorityFocus: 'variety',
    extraNotes: '',
    macroPreferences: {
        isCustom: false,
        carbsRatio: 5,
        proteinRatio: 25,
        fatRatio: 70
    }
  });

  useEffect(() => {
    if (initialProfile) {
        setFormData(prev => ({
            ...initialProfile,
            ketoneHistory: initialProfile.ketoneHistory || [],
            measurementHistory: initialProfile.measurementHistory || [],
            // Ensure macroPreferences exists for older profiles
            macroPreferences: initialProfile.macroPreferences || {
                isCustom: false,
                carbsRatio: 5,
                proteinRatio: 25,
                fatRatio: 70
            },
            priorityFocus: initialProfile.priorityFocus || 'variety',
            extraNotes: initialProfile.extraNotes || ''
        }));
    }
  }, [initialProfile]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: ['age', 'weight', 'height', 'targetWeight'].includes(name) ? Number(value) : value
    }));
  };

  const nextStep = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      // Add initial weight to history if it's empty
      const updatedProfile = { ...formData };
      if (updatedProfile.weightHistory.length === 0) {
        updatedProfile.weightHistory = [{ date: todayString, weight: formData.weight }];
      }
      const analysis = calculateAnalysis(updatedProfile);
      onAnalysisComplete(updatedProfile, analysis);
    }
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const getPriorityTip = (focus: PriorityFocus) => {
      switch(focus) {
          case 'satiety': return "💡 Consiglio: Punteremo su cibi ad alto volume (verdure verdi) e proteine solide per tenerti pieno a lungo senza sgarrare.";
          case 'taste': return "💡 Consiglio: Includeremo più grassi 'gourmet' (formaggi, salse, avocado) per rendere la dieta un piacere, non un sacrificio.";
          case 'speed': return "💡 Consiglio: Useremo ricette 'one-pan' e ingredienti pronti all'uso per minimizzare il tempo in cucina.";
          case 'budget': return "💡 Consiglio: Privilegeremo uova, carne macinata e verdure di stagione per massimizzare il risparmio.";
          case 'variety': return "💡 Consiglio: Cercheremo di non ripetere mai lo stesso piatto principale per stimolare il palato.";
          case 'wellness': return "💡 Consiglio: Privilegeremo ingredienti anti-infiammatori e ricchi di micronutrienti per il massimo benessere.";
          default: return "";
      }
  };

  // Helper for diet selection cards
  const DietCard = ({ type, label, icon, desc, color }: { type: DietType, label: string, icon: React.ReactNode, desc: string, color: string }) => {
      // Clone icon to enforce size responsiveness
      const responsiveIcon = React.cloneElement(icon as React.ReactElement, { 
          size: 16, // Default smaller size base
          className: "sm:w-5 sm:h-5 w-4 h-4" // Tailwind classes for responsive sizing
      });

      return (
      <button 
        type="button"
        onClick={() => setFormData({...formData, dietType: type})}
        className={`relative p-2 sm:p-3 rounded-xl sm:rounded-2xl border-2 transition-all flex flex-col items-center sm:items-start text-center sm:text-left gap-1.5 sm:gap-2 h-full ${formData.dietType === type ? `border-${color}-500 bg-${color}-50 shadow-md ring-1 ring-${color}-500` : 'border-slate-100 hover:border-slate-300 bg-white'}`}
      >
          <div className={`p-1.5 sm:p-2 rounded-lg shrink-0 ${formData.dietType === type ? `bg-${color}-500 text-white` : `bg-${color}-100 text-${color}-600`}`}>
              {responsiveIcon}
          </div>
          <div className="w-full min-w-0">
              <span className={`block font-bold text-[11px] sm:text-sm leading-tight truncate ${formData.dietType === type ? `text-${color}-900` : 'text-slate-700'}`}>{label}</span>
              <span className="text-[9px] sm:text-[10px] text-slate-500 leading-tight block mt-0.5 sm:mt-1 line-clamp-2 h-6 sm:h-auto overflow-hidden">{desc}</span>
          </div>
          {formData.dietType === type && <div className={`absolute top-1 right-1 sm:top-2 sm:right-2 text-${color}-500`}><Check size={12} className="sm:w-4 sm:h-4"/></div>}
      </button>
      );
  };

  const renderStep1 = () => (
    <div className="space-y-6 animate-fade-in">
       <h3 className="text-xl font-semibold text-slate-700 flex items-center gap-2">
         <User className="text-indigo-500" /> Dati Biometrici
       </h3>
       
       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1">
             <label className="text-sm font-semibold text-slate-500">Sesso Biologico</label>
             <div className="flex bg-slate-100 rounded-lg p-1">
               <button type="button" onClick={() => setFormData({...formData, gender: 'female'})} className={`flex-1 py-3 rounded-md text-sm font-medium transition-all ${formData.gender === 'female' ? 'bg-white shadow text-slate-800' : 'text-slate-400'}`}>Donna</button>
               <button type="button" onClick={() => setFormData({...formData, gender: 'male'})} className={`flex-1 py-3 rounded-md text-sm font-medium transition-all ${formData.gender === 'male' ? 'bg-white shadow text-slate-800' : 'text-slate-400'}`}>Uomo</button>
             </div>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-semibold text-slate-500">Età</label>
            <input type="number" name="age" value={formData.age} onChange={handleChange} className="w-full p-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none" required />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-semibold text-slate-500 flex items-center gap-1">
               <Ruler size={14} /> Altezza (cm)
            </label>
            <input type="number" name="height" value={formData.height} onChange={handleChange} className="w-full p-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none" required />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-semibold text-slate-500 flex items-center gap-1">
              <Scale size={14} /> Peso Iniziale (kg)
            </label>
            <input type="number" name="weight" value={formData.weight} onChange={handleChange} className="w-full p-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none" required />
          </div>
       </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6 animate-fade-in">
        <h3 className="text-xl font-semibold text-slate-700 flex items-center gap-2">
         <Activity className="text-indigo-500" /> Stile di Vita
       </h3>

       <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-500">Livello di Attività Fisica</label>
            <select name="activityLevel" value={formData.activityLevel} onChange={handleChange} className="w-full p-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
              {Object.values(ActivityLevel).map((level) => (
                <option key={level} value={level}>{level}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-500 flex items-center gap-1"><Moon size={14}/> Qualità del Sonno</label>
                <select name="sleepQuality" value={formData.sleepQuality} onChange={handleChange} className="w-full p-3 rounded-lg border border-slate-200 bg-white">
                    <option value="poor">Scarsa (meno di 6h o disturbato)</option>
                    <option value="average">Media (6-7h)</option>
                    <option value="good">Buona (7-8h+ riposanti)</option>
                </select>
            </div>
            <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-500 flex items-center gap-1"><Brain size={14}/> Livello di Stress</label>
                <select name="stressLevel" value={formData.stressLevel} onChange={handleChange} className="w-full p-3 rounded-lg border border-slate-200 bg-white">
                    <option value="low">Basso</option>
                    <option value="medium">Medio</option>
                    <option value="high">Alto (influisce sulle abitudini)</option>
                </select>
            </div>
          </div>

           <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-500 flex items-center gap-1"><Droplets size={14}/> Quanta acqua bevi oggi?</label>
                <select name="waterIntake" value={formData.waterIntake} onChange={handleChange} className="w-full p-3 rounded-lg border border-slate-200 bg-white">
                    <option value="low">Poca (meno di 1L)</option>
                    <option value="medium">Media (1L - 2L)</option>
                    <option value="high">Tanta (più di 2L)</option>
                </select>
            </div>
       </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6 animate-fade-in">
        <h3 className="text-xl font-semibold text-slate-700 flex items-center gap-2">
         <Utensils className="text-indigo-500" /> Nutrizione & Abitudini
       </h3>

       <div className="space-y-4">
          <label className="text-sm font-semibold text-slate-500 block mb-1">Scegli il tuo stile</label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3">
            <DietCard 
                type={DietType.KETO} 
                label="Keto Strict" 
                icon={<Flame size={18}/>} 
                desc="<30g Carbo. Brucia grassi estremo." 
                color="emerald" 
            />
            <DietCard 
                type={DietType.LOW_CARB} 
                label="Low Carb" 
                icon={<Activity size={18}/>} 
                desc="Flessibile. Controllo insulina." 
                color="blue" 
            />
            <DietCard 
                type={DietType.MEDITERRANEAN} 
                label="Mediterranea" 
                icon={<Fish size={18}/>} 
                desc="Longevità & Cuore sano." 
                color="teal" 
            />
            <DietCard 
                type={DietType.HIGH_PROTEIN} 
                label="High Protein" 
                icon={<Dumbbell size={18}/>} 
                desc="Massa muscolare & Sazietà." 
                color="violet" 
            />
            <DietCard 
                type={DietType.PLANT_BASED} 
                label="Plant Based" 
                icon={<Leaf size={18}/>} 
                desc="Veg / Flexitarian. Focus piante." 
                color="green" 
            />
            <DietCard 
                type={DietType.CARNIVORE} 
                label="Carnivore" 
                icon={<Beef size={18}/>} 
                desc="Solo carne. Eliminazione." 
                color="rose" 
            />
            <DietCard 
                type={DietType.DASH} 
                label="DASH" 
                icon={<Heart size={18}/>} 
                desc="Pressione & Salute." 
                color="sky" 
            />
            <DietCard 
                type={DietType.PALEO} 
                label="Paleo" 
                icon={<Target size={18}/>} 
                desc="Cibi ancestrali. No processati." 
                color="amber" 
            />
          </div>

          <div className="space-y-2 mt-6 border-t border-slate-100 pt-4">
             <label className="text-sm font-semibold text-slate-500 flex items-center gap-1"><Clock size={14} /> Digiuno Intermittente</label>
             <select name="fastingType" value={formData.fastingType} onChange={handleChange} className="w-full p-3 rounded-lg border border-slate-200 bg-white">
                {Object.values(IntermittentFasting).map((f) => (
                    <option key={f} value={f}>{f}</option>
                ))}
             </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-500">Preferenza Pasti</label>
                <select name="mealSizePreference" value={formData.mealSizePreference} onChange={handleChange} className="w-full p-3 rounded-lg border border-slate-200 bg-white">
                    <option value="balanced">Pasti Bilanciati</option>
                    <option value="larger_lunch">Pranzo più abbondante</option>
                    <option value="larger_dinner">Cena più abbondante</option>
                </select>
             </div>
             <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-500">Tempo per Cucinare</label>
                <select name="cookingTime" value={formData.cookingTime} onChange={handleChange} className="w-full p-3 rounded-lg border border-slate-200 bg-white">
                    <option value="quick">Poco (Ricette veloci)</option>
                    <option value="moderate">Medio (30-45 min)</option>
                    <option value="elaborate">Tanto (Mi piace cucinare)</option>
                </select>
             </div>
          </div>

          <div className="space-y-2">
             <label className="text-sm font-semibold text-slate-500">Allergie / Intolleranze</label>
             <input type="text" name="allergies" value={formData.allergies} onChange={handleChange} placeholder="Es. Lattosio, Glutine, Frutta secca..." className="w-full p-3 rounded-lg border border-slate-200" />
          </div>

           <div className="space-y-2">
             <label className="text-sm font-semibold text-slate-500">Cibi che non ti piacciono</label>
             <input type="text" name="foodDislikes" value={formData.foodDislikes} onChange={handleChange} placeholder="Es. Pesce, Cavolfiore..." className="w-full p-3 rounded-lg border border-slate-200" />
          </div>
       </div>
    </div>
  );

  const renderStep4 = () => {
    // --- SMART RECOMMENDATION LOGIC ---
    const heightInMeters = formData.height / 100;
    // Calcolo range BMI salutare (18.5 - 24.9)
    const minHealthyWeight = 18.5 * heightInMeters * heightInMeters;
    const maxHealthyWeight = 24.9 * heightInMeters * heightInMeters;
    // Peso Ideale (Target BMI 22 per donne, 23 per uomini circa, usiamo 22 come media fit)
    const idealWeight = 22 * heightInMeters * heightInMeters;

    // Calcolo tempo stimato (0.75kg a settimana è una perdita sana e sostenibile)
    const weightToLose = formData.weight - idealWeight;
    let recommendedWeeks = 0;
    let suggestionText = "";
    
    if (weightToLose > 0) {
        recommendedWeeks = weightToLose / 0.75; 
        suggestionText = `Per perdere ${weightToLose.toFixed(1)}kg in modo sano.`;
    } else {
        suggestionText = "Il tuo peso attuale è già ottimale. Mantenimento consigliato.";
    }

    const recommendedDateObj = new Date();
    recommendedDateObj.setDate(recommendedDateObj.getDate() + (recommendedWeeks * 7));
    const recommendedDateIso = recommendedDateObj.toISOString().split('T')[0];
    const recommendedDateDisplay = recommendedDateObj.toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });

    const applySuggestion = () => {
        setFormData(prev => ({
            ...prev,
            targetWeight: parseFloat(idealWeight.toFixed(1)),
            targetDate: recommendedDateIso,
            goal: `Raggiungere il peso forma di ${idealWeight.toFixed(1)}kg`
        }));
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <h3 className="text-xl font-semibold text-slate-700 flex items-center gap-2">
            <Target className="text-indigo-500" /> Obiettivi & Personalizzazione
        </h3>

        <div className="space-y-4">
                {/* OBIETTIVO */}
                <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-500 flex items-center gap-1"><Flame size={14}/> Obiettivo Specifico</label>
                    <textarea 
                        name="goal" 
                        value={formData.goal} 
                        onChange={handleChange} 
                        placeholder="Es. Voglio perdere 5kg per il matrimonio..." 
                        className="w-full p-3 rounded-lg border border-slate-200 h-16 text-sm"
                        required 
                    />
                </div>

                {/* --- SMART ADVICE BOX --- */}
                <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 shadow-sm">
                    <div className="flex items-center gap-2 font-bold text-indigo-800 mb-3 text-sm uppercase tracking-wide">
                        <Brain size={18} className="text-indigo-600" /> Il Consiglio dell'Esperto
                    </div>
                    
                    <div className="text-sm text-indigo-900 mb-3 space-y-1">
                        <p>Basandomi sulla tua altezza di <strong>{formData.height} cm</strong>:</p>
                        <ul className="list-disc pl-5 space-y-1 text-indigo-800">
                            <li>Il tuo <strong>Peso Forma Ideale</strong> è circa <strong>{idealWeight.toFixed(1)} kg</strong>.</li>
                            <li>Range salutare: {minHealthyWeight.toFixed(1)}kg - {maxHealthyWeight.toFixed(1)}kg.</li>
                            {weightToLose > 0 && (
                                <li>Per arrivarci in modo sano (senza yo-yo), ti consiglio come data il <strong>{recommendedDateDisplay}</strong>.</li>
                            )}
                        </ul>
                    </div>

                    <button 
                        type="button"
                        onClick={applySuggestion}
                        className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2 shadow-sm"
                    >
                        <Check size={16} /> Applica questi valori suggeriti
                    </button>
                </div>

                {/* PRIORITÀ (NEW) */}
                <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-500 flex items-center gap-1"><Sparkles size={14} className="text-amber-500"/> Cosa vuoi privilegiare?</label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {[
                        { id: 'variety', label: 'Varietà', icon: <Sparkles size={16}/> },
                        { id: 'satiety', label: 'Sazietà', icon: <Layers size={16}/> },
                        { id: 'budget', label: 'Budget', icon: <DollarSign size={16}/> },
                        { id: 'taste', label: 'Gusto', icon: <ChefHat size={16}/> },
                        { id: 'speed', label: 'Velocità', icon: <Zap size={16}/> },
                        { id: 'wellness', label: 'Benessere', icon: <Heart size={16}/> },
                    ].map(p => (
                        <button
                            type="button"
                            key={p.id}
                            onClick={() => setFormData({...formData, priorityFocus: p.id as PriorityFocus})}
                            className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all text-xs font-medium gap-1 ${formData.priorityFocus === p.id ? 'bg-indigo-600 text-white border-indigo-600 shadow-md transform scale-105' : 'bg-white text-slate-500 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50'}`}
                        >
                            {p.icon}
                            {p.label}
                        </button>
                    ))}
                </div>
                {/* TIP BOX */}
                {formData.priorityFocus && (
                    <div className="bg-indigo-50 border border-indigo-100 p-3 rounded-lg text-xs text-indigo-800 leading-relaxed italic animate-fade-in">
                        {getPriorityTip(formData.priorityFocus)}
                    </div>
                )}
                </div>
                
                {/* NOTE EXTRA (NEW) */}
                <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-500">Note Extra per l'IA (Opzionale)</label>
                    <input 
                        type="text" 
                        name="extraNotes" 
                        value={formData.extraNotes} 
                        onChange={handleChange} 
                        placeholder="Es. Amo l'avocado, odio il maiale..." 
                        className="w-full p-3 rounded-lg border border-slate-200 text-sm" 
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-500">Peso Obiettivo (kg)</label>
                        <input type="number" name="targetWeight" value={formData.targetWeight} onChange={handleChange} className="w-full p-3 rounded-lg border border-slate-200 font-bold text-indigo-900 bg-slate-50" />
                    </div>
                    
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-500 flex items-center gap-1"><CalendarIcon size={14}/> Entro la data</label>
                        <input type="date" name="targetDate" value={formData.targetDate} onChange={handleChange} className="w-full p-3 rounded-lg border border-slate-200 font-bold text-indigo-900 bg-slate-50" />
                    </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100">
                    <label className="text-sm font-semibold text-slate-800 flex items-center gap-1">Durata Piano Alimentare</label>
                    <select name="planDuration" value={formData.planDuration} onChange={handleChange} className="w-full p-3 rounded-lg border border-indigo-200 bg-indigo-50 font-medium">
                        {Object.values(PlanDuration).map((d) => (
                            <option key={d} value={d}>{d}</option>
                        ))}
                    </select>
                </div>
        </div>
        </div>
    );
  };

  return (
    <div className="max-w-xl mx-auto bg-white p-4 sm:p-8 rounded-2xl shadow-xl border border-slate-100">
      <div className="mb-6">
         <div className="flex justify-between items-center text-xs font-semibold text-slate-400 mb-2">
            <span>Step {step} di {totalSteps}</span>
            <span>{Math.round((step / totalSteps) * 100)}% Completato</span>
         </div>
         <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div className="bg-indigo-600 h-full transition-all duration-300" style={{ width: `${(step / totalSteps) * 100}%` }}></div>
         </div>
      </div>

      <form onSubmit={(e) => e.preventDefault()}>
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
        {step === 4 && renderStep4()}

        <div className="flex justify-between mt-8 pt-6 border-t border-slate-100">
             {step > 1 ? (
                 <button type="button" onClick={prevStep} className="flex items-center gap-2 px-6 py-3 text-slate-600 font-medium hover:text-slate-900 transition-colors">
                    <ArrowLeft size={18} /> Indietro
                 </button>
             ) : <div></div>}
             
             <button 
                type={step === totalSteps ? 'submit' : 'button'}
                onClick={nextStep} 
                className="flex items-center gap-2 px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all"
             >
                {step === totalSteps ? 'Analizza Profilo' : 'Avanti'} {step < totalSteps && <ArrowRight size={18} />}
             </button>
        </div>
      </form>
    </div>
  );
};
