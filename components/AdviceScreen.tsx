
import React, { useState, useRef } from 'react';
import { Flame, Activity, Fish, Leaf, Beef, Heart, Target, Dumbbell, Zap, ArrowRight, CheckCircle2, Info, X, ThumbsUp, AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react';
import { DietType } from '../types';

interface AdviceScreenProps {
  onStart: (diet?: DietType) => void;
}

export const AdviceScreen: React.FC<AdviceScreenProps> = ({ onStart }) => {
  const [selectedInfo, setSelectedInfo] = useState<any | null>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  
  const scrollCarousel = (direction: 'left' | 'right') => {
    if (carouselRef.current) {
      const container = carouselRef.current;
      const scrollAmount = 220;
      const maxScroll = container.scrollWidth - container.clientWidth;
      
      if (direction === 'right') {
        if (container.scrollLeft >= maxScroll - 10) {
          container.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
      } else {
        if (container.scrollLeft <= 10) {
          container.scrollTo({ left: maxScroll, behavior: 'smooth' });
        } else {
          container.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
        }
      }
    }
  };

  const dietDetails = {
      "Keto Strict": {
          summary: "La dieta chetogenica è un regime alimentare che riduce drasticamente i carboidrati e aumenta i grassi, costringendo il corpo a bruciare grassi come carburante principale (chetosi).",
          benefits: ["Perdita di peso rapida", "Controllo della glicemia", "Riduzione dell'appetito", "Energia mentale stabile"],
          idealFor: "Chi vuole perdere peso velocemente, chi ha insulino-resistenza o chi cerca un bio-hack metabolico.",
          foodsIn: ["Carne", "Pesce grasso", "Uova", "Burro/Olio", "Verdure a foglia verde", "Formaggi stagionati"],
          foodsOut: ["Pane", "Pasta", "Riso", "Frutta (eccetto frutti rossi)", "Zucchero", "Patate"]
      },
      "Low Carb Flex": {
          summary: "Una versione meno restrittiva della Keto. Si riducono i carboidrati ma senza eliminarli del tutto, permettendo una maggiore flessibilità sociale e varietà alimentare.",
          benefits: ["Sostenibile a lungo termine", "Meno gonfio addominale", "Gestione del peso costante"],
          idealFor: "Chi vuole dimagrire senza lo stress di contare ogni grammo o chi fa sport moderato.",
          foodsIn: ["Proteine", "Verdure", "Grassi sani", "Frutta a basso indice glicemico", "Legumi occasionali"],
          foodsOut: ["Dolci", "Bibite zuccherate", "Farine bianche raffinate"]
      },
      "High Protein": {
          summary: "Il trend del momento. Si concentra sul massimizzare l'introito proteico (30-40% delle calorie) per favorire la sazietà e la sintesi muscolare.",
          benefits: ["Massima sazietà", "Costruzione muscolare", "Aumento del metabolismo basale"],
          idealFor: "Appassionati di fitness, chi va in palestra o chi ha sempre fame durante le diete.",
          foodsIn: ["Pollo", "Tacchino", "Manzo magro", "Albume", "Yogurt Greco", "Whey Protein"],
          foodsOut: ["Grassi eccessivi", "Zuccheri vuoti"]
      },
      "Mediterranea": {
          summary: "Ispirata alle abitudini alimentari dei paesi del Mediterraneo. Non è una dieta di esclusione ma di bilanciamento, votata dalla scienza come la più sana al mondo.",
          benefits: ["Salute cardiovascolare", "Longevità", "Prevenzione malattie croniche"],
          idealFor: "Chi cerca uno stile di vita sano per sempre, non una dieta lampo.",
          foodsIn: ["Olio extravergine di oliva", "Pesce azzurro", "Verdure", "Cereali integrali", "Vino rosso (poco)"],
          foodsOut: ["Cibi ultra-processati", "Carni lavorate", "Grassi idrogenati"]
      },
      "Plant-Based": {
          summary: "Regime focalizzato sugli alimenti vegetali. Può essere Vegan (esclusione totale) o Flexitarian (prevalenza vegetale). Ricca di fibre e antiossidanti.",
          benefits: ["Digestione leggera", "Ridotto impatto ambientale", "Basso colesterolo"],
          idealFor: "Chi ama le verdure, per scelte etiche o per disintossicarsi da proteine animali.",
          foodsIn: ["Legumi (tutti)", "Tofu/Tempeh", "Cereali", "Frutta secca", "Semi", "Frutta e Verdura"],
          foodsOut: ["Carne", "Insaccati", "Latticini (nella versione strict)"]
      },
      "Carnivore": {
          summary: "Una dieta ad eliminazione estrema che prevede solo alimenti di origine animale. Si basa sulla teoria che le piante contengano antinutrienti irritanti.",
          benefits: ["Reset digestivo totale", "Eliminazione fibre irritanti", "Semplicità"],
          idealFor: "Chi soffre di malattie autoimmuni gravi o problemi digestivi irrisolti (con supervisione medica).",
          foodsIn: ["Manzo", "Agnello", "Uova", "Burro", "Sale", "Acqua"],
          foodsOut: ["TUTTI i vegetali", "Frutta", "Semi", "Oli vegetali"]
      },
      "DASH": {
          summary: "'Dietary Approaches to Stop Hypertension'. Progettata specificamente per abbassare la pressione sanguigna riducendo il sodio e aumentando potassio e magnesio.",
          benefits: ["Riduzione pressione arteriosa", "Salute renale"],
          idealFor: "Chi soffre di ipertensione o vuole prevenire problemi cardiaci.",
          foodsIn: ["Frutta e Verdura (tanta)", "Latticini magri", "Cereali integrali"],
          foodsOut: ["Sale aggiunto", "Cibi in scatola salati", "Salumi", "Liquirizia"]
      },
      "Paleo": {
          summary: "Mangiare come i nostri antenati cacciatori-raccoglitori prima dell'agricoltura. Cibi interi, non processati.",
          benefits: ["Riduzione infiammazione", "Eliminazione cibi moderni raffinati"],
          idealFor: "Chi cerca un approccio 'naturale' e vuole eliminare glutine e latticini senza contare calorie.",
          foodsIn: ["Carne grass fed", "Pesce pescato", "Frutta", "Verdura", "Tuberi"],
          foodsOut: ["Cereali", "Legumi", "Latticini", "Zuccheri raffinati", "Oli di semi"]
      }
  };

  const dietCards = [
    {
      title: "Keto Strict",
      dietType: DietType.KETO,
      // 3D Fire/Energy/Avocado representation
      image: "https://cdn-icons-png.flaticon.com/512/3173/3173428.png",
      color: "bg-rose-50 border-rose-200 hover:ring-rose-400",
      desc: "Metabolismo dei grassi al massimo. Carboidrati <30g.",
      target: "Dimagrimento Rapido",
      detailKey: "Keto Strict"
    },
    {
      title: "Low Carb Flex",
      dietType: DietType.LOW_CARB,
      // 3D Balance/Food
      image: "https://cdn-icons-png.flaticon.com/512/2917/2917995.png",
      color: "bg-blue-50 border-blue-200 hover:ring-blue-400",
      desc: "Meno carboidrati, ma senza estremi. Più verdure.",
      target: "Sostenibilità",
      detailKey: "Low Carb Flex"
    },
    {
      title: "High Protein",
      dietType: DietType.HIGH_PROTEIN,
      // 3D Muscle/Arm
      image: "https://cdn-icons-png.flaticon.com/512/2548/2548535.png",
      color: "bg-violet-50 border-violet-200 hover:ring-violet-400",
      desc: "Focus assoluto sulle proteine per sazietà e muscoli.",
      target: "Fitness & Sazietà",
      detailKey: "High Protein"
    },
    {
      title: "Mediterranea",
      dietType: DietType.MEDITERRANEAN,
      // 3D Fish/Olive Oil
      image: "https://cdn-icons-png.flaticon.com/512/2312/2312431.png",
      color: "bg-teal-50 border-teal-200 hover:ring-teal-400",
      desc: "Il gold standard. Olio EVO, pesce, cereali integrali.",
      target: "Salute & Longevità",
      detailKey: "Mediterranea"
    },
    {
      title: "Plant-Based",
      dietType: DietType.PLANT_BASED,
      // 3D Salad/Leaf
      image: "https://cdn-icons-png.flaticon.com/512/2917/2917633.png",
      color: "bg-emerald-50 border-emerald-200 hover:ring-emerald-400",
      desc: "Potere alle piante. Vegana o Flexitariana ricca di fibre.",
      target: "Etica & Detox",
      detailKey: "Plant-Based"
    },
    {
      title: "Carnivore",
      dietType: DietType.CARNIVORE,
      // 3D Steak/Meat
      image: "https://cdn-icons-png.flaticon.com/512/3075/3075977.png",
      color: "bg-red-50 border-red-200 hover:ring-red-400",
      desc: "Dieta ad eliminazione. Solo prodotti animali.",
      target: "Eliminazione Totale",
      detailKey: "Carnivore"
    },
    {
      title: "DASH",
      dietType: DietType.DASH,
      // 3D Heart
      image: "https://cdn-icons-png.flaticon.com/512/865/865969.png",
      color: "bg-sky-50 border-sky-200 hover:ring-sky-400",
      desc: "Basso sodio, ricca di potassio e magnesio.",
      target: "Cuore & Pressione",
      detailKey: "DASH"
    },
    {
      title: "Paleo",
      dietType: DietType.PALEO,
      // 3D Bone/Meat
      image: "https://cdn-icons-png.flaticon.com/512/1699/1699984.png",
      color: "bg-amber-50 border-amber-200 hover:ring-amber-400",
      desc: "Mangia come un antenato. Niente cibi processati.",
      target: "Cibo Naturale",
      detailKey: "Paleo"
    }
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6 animate-fade-in-up pb-6 px-2 sm:px-4">
      
      {/* Hero Section */}
      <div className="text-center py-4 sm:py-6 bg-white rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
        <div className="relative z-10 px-3 sm:px-4">
            <h1 className="text-2xl sm:text-4xl font-black text-slate-900 mb-2 sm:mb-3 tracking-tight">
              Il Tuo Coach <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">NutriGenius AI</span>
            </h1>
            <p className="text-sm sm:text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed">
              Dimentica le diete generiche. L'Intelligenza Artificiale crea il piano perfetto per te basandosi sulle <strong>ultime ricerche scientifiche</strong>. 
              Clicca su una dieta per iniziare subito.
            </p>
            
            <div className="mt-4 sm:mt-6 flex justify-center">
                <button 
                    onClick={() => onStart()}
                    className="group relative px-5 sm:px-8 py-3 sm:py-4 bg-slate-900 text-white font-bold text-base sm:text-lg rounded-full shadow-xl hover:shadow-2xl hover:bg-slate-800 transition-all flex items-center gap-2 sm:gap-3"
                >
                    <Zap className="text-yellow-400 fill-current group-hover:scale-110 transition-transform" />
                    Inizia il Test Completo
                    <ArrowRight className="group-hover:translate-x-1 transition-transform" />
                </button>
            </div>
        </div>
        
        {/* Decorative Circles */}
        <div className="absolute -top-24 -left-24 w-64 h-64 bg-indigo-50 rounded-full blur-3xl opacity-60 pointer-events-none"></div>
        <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-pink-50 rounded-full blur-3xl opacity-60 pointer-events-none"></div>
      </div>

      {/* Carousel delle Diete */}
      <div className="relative">
          <div className="flex items-center justify-between mb-3 sm:mb-4 px-1">
              <div className="flex items-center gap-2">
                  <CheckCircle2 className="text-indigo-600" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-slate-800">Scegli la tua strategia</h2>
              </div>
              <div className="hidden sm:flex gap-2">
                  <button 
                      onClick={() => scrollCarousel('left')}
                      className="p-2 bg-white border border-slate-200 rounded-full hover:bg-indigo-50 hover:border-indigo-300 transition-all shadow-sm"
                  >
                      <ChevronLeft size={20} className="text-slate-600" />
                  </button>
                  <button 
                      onClick={() => scrollCarousel('right')}
                      className="p-2 bg-white border border-slate-200 rounded-full hover:bg-indigo-50 hover:border-indigo-300 transition-all shadow-sm"
                  >
                      <ChevronRight size={20} className="text-slate-600" />
                  </button>
              </div>
          </div>
          
          <div 
              ref={carouselRef}
              className="flex gap-3 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {dietCards.map((card, idx) => (
                <div 
                    key={idx} 
                    onClick={() => onStart(card.dietType)}
                    className={`relative p-4 rounded-xl border transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg cursor-pointer group bg-white flex flex-col snap-start shrink-0 w-[160px] sm:w-[200px] ${card.color} hover:ring-2`}
                >
                    <button 
                        onClick={(e) => { e.stopPropagation(); setSelectedInfo({ key: card.detailKey, ...dietDetails[card.detailKey as keyof typeof dietDetails], image: card.image, color: card.color }); }}
                        className="absolute top-2 right-2 p-1 text-slate-300 hover:text-indigo-600 hover:bg-white rounded-full transition-colors z-20"
                        title="Maggiori informazioni"
                    >
                        <Info size={14} />
                    </button>

                    <div className="w-12 h-12 sm:w-14 sm:h-14 mb-2 mx-auto drop-shadow-md transition-transform group-hover:scale-110 duration-300">
                        <img src={card.image} alt={card.title} className="w-full h-full object-contain" />
                    </div>

                    <div className="text-center flex-1 flex flex-col">
                        <h3 className="font-bold text-sm sm:text-base text-slate-900 mb-1">{card.title}</h3>
                        <p className="text-slate-500 text-xs mb-2 leading-snug flex-1 line-clamp-2">
                            {card.desc}
                        </p>
                        
                        <div className="pt-2 border-t border-slate-100/50">
                            <span className="text-[10px] font-bold text-indigo-700 bg-white/80 px-2 py-0.5 rounded-md shadow-sm inline-block">
                                {card.target}
                            </span>
                        </div>
                    </div>
                </div>
            ))}
          </div>
          
          <p className="text-center text-xs text-slate-400 sm:hidden mt-1">← Scorri per vedere tutte le diete →</p>
      </div>

      {/* Footer Info */}
      <div className="bg-slate-100 rounded-xl p-3 sm:p-4 text-center text-slate-500 text-xs sm:text-sm">
          <p>
            Non sei sicuro? Clicca sulla <strong>(i)</strong> per approfondire ogni dieta. Nel prossimo passaggio potrai inserire le tue preferenze e 
            l'<strong>Intelligenza Artificiale</strong> adatterà il piano alle tue esigenze caloriche.
          </p>
      </div>

      {/* --- INFO MODAL --- */}
      {selectedInfo && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
              <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                  
                  {/* Modal Header */}
                  <div className={`p-6 border-b border-slate-100 flex justify-between items-start ${selectedInfo.color.split(' ')[0]}`}>
                      <div className="flex items-center gap-4">
                          <div className="w-14 h-14 bg-white rounded-2xl shadow-sm p-2 flex items-center justify-center">
                              <img src={selectedInfo.image} alt={selectedInfo.key} className="w-full h-full object-contain" />
                          </div>
                          <div>
                              <h3 className="text-xl font-black text-slate-800">{selectedInfo.key}</h3>
                              <p className="text-xs font-bold text-slate-600 uppercase tracking-wide opacity-80">Scheda Informativa</p>
                          </div>
                      </div>
                      <button onClick={() => setSelectedInfo(null)} className="p-2 bg-white/50 hover:bg-white rounded-full transition-colors text-slate-700">
                          <X size={20} />
                      </button>
                  </div>

                  {/* Modal Content */}
                  <div className="p-6 overflow-y-auto space-y-6">
                      
                      <div className="text-slate-600 leading-relaxed font-medium">
                          {selectedInfo.summary}
                      </div>

                      {/* Benefits */}
                      <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
                          <h4 className="flex items-center gap-2 text-emerald-800 font-bold mb-3 text-sm uppercase tracking-wide">
                              <ThumbsUp size={16} /> Benefici Principali
                          </h4>
                          <ul className="space-y-2">
                              {selectedInfo.benefits.map((b: string, i: number) => (
                                  <li key={i} className="flex items-start gap-2 text-sm text-emerald-900">
                                      <span className="mt-1.5 w-1.5 h-1.5 bg-emerald-500 rounded-full shrink-0"></span>
                                      {b}
                                  </li>
                              ))}
                          </ul>
                      </div>

                      {/* Target */}
                      <div>
                          <h4 className="flex items-center gap-2 text-slate-800 font-bold mb-2 text-sm uppercase tracking-wide">
                              <Target size={16} /> Per chi è consigliata?
                          </h4>
                          <p className="text-sm text-slate-600 italic border-l-4 border-indigo-200 pl-3">
                              "{selectedInfo.idealFor}"
                          </p>
                      </div>

                      {/* Foods Grid */}
                      <div className="grid grid-cols-2 gap-4">
                          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                              <h4 className="flex items-center gap-2 text-indigo-700 font-bold mb-2 text-xs uppercase">
                                  <CheckCircle2 size={14} /> Cosa Mangiare
                              </h4>
                              <ul className="text-xs text-slate-600 space-y-1">
                                  {selectedInfo.foodsIn.map((f: string, i: number) => (
                                      <li key={i}>• {f}</li>
                                  ))}
                              </ul>
                          </div>
                          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                              <h4 className="flex items-center gap-2 text-rose-700 font-bold mb-2 text-xs uppercase">
                                  <AlertTriangle size={14} /> Cosa Evitare
                              </h4>
                              <ul className="text-xs text-slate-600 space-y-1">
                                  {selectedInfo.foodsOut.map((f: string, i: number) => (
                                      <li key={i}>• {f}</li>
                                  ))}
                              </ul>
                          </div>
                      </div>

                  </div>

                  {/* Modal Footer */}
                  <div className="p-4 border-t border-slate-100 bg-slate-50 text-center">
                      <button 
                        onClick={() => { onStart(selectedInfo.key as DietType); setSelectedInfo(null); }}
                        className="w-full py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-all shadow-lg flex items-center justify-center gap-2"
                      >
                          Scegli {selectedInfo.key} e Continua <ArrowRight size={18}/>
                      </button>
                  </div>
              </div>
          </div>
      )}

    </div>
  );
};
