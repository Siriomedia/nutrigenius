
import React, { useState, useEffect, useRef } from 'react';
import { MealPlanResponse, DailyPlan, Meal, UserProfile, AnalysisResult } from '../types';
import { MealCard } from './MealCard';
import { Calendar, List, ArrowLeft, ArrowRight, FileDown, Loader2, TrendingUp, Target, ChefHat, X, Eye, Printer, ZoomIn, Share2, Sparkles, MessageSquare, Info, Droplets, Zap, AlertTriangle, Utensils, Gift, ChevronDown, ChevronUp, Lightbulb } from 'lucide-react';
import { refineMealPlan } from '../services/geminiService';

declare var html2pdf: any;

interface PlanDisplayProps {
  plan: MealPlanResponse;
  profile: UserProfile;
  analysis: AnalysisResult;
  onReset: () => void;
  onSwapMeal: (day: number, type: keyof DailyPlan, altName?: string) => Promise<void>;
  onViewRecipe: (meal: Meal) => void;
  onAddToShoppingList: (ingredients: string[], mealName: string) => void;
  onUpdatePlan: (newPlan: MealPlanResponse) => void;
}

export const PlanDisplay: React.FC<PlanDisplayProps> = ({ 
    plan, 
    profile,
    analysis,
    onReset, 
    onSwapMeal, 
    onViewRecipe, 
    onAddToShoppingList,
    onUpdatePlan
}) => {
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [currentWeek, setCurrentWeek] = useState(0);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [showPdfPreview, setShowPdfPreview] = useState(false);
  const [previewScale, setPreviewScale] = useState(1);
  const sheetRef = useRef<HTMLDivElement>(null);

  // State for Feedback/Refine Modal
  const [isRefineModalOpen, setIsRefineModalOpen] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const [isRefining, setIsRefining] = useState(false);
  
  // State for collapsible tips section
  const [isTipsExpanded, setIsTipsExpanded] = useState(false);
  
  // State for collapsible parameters section
  const [isParamsExpanded, setIsParamsExpanded] = useState(false);
  
  // State for AI info tooltip
  const [showAiInfoTooltip, setShowAiInfoTooltip] = useState(false);

  // Calcola scale per mobile
  useEffect(() => {
    if (!showPdfPreview) return;

    const handleResize = () => {
        const SHEET_WIDTH = 1123; // Larghezza A4 Landscape
        const MARGIN = 40; // Margine schermo
        const windowWidth = window.innerWidth;
        
        if (windowWidth < (SHEET_WIDTH + MARGIN)) {
            const newScale = (windowWidth - MARGIN) / SHEET_WIDTH;
            setPreviewScale(newScale);
        } else {
            setPreviewScale(1);
        }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [showPdfPreview]);

  const handleRefinePlan = async () => {
      if (!feedbackText.trim()) return;

      setIsRefining(true);
      try {
          const refinedPlan = await refineMealPlan(plan, profile, feedbackText);
          onUpdatePlan(refinedPlan);
          setIsRefineModalOpen(false);
          setFeedbackText('');
      } catch (error) {
          alert("Errore durante la modifica del piano. Riprova.");
          console.error(error);
      } finally {
          setIsRefining(false);
      }
  };

  // Configurazione PDF
  const getPdfOptions = () => ({
    margin: [5, 5, 5, 5],
    filename: `NutriGeniusAI_Piano_${profile.dietType}.pdf`,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { 
      scale: 2, 
      useCORS: true, 
      letterRendering: true,
      logging: false
    },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' }
  });

  const generatePdfBlob = async () => {
    const originalElement = sheetRef.current;
    if (!originalElement) return null;

    // Strategia di clonazione robusta per evitare errori "No ID or name found"
    // 1. Clona l'elemento
    const clone = originalElement.cloneNode(true) as HTMLElement;
    
    // 2. Resetta trasformazioni che potrebbero confondere html2canvas
    clone.style.transform = 'none';
    clone.style.margin = '0';
    clone.style.maxWidth = 'none';
    clone.style.width = '1123px'; // Forza larghezza fissa A4 landscape
    
    // 3. Crea un container invisibile ma presente nel DOM
    const container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.left = '-10000px'; // Fuori schermo
    container.style.top = '0';
    container.style.width = '1123px';
    container.style.zIndex = '-100';
    container.appendChild(clone);
    document.body.appendChild(container);

    try {
        // Genera il blob
        const pdfBlob = await html2pdf()
            .set(getPdfOptions())
            .from(clone)
            .output('blob');
            
        return pdfBlob;
    } catch (err) {
        console.error("Errore interno generazione PDF:", err);
        return null;
    } finally {
        // Pulizia sempre
        if (document.body.contains(container)) {
            document.body.removeChild(container);
        }
    }
  };

  const handleDownloadPDF = async () => {
    setIsGeneratingPdf(true);
    try {
        const pdfBlob = await generatePdfBlob();
        if (pdfBlob) {
            const url = URL.createObjectURL(pdfBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Piano_${profile.dietType}.pdf`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } else {
            throw new Error("Blob nullo");
        }
    } catch (err) {
        console.error("Errore PDF:", err);
        alert("Errore generazione PDF. Riprova.");
    } finally {
        setIsGeneratingPdf(false);
    }
  };

  const handleSharePDF = async () => {
    setIsSharing(true);
    try {
        const pdfBlob = await generatePdfBlob();
        if (!pdfBlob) throw new Error("Creazione PDF fallita");

        const file = new File([pdfBlob], `Piano_${profile.dietType}.pdf`, { 
            type: "application/pdf",
            lastModified: new Date().getTime()
        });

        const shareData = {
            files: [file],
            title: 'Il mio Piano NutriGenius AI',
            text: `Ecco il mio piano ${profile.dietType} generato con IA!`,
        };

        // Verifica supporto condivisione file
        if (navigator.canShare && navigator.canShare(shareData)) {
            try {
                await navigator.share(shareData);
            } catch (shareError) {
                if ((shareError as Error).name !== 'AbortError') {
                    console.warn("Condivisione fallita, avvio download...", shareError);
                    // Fallback al download se la condivisione fallisce (es. su Desktop)
                    const url = URL.createObjectURL(pdfBlob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `Piano_${profile.dietType}.pdf`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    alert("Condivisione non supportata. Il file è stato scaricato.");
                }
            }
        } else {
            // Fallback diretto per dispositivi non supportati
            const url = URL.createObjectURL(pdfBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Piano_${profile.dietType}.pdf`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            alert("Il tuo dispositivo non supporta la condivisione diretta. Il file è stato scaricato.");
        }
    } catch (err) {
        console.error("Errore condivisione:", err);
        alert("Impossibile generare il file per la condivisione.");
    } finally {
        setIsSharing(false);
    }
  };

  const startWeight = profile.weight;
  const currentWeight = analysis.currentWeight;
  const targetWeight = profile.targetWeight;
  const lossToDate = (startWeight - currentWeight).toFixed(1);

  const getDayForCalendar = (weekIndex: number, dayIndex: number) => {
     const totalGeneratedDays = plan.days.length;
     const targetDayIndex = (weekIndex * 7 + dayIndex) % totalGeneratedDays;
     return plan.days[targetDayIndex];
  };

  // Helper per renderizzare un pasto nel PDF con dettagli completi (no truncate)
  const renderPdfMeal = (title: string, meal: Meal) => (
    <div style={{ marginBottom: '8px', borderBottom: '1px solid #e2e8f0', paddingBottom: '6px' }}>
        <div style={{ fontSize: '8px', fontWeight: '900', color: '#7c3aed', textTransform: 'uppercase', marginBottom: '1px' }}>{title}</div>
        
        {/* NOME PASTO COMPLETO (No truncate, allow wrap) */}
        <div style={{ fontSize: '9px', fontWeight: 'bold', color: '#1e293b', marginBottom: '2px', lineHeight: '1.2', whiteSpace: 'normal' }}>{meal.name}</div>
        
        {/* INGREDIENTI COMPLETI (Tutti visibili, allow wrap) */}
        <div style={{ fontSize: '7px', color: '#64748b', lineHeight: '1.2', marginBottom: '2px', whiteSpace: 'normal' }}>
            <span style={{ color: '#475569', fontWeight: 'bold' }}>Ingr:</span> {meal.ingredients.join(', ')}
        </div>
        
        <div style={{ fontSize: '7px', fontWeight: 'bold', color: '#059669' }}>
            {meal.macros.calories} kcal | C: {meal.macros.carbs}g
        </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto pb-12 relative">
      
      {/* HEADER UI APPLICATIVA */}
      <div className="mb-8 bg-indigo-50 p-6 rounded-2xl border border-indigo-100 relative z-10 print:hidden">
        <div className="flex justify-between items-start flex-wrap gap-4">
            <div className="flex-1 min-w-[300px]">
                <h2 className="text-2xl font-bold text-indigo-900 mb-2">Il Tuo Piano Personalizzato</h2>
                <p className="text-indigo-700 leading-relaxed mb-4">{plan.introduction}</p>
                
                {/* CONTESTO GENERAZIONE - Collapsible */}
                <button
                    onClick={() => setIsParamsExpanded(!isParamsExpanded)}
                    className="w-full flex items-center justify-between bg-white/60 p-2 rounded-lg border border-indigo-100 text-xs text-indigo-800 hover:bg-white/80 transition-all"
                >
                    <span className="font-bold uppercase text-[10px] text-indigo-400 tracking-wider flex items-center gap-1">
                        <Info size={12}/> Parametri di Generazione
                    </span>
                    {isParamsExpanded ? <ChevronUp size={14} className="text-indigo-400" /> : <ChevronDown size={14} className="text-indigo-400" />}
                </button>
                {isParamsExpanded && (
                    <div className="bg-white/60 p-3 rounded-lg border border-indigo-100 border-t-0 rounded-t-none text-xs text-indigo-800 space-y-1 animate-fade-in">
                        <p>• <strong>Dieta:</strong> {profile.dietType}</p>
                        <p>• <strong>Obiettivo:</strong> {profile.goal}</p>
                        {(profile.allergies || profile.foodDislikes) && (
                            <p>• <strong>Vincoli:</strong> {profile.allergies} {profile.foodDislikes ? `(No: ${profile.foodDislikes})` : ''}</p>
                        )}
                        <p>• <strong>Focus:</strong> {profile.priorityFocus || 'Standard'}</p>
                    </div>
                )}
            </div>
            <div className="flex flex-col gap-2">
                <button 
                    onClick={() => setShowPdfPreview(true)}
                    className="flex items-center gap-3 bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg hover:shadow-indigo-200 active:scale-95 whitespace-nowrap"
                >
                    <Eye size={20} />
                    Anteprima Stampa / PDF
                </button>
                <div className="relative">
                    <button 
                        onClick={() => setIsRefineModalOpen(true)}
                        className="w-full flex items-center gap-3 bg-white text-indigo-700 border border-indigo-200 px-6 py-3 rounded-xl font-bold hover:bg-indigo-50 transition-all shadow-sm whitespace-nowrap"
                    >
                        <Sparkles size={20} className="text-amber-500" />
                        Modifica con IA
                        <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setShowAiInfoTooltip(!showAiInfoTooltip); }}
                            className="ml-1 p-1 rounded-full hover:bg-indigo-100 transition-colors"
                        >
                            <Info size={14} className="text-indigo-400" />
                        </button>
                    </button>
                    {showAiInfoTooltip && (
                        <div className="absolute right-0 top-full mt-2 w-64 p-3 bg-slate-800 text-white text-xs rounded-lg shadow-xl z-50 animate-fade-in">
                            <p className="font-bold mb-1">Come funziona?</p>
                            <p>Descrivi cosa non ti piace del piano (es. "sostituisci il salmone", "voglio colazioni dolci") e l'IA rigenerà il piano mantenendo i tuoi obiettivi nutrizionali.</p>
                            <div className="absolute -top-2 right-4 w-0 h-0 border-l-8 border-r-8 border-b-8 border-transparent border-b-slate-800"></div>
                        </div>
                    )}
                </div>
            </div>
        </div>

        <div className="flex justify-center md:justify-start gap-4 mt-6">
             <button 
                onClick={() => setViewMode('list')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${viewMode === 'list' ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200'}`}
             >
                <List size={18} /> Vista Lista
             </button>
             <button 
                onClick={() => setViewMode('calendar')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${viewMode === 'calendar' ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200'}`}
             >
                <Calendar size={18} /> Vista Calendario
             </button>
        </div>
      </div>

      {/* --- GUIDA STRATEGICA (TIPS) - Collapsible --- */}
      {plan.tips && (
          <div className="mb-8 animate-fade-in relative z-0">
              <button
                  onClick={() => setIsTipsExpanded(!isTipsExpanded)}
                  className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-slate-50 to-indigo-50 border border-slate-200 rounded-xl hover:shadow-md transition-all group"
              >
                  <div className="flex items-center gap-3">
                      <div className="p-2 bg-indigo-100 rounded-lg">
                          <Lightbulb size={20} className="text-indigo-600" />
                      </div>
                      <div className="text-left">
                          <h3 className="font-bold text-slate-800">Consigli e Linee Guida</h3>
                          <p className="text-xs text-slate-500">Idratazione, snack, cibi vietati e strategia pasto libero</p>
                      </div>
                  </div>
                  <div className="flex items-center gap-2 text-indigo-600">
                      <span className="text-xs font-medium hidden sm:block">
                          {isTipsExpanded ? 'Nascondi' : 'Mostra'}
                      </span>
                      {isTipsExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </div>
              </button>
              
              {isTipsExpanded && (
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in">
                      {/* Idratazione */}
                      <div className="bg-cyan-50 border border-cyan-100 p-4 rounded-xl shadow-sm">
                          <h4 className="font-bold text-cyan-800 text-sm flex items-center gap-2 mb-2 uppercase tracking-wide">
                              <Droplets size={16} /> Idratazione
                          </h4>
                          <p className="text-xs text-cyan-700 leading-relaxed">
                              {plan.tips.hydration}
                          </p>
                      </div>

                      {/* Fame SOS */}
                      <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl shadow-sm">
                          <h4 className="font-bold text-emerald-800 text-sm flex items-center gap-2 mb-2 uppercase tracking-wide">
                              <Zap size={16} /> Snack S.O.S.
                          </h4>
                          <ul className="text-xs text-emerald-700 leading-relaxed list-disc pl-4 space-y-1">
                              {plan.tips.emergencySnacks.map((s, i) => <li key={i}>{s}</li>)}
                          </ul>
                      </div>

                      {/* Vietati */}
                      <div className="bg-red-50 border border-red-100 p-4 rounded-xl shadow-sm">
                          <h4 className="font-bold text-red-800 text-sm flex items-center gap-2 mb-2 uppercase tracking-wide">
                              <AlertTriangle size={16} /> Cibi Vietati
                          </h4>
                          <ul className="text-xs text-red-700 leading-relaxed list-disc pl-4 space-y-1">
                              {plan.tips.forbiddenFoods.map((f, i) => <li key={i}>{f}</li>)}
                          </ul>
                      </div>

                      {/* Strategia Pasto Libero */}
                      <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl shadow-sm">
                          <h4 className="font-bold text-amber-800 text-sm flex items-center gap-2 mb-2 uppercase tracking-wide">
                              <Gift size={16} /> Pasto Libero
                          </h4>
                          <p className="text-xs text-amber-700 leading-relaxed">
                              {plan.tips.cheatMealStrategy}
                          </p>
                          <div className="mt-2 pt-2 border-t border-amber-200">
                              <h5 className="font-bold text-[10px] text-amber-800 flex items-center gap-1 uppercase">
                                  <Utensils size={10} /> Extra:
                              </h5>
                              <p className="text-[10px] text-amber-700 italic">
                                  {plan.tips.mealAccompaniments}
                              </p>
                          </div>
                      </div>
                  </div>
              )}
          </div>
      )}

      {/* --- MODALE REFINE (FEEDBACK) --- */}
      {isRefineModalOpen && (
          <div className="fixed inset-0 z-[60] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
              <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col">
                  <div className="p-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
                      <div className="flex justify-between items-start">
                          <h3 className="text-xl font-bold flex items-center gap-2">
                              <Sparkles className="text-yellow-300" /> Personalizza Piano
                          </h3>
                          <button onClick={() => setIsRefineModalOpen(false)} className="text-white/80 hover:text-white">
                              <X size={24} />
                          </button>
                      </div>
                      <p className="text-indigo-100 text-sm mt-2">
                          Non ti piace qualcosa? Spiega cosa cambiare e l'IA rigenererà il piano mantenendo i tuoi obiettivi.
                      </p>
                  </div>
                  
                  <div className="p-6">
                      <label className="block text-sm font-bold text-slate-700 mb-2">
                          Cosa vorresti cambiare?
                      </label>
                      <textarea
                          className="w-full p-4 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-slate-800 h-32 resize-none"
                          placeholder="Es. 'Non mi piace il salmone, sostituiscilo', oppure 'Voglio colazioni solo dolci', 'Rimuovi il formaggio il martedì'..."
                          value={feedbackText}
                          onChange={(e) => setFeedbackText(e.target.value)}
                      ></textarea>
                  </div>

                  <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                      <button 
                          onClick={() => setIsRefineModalOpen(false)}
                          className="px-5 py-2.5 rounded-xl font-bold text-slate-500 hover:bg-slate-200 transition-colors"
                          disabled={isRefining}
                      >
                          Annulla
                      </button>
                      <button 
                          onClick={handleRefinePlan}
                          disabled={!feedbackText.trim() || isRefining}
                          className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-lg disabled:opacity-70 flex items-center gap-2"
                      >
                          {isRefining ? (
                              <>
                                  <Loader2 size={18} className="animate-spin" />
                                  Modificando...
                              </>
                          ) : (
                              <>
                                  <Sparkles size={18} />
                                  Applica Modifiche
                              </>
                          )}
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* --- MODALE ANTEPRIMA PDF --- */}
      {showPdfPreview && (
        <div className="fixed inset-0 z-[100] bg-slate-900/90 backdrop-blur-sm flex flex-col h-screen overflow-hidden animate-fade-in">
           
           {/* Toolbar Anteprima */}
           <div className="bg-white px-4 md:px-6 py-4 flex flex-wrap gap-2 justify-between items-center shadow-md z-10 shrink-0">
               <div className="flex items-center gap-3 text-slate-800">
                   <Printer className="text-indigo-600" size={24} />
                   <div className="hidden sm:block">
                       <h3 className="font-bold text-lg leading-tight">Anteprima di Stampa</h3>
                       <p className="text-xs text-slate-500">A4 Orizzontale • Layout Adattabile</p>
                   </div>
               </div>
               <div className="flex items-center gap-2">
                   <button 
                      onClick={() => setShowPdfPreview(false)}
                      className="px-3 py-2 text-slate-600 font-medium hover:bg-slate-100 rounded-lg transition-colors text-sm"
                   >
                       Chiudi
                   </button>
                   
                   <button 
                      onClick={handleSharePDF}
                      disabled={isSharing || isGeneratingPdf}
                      className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-700 shadow transition-colors disabled:opacity-70 text-sm"
                   >
                       {isSharing ? <Loader2 size={18} className="animate-spin"/> : <Share2 size={18} />}
                       <span className="hidden sm:inline">Condividi</span>
                   </button>

                   <button 
                      onClick={handleDownloadPDF}
                      disabled={isGeneratingPdf || isSharing}
                      className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 shadow transition-colors disabled:opacity-70 text-sm"
                   >
                       {isGeneratingPdf ? <Loader2 size={18} className="animate-spin"/> : <FileDown size={18} />}
                       <span className="hidden sm:inline">Scarica</span>
                   </button>
               </div>
           </div>

           {/* Area di Scorrimento Foglio */}
           <div className="flex-1 overflow-auto bg-slate-800 p-8 md:p-12 flex justify-center items-start cursor-default" onClick={(e) => e.target === e.currentTarget && setShowPdfPreview(false)}>
               
               {/* 
                   WRAPPER SCALE RESPONSIVE
               */}
               <div style={{ 
                    transform: `scale(${previewScale})`, 
                    transformOrigin: 'top center',
                    marginBottom: previewScale < 1 ? `-${(1 - previewScale) * 100}%` : '0' 
               }}>
                    <div 
                        id="pdf-export-sheet"
                        ref={sheetRef}
                        className="bg-white shadow-2xl relative shrink-0"
                        style={{ 
                            width: '1123px', // Width A4 Landscape Fixed
                            minHeight: '794px', // Min height for 1 page
                            height: 'auto', // Allow expansion if content wraps
                            padding: '30px 40px',
                            boxSizing: 'border-box',
                            fontFamily: 'Inter, sans-serif' 
                        }}
                    >
                        {/* --- CONTENUTO DEL PDF --- */}
                        
                        {/* Header Documento */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '2px solid #e2e8f0', paddingBottom: '15px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                <div style={{ backgroundColor: '#10b981', padding: '10px', borderRadius: '10px', color: 'white' }}>
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 20 13.87V21H6Z"/><line x1="6" y1="17" x2="20" y2="17"/></svg>
                                </div>
                                <div>
                                    <h1 style={{ color: '#1e293b', fontSize: '24px', margin: 0, fontWeight: '800', textTransform: 'uppercase', letterSpacing: '-0.5px' }}>NutriGenius AI</h1>
                                    <div style={{ color: '#10b981', fontSize: '14px', fontWeight: 'bold' }}>Piano {profile.dietType}</div>
                                </div>
                            </div>
                            <div style={{ textAlign: 'right', color: '#64748b' }}>
                                <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 'bold' }}>Data Report</div>
                                <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>{new Date().toLocaleDateString('it-IT')}</div>
                            </div>
                        </div>

                        {/* Statistiche Rapide */}
                        <div style={{ display: 'flex', gap: '15px', marginBottom: '25px' }}>
                            <div style={{ flex: 1, backgroundColor: '#f8fafc', padding: '12px 15px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                                <div style={{ fontSize: '9px', color: '#64748b', textTransform: 'uppercase', fontWeight: 'bold' }}>Peso Attuale</div>
                                <div style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a' }}>{currentWeight} kg</div>
                            </div>
                            <div style={{ flex: 1, backgroundColor: '#f0fdf4', padding: '12px 15px', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
                                <div style={{ fontSize: '9px', color: '#166534', textTransform: 'uppercase', fontWeight: 'bold' }}>Obiettivo</div>
                                <div style={{ fontSize: '18px', fontWeight: '800', color: '#15803d' }}>{targetWeight} kg</div>
                            </div>
                            <div style={{ flex: 1, backgroundColor: '#eff6ff', padding: '12px 15px', borderRadius: '8px', border: '1px solid #bfdbfe' }}>
                                <div style={{ fontSize: '9px', color: '#1e40af', textTransform: 'uppercase', fontWeight: 'bold' }}>Target Data</div>
                                <div style={{ fontSize: '18px', fontWeight: '800', color: '#1e3a8a' }}>{analysis.realisticDate || profile.targetDate}</div>
                            </div>
                            <div style={{ flex: 2, backgroundColor: '#fff7ed', padding: '12px 15px', borderRadius: '8px', border: '1px solid #fed7aa', display: 'flex', alignItems: 'center' }}>
                                <div style={{ fontSize: '10px', color: '#9a3412', lineHeight: '1.4' }}>
                                    <strong>Consiglio Rapido:</strong> Bevi {analysis.waterNeeds}L acqua. Carboidrati &lt;{profile.dietType === 'Ketogenic' ? '30g' : '100g'}.
                                </div>
                            </div>
                        </div>

                        {/* Griglia Settimanale */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px', alignItems: 'stretch' }}>
                            {plan.days.map((day) => (
                                <div key={day.day} style={{ border: '1px solid #cbd5e1', borderRadius: '8px', backgroundColor: 'white', display: 'flex', flexDirection: 'column' }}>
                                    {/* Header Giorno */}
                                    <div style={{ backgroundColor: '#f1f5f9', padding: '8px', textAlign: 'center', borderBottom: '1px solid #cbd5e1' }}>
                                        <div style={{ fontSize: '9px', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase' }}>Giorno</div>
                                        <div style={{ fontSize: '18px', fontWeight: '900', color: '#334155' }}>{day.day}</div>
                                    </div>
                                    
                                    {/* Pasti */}
                                    <div style={{ padding: '8px', flex: 1, display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                        {renderPdfMeal("Colazione", day.breakfast)}
                                        {renderPdfMeal("Pranzo", day.lunch)}
                                        {renderPdfMeal("Cena", day.dinner)}
                                        {day.snack && renderPdfMeal("Snack", day.snack)}
                                    </div>

                                    {/* Footer Totali */}
                                    <div style={{ backgroundColor: '#f8fafc', padding: '6px', borderTop: '1px solid #e2e8f0', textAlign: 'center' }}>
                                        <div style={{ fontSize: '10px', fontWeight: '900', color: '#0f172a' }}>{day.dailyTotals.calories} kcal</div>
                                        <div style={{ fontSize: '7px', color: '#64748b', fontWeight: 'bold', marginTop: '2px' }}>
                                            C:{day.dailyTotals.carbs} | P:{day.dailyTotals.protein} | G:{day.dailyTotals.fat}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '10px', color: '#94a3b8', borderTop: '1px solid #e2e8f0', paddingTop: '10px' }}>
                            Generato da <strong>NutriGenius AI</strong> • Il tuo nutrizionista digitale personale
                        </div>
                    </div>
                </div>
           </div>
        </div>
      )}

      {/* --- UI APPLICATIVA REGOLARE --- */}
      <div className="relative z-0">
        {viewMode === 'list' && (
            <div className="animate-fade-in">
            {plan.days.map((day) => (
                <div key={day.day} className="mb-12">
                <div className="flex items-center justify-between mb-4 sticky top-0 bg-slate-50/95 backdrop-blur py-3 z-10 border-b border-slate-200">
                    <h3 className="text-xl font-bold text-slate-800">Giorno {day.day}</h3>
                    <div className="flex gap-2 text-xs font-medium text-slate-600">
                    <span className="px-2 py-1 bg-white rounded border border-slate-200 shadow-sm">Tot. Carbo: {day.dailyTotals.carbs}g</span>
                    <span className="px-2 py-1 bg-white rounded border border-slate-200 shadow-sm">Tot. Kcal: {day.dailyTotals.calories}</span>
                    </div>
                </div>
                
                <div className="space-y-4">
                    <MealCard 
                        title="Colazione" 
                        meal={day.breakfast} 
                        onSwap={(alt) => onSwapMeal(day.day, 'breakfast', alt)}
                        onViewRecipe={() => onViewRecipe(day.breakfast)}
                        onAddToList={() => onAddToShoppingList(day.breakfast.ingredients, day.breakfast.name)}
                    />
                    <MealCard 
                        title="Pranzo" 
                        meal={day.lunch} 
                        onSwap={(alt) => onSwapMeal(day.day, 'lunch', alt)} 
                        onViewRecipe={() => onViewRecipe(day.lunch)}
                        onAddToList={() => onAddToShoppingList(day.lunch.ingredients, day.lunch.name)}
                    />
                    <MealCard 
                        title="Cena" 
                        meal={day.dinner} 
                        onSwap={(alt) => onSwapMeal(day.day, 'dinner', alt)} 
                        onViewRecipe={() => onViewRecipe(day.dinner)}
                        onAddToList={() => onAddToShoppingList(day.dinner.ingredients, day.dinner.name)}
                    />
                    {day.snack && (
                        <MealCard 
                            title="Spuntino" 
                            meal={day.snack} 
                            onSwap={(alt) => onSwapMeal(day.day, 'snack', alt)} 
                            onViewRecipe={() => onViewRecipe(day.snack)}
                            onAddToList={() => onAddToShoppingList(day.snack.ingredients, day.snack.name)}
                        />
                    )}
                </div>
                </div>
            ))}
            </div>
        )}

        {viewMode === 'calendar' && (
            <div className="animate-fade-in">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="p-4 bg-slate-100 border-b border-slate-200 flex justify-between items-center">
                        <h3 className="font-bold text-slate-700">Settimana {currentWeek + 1}</h3>
                        <div className="flex gap-2">
                            <button disabled={currentWeek === 0} onClick={() => setCurrentWeek(c => c - 1)} className="p-2 hover:bg-white rounded-lg disabled:opacity-30"><ArrowLeft size={20}/></button>
                            <button disabled={currentWeek === 3} onClick={() => setCurrentWeek(c => c + 1)} className="p-2 hover:bg-white rounded-lg disabled:opacity-30"><ArrowRight size={20}/></button>
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-7 divide-y md:divide-y-0 md:divide-x divide-slate-200">
                        {[0,1,2,3,4,5,6].map((dayIndex) => {
                            const dayPlan = getDayForCalendar(currentWeek, dayIndex);
                            if (!dayPlan) return null; 
                            
                            return (
                                <div key={dayIndex} className="p-2 min-h-[300px] flex flex-col cursor-pointer hover:bg-slate-50 transition-colors" onClick={() => setViewMode('list')}>
                                    <div className="text-center mb-2">
                                        <span className="text-xs font-bold text-slate-400 uppercase">Giorno {dayIndex + 1}</span>
                                    </div>
                                    <div className="space-y-2 flex-1">
                                        <div className="p-2 rounded bg-emerald-50 border border-emerald-100 text-xs">
                                            <div className="font-bold text-emerald-800">Colazione</div>
                                            <div className="truncate text-emerald-700" title={dayPlan.breakfast.name}>{dayPlan.breakfast.name}</div>
                                        </div>
                                        
                                        <div className="p-2 rounded bg-amber-50 border border-amber-100 text-xs">
                                            <div className="font-bold text-amber-800">Pranzo</div>
                                            <div className="truncate text-amber-700" title={dayPlan.lunch.name}>{dayPlan.lunch.name}</div>
                                        </div>

                                        <div className="p-2 rounded bg-indigo-50 border border-indigo-100 text-xs">
                                            <div className="font-bold text-indigo-800">Cena</div>
                                            <div className="truncate text-indigo-700" title={dayPlan.dinner.name}>{dayPlan.dinner.name}</div>
                                        </div>
                                        
                                        {dayPlan.snack && (
                                            <div className="p-2 rounded bg-pink-50 border border-pink-100 text-xs">
                                                <div className="font-bold text-pink-800">Spuntino</div>
                                                <div className="truncate text-pink-700" title={dayPlan.snack.name}>{dayPlan.snack.name}</div>
                                            </div>
                                        )}

                                        <div className="mt-auto pt-2 text-center text-xs text-slate-400">
                                            {dayPlan.dailyTotals.calories} kcal
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};
