
import React, { useState, useEffect, useRef } from 'react';
import { ShoppingItem } from '../types';
import { Trash2, CheckSquare, Square, ShoppingCart, ArrowLeft, FileDown, Loader2, Eye, Printer, Share2 } from 'lucide-react';

declare var html2pdf: any;

interface ShoppingListViewProps {
  items: ShoppingItem[];
  onToggleItem: (id: string) => void;
  onClearList: () => void;
  onBack: () => void;
}

export const ShoppingListView: React.FC<ShoppingListViewProps> = ({ items, onToggleItem, onClearList, onBack }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [showPdfPreview, setShowPdfPreview] = useState(false);
  const [previewScale, setPreviewScale] = useState(1);
  const sheetRef = useRef<HTMLDivElement>(null);

  const checkedCount = items.filter(i => i.checked).length;
  const progress = items.length > 0 ? (checkedCount / items.length) * 100 : 0;

  // Calcola lo scale factor per adattare l'A4 allo schermo mobile
  useEffect(() => {
    if (!showPdfPreview) return;

    const handleResize = () => {
        const SHEET_WIDTH = 680; // Larghezza fissa del foglio
        const MARGIN = 40; // Margine di sicurezza dello schermo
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

  // Configurazione PDF ottimizzata
  const getPdfOptions = () => ({
    margin: [15, 15, 15, 15], 
    filename: 'NutriGeniusAI_ListaSpesa.pdf',
    image: { type: 'jpeg', quality: 0.95 },
    html2canvas: { 
      scale: 1.5,
      useCORS: true, 
      letterRendering: true,
      scrollY: 0,
    },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
  });

  const generatePdfBlob = async () => {
    const originalElement = sheetRef.current;
    if (!originalElement) return null;

    // CLONING STRATEGY ROBUSTA
    const clone = originalElement.cloneNode(true) as HTMLElement;
    
    // Resetta trasformazioni
    clone.style.transform = 'none';
    clone.style.margin = '0';
    clone.style.maxWidth = 'none';
    clone.style.width = '680px';
    
    // Posiziona off-screen nel body (cruciale per html2pdf)
    const container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.left = '-10000px';
    container.style.top = '0';
    container.style.width = '680px';
    container.style.zIndex = '-100';
    container.appendChild(clone);
    document.body.appendChild(container);

    try {
        const pdf = await html2pdf()
            .set(getPdfOptions())
            .from(clone)
            .output('blob');
        return pdf;
    } catch (err) {
        console.error("Errore generazione Blob Spesa:", err);
        return null;
    } finally {
        if(document.body.contains(container)) {
            document.body.removeChild(container);
        }
    }
  };

  const handleDownloadPDF = async () => {
    setIsGenerating(true);
    try {
        const pdfBlob = await generatePdfBlob();
        if (pdfBlob) {
            const url = URL.createObjectURL(pdfBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = "ListaSpesa_NutriGeniusAI.pdf";
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } else {
            throw new Error("Blob fallito");
        }
    } catch (err) {
        console.error("PDF generation failed", err);
        alert("Errore durante la creazione del PDF.");
    } finally {
        setIsGenerating(false);
    }
  };

  const handleSharePDF = async () => {
    setIsSharing(true);
    try {
        const pdfBlob = await generatePdfBlob();
        if (!pdfBlob) throw new Error("Blob creation failed");

        // Creazione File robusta
        const file = new File([pdfBlob], "ListaSpesa_NutriGeniusAI.pdf", { 
            type: "application/pdf",
            lastModified: new Date().getTime() 
        });

        const shareData = {
            files: [file],
            title: 'La mia Lista della Spesa',
            text: 'Ecco la lista della spesa generata con NutriGenius AI!'
        };

        // Logica di condivisione con fallback
        if (navigator.canShare && navigator.canShare(shareData)) {
            try {
                await navigator.share(shareData);
            } catch (shareError) {
                if ((shareError as Error).name !== 'AbortError') {
                    console.warn("Share failed, falling back to download", shareError);
                    // Se fallisce (ma non perché l'utente ha annullato), scarica
                    const url = URL.createObjectURL(pdfBlob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = "ListaSpesa_NutriGeniusAI.pdf";
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    alert("Condivisione non riuscita. Il file è stato scaricato.");
                }
            }
        } else {
            // Fallback per Desktop o browser non supportati
            const url = URL.createObjectURL(pdfBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = "ListaSpesa_NutriGeniusAI.pdf";
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            alert("Il tuo dispositivo non supporta la condivisione diretta. Il file è stato scaricato.");
        }
    } catch (err) {
        console.error("Errore grave condivisione:", err);
        alert("Impossibile condividere il file.");
    } finally {
        setIsSharing(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in relative">
       
       <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-6 transition-colors font-medium">
          <ArrowLeft size={20} /> Torna indietro
       </button>

      <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden relative z-10">
        <div className="p-6 bg-indigo-600 text-white flex justify-between items-center">
            <div className="flex items-center gap-3">
                <ShoppingCart size={24} />
                <h2 className="text-2xl font-bold">Lista della Spesa</h2>
            </div>
            
            <div className="flex gap-2">
                <button 
                    onClick={() => setShowPdfPreview(true)}
                    disabled={items.length === 0}
                    className="p-2 bg-indigo-500 hover:bg-indigo-400 rounded-lg transition-colors text-white disabled:opacity-50 flex items-center gap-2"
                    title="Anteprima e Stampa"
                >
                    <Eye size={18} /> <span className="hidden sm:inline text-sm font-semibold">Anteprima PDF</span>
                </button>
                {items.length > 0 && (
                    <button 
                        onClick={onClearList}
                        className="p-2 bg-indigo-700 hover:bg-indigo-800 rounded-lg transition-colors text-white/90"
                        title="Svuota lista"
                    >
                        <Trash2 size={18} />
                    </button>
                )}
            </div>
        </div>

        {items.length === 0 ? (
             <div className="p-12 text-center text-slate-400">
                <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <ShoppingCart size={32} className="text-slate-300" />
                </div>
                <p>La tua lista è vuota.</p>
                <p className="text-sm mt-2">Aggiungi ingredienti dalle ricette del tuo piano.</p>
             </div>
        ) : (
            <div>
                 <div className="bg-slate-100 h-2 w-full">
                    <div 
                        className="bg-emerald-500 h-full transition-all duration-300"
                        style={{ width: `${progress}%` }}
                    ></div>
                 </div>
                 
                 <div className="divide-y divide-slate-100 max-h-[60vh] overflow-y-auto">
                    {items.map((item) => (
                        <div 
                            key={item.id} 
                            onClick={() => onToggleItem(item.id)}
                            className={`p-4 flex items-start gap-4 cursor-pointer hover:bg-slate-50 transition-colors ${item.checked ? 'bg-slate-50/50' : ''}`}
                        >
                            <div className={`mt-1 ${item.checked ? 'text-emerald-500' : 'text-slate-300'}`}>
                                {item.checked ? <CheckSquare size={22} /> : <Square size={22} />}
                            </div>
                            <div className="flex-1">
                                <p className={`font-medium text-lg ${item.checked ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                                    {item.name}
                                </p>
                                {item.fromMeal && (
                                    <p className="text-xs text-slate-400 mt-1">Per: {item.fromMeal}</p>
                                )}
                            </div>
                        </div>
                    ))}
                 </div>
                 
                 <div className="p-4 bg-slate-50 text-center text-xs text-slate-400 border-t border-slate-100">
                    {items.length - checkedCount} articoli rimanenti
                 </div>
            </div>
        )}
      </div>

      {/* --- MODALE ANTEPRIMA PDF (A4 Portrait Responsive) --- */}
      {showPdfPreview && (
        <div className="fixed inset-0 z-[100] bg-slate-900/95 backdrop-blur-sm flex flex-col h-screen overflow-hidden animate-fade-in">
           
           {/* Toolbar Anteprima */}
           <div className="bg-white px-4 md:px-6 py-4 flex flex-wrap gap-2 justify-between items-center shadow-md z-10 shrink-0">
               <div className="flex items-center gap-3 text-slate-800">
                   <Printer className="text-indigo-600" size={24} />
                   <div className="hidden sm:block">
                       <h3 className="font-bold text-lg leading-tight">Anteprima Lista</h3>
                       <p className="text-xs text-slate-500">A4 Verticale</p>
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
                      disabled={isSharing || isGenerating}
                      className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-700 shadow transition-colors disabled:opacity-70 text-sm"
                   >
                       {isSharing ? <Loader2 size={18} className="animate-spin"/> : <Share2 size={18} />}
                       <span className="hidden sm:inline">Condividi</span>
                   </button>

                   <button 
                      onClick={handleDownloadPDF}
                      disabled={isGenerating || isSharing}
                      className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 shadow transition-colors disabled:opacity-70 text-sm"
                   >
                       {isGenerating ? <Loader2 size={18} className="animate-spin"/> : <FileDown size={18} />}
                       <span className="hidden sm:inline">Scarica</span>
                   </button>
               </div>
           </div>

           {/* Area di Scorrimento Foglio */}
           <div className="flex-1 overflow-auto bg-slate-800 p-4 md:p-8 flex justify-center items-start cursor-default" onClick={(e) => e.target === e.currentTarget && setShowPdfPreview(false)}>
               
               {/* 
                   WRAPPER RESPONSIVE 
                   Applica lo scale CSS per adattare il foglio allo schermo mobile.
                   transformOrigin top-center mantiene il foglio centrato.
               */}
               <div style={{ 
                    transform: `scale(${previewScale})`, 
                    transformOrigin: 'top center',
                    // Aggiunge spazio sotto quando scaled down per permettere lo scroll completo
                    marginBottom: previewScale < 1 ? `-${(1 - previewScale) * 100}%` : '0' 
               }}>
                    <div 
                        id="shopping-list-preview-sheet"
                        ref={sheetRef}
                        className="bg-white shadow-2xl relative shrink-0"
                        style={{ 
                            width: '680px', // Larghezza FISSA ottimizzata per margini PDF
                            minHeight: '900px', 
                            height: 'auto',
                            padding: '30px 40px',
                            boxSizing: 'border-box',
                            fontFamily: 'Inter, sans-serif',
                            margin: '0 auto'
                        }}
                    >
                        {/* Header Documento */}
                        <div style={{ borderBottom: '3px solid #4f46e5', paddingBottom: '20px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                <div style={{ backgroundColor: '#e0e7ff', color: '#4338ca', padding: '10px', borderRadius: '12px' }}>
                                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
                                </div>
                                <div>
                                    <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1e293b', margin: 0, lineHeight: 1 }}>Lista della Spesa</h1>
                                    <p style={{ color: '#64748b', fontSize: '13px', marginTop: '4px', fontWeight: 500 }}>NutriGenius AI Planner</p>
                                </div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 'bold' }}>Data</div>
                                <div style={{ fontSize: '16px', fontWeight: '700', color: '#334155' }}>{new Date().toLocaleDateString('it-IT')}</div>
                            </div>
                        </div>

                        {/* Summary Box */}
                        <div style={{ backgroundColor: '#f8fafc', padding: '12px 15px', borderRadius: '10px', border: '1px solid #e2e8f0', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ fontSize: '14px', color: '#475569', fontWeight: 500 }}>
                                Totale Articoli: <strong style={{color: '#4f46e5', fontSize: '16px'}}>{items.length}</strong>
                            </div>
                            <div style={{ fontSize: '11px', color: '#64748b', fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                <span>🌱</span> Borse riutilizzabili!
                            </div>
                        </div>

                        {/* Items List */}
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            {items.map((item, index) => (
                                <div 
                                    key={item.id} 
                                    style={{ 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        gap: '15px', 
                                        padding: '12px 10px', 
                                        borderBottom: '1px solid #f1f5f9',
                                        backgroundColor: index % 2 === 0 ? '#ffffff' : '#fafafa', 
                                        pageBreakInside: 'avoid',
                                        breakInside: 'avoid'
                                    }}
                                >
                                    <div style={{ width: '18px', height: '18px', border: '2px solid #cbd5e1', borderRadius: '4px', flexShrink: 0, backgroundColor: 'white' }}></div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontSize: '15px', fontWeight: '600', color: '#334155' }}>{item.name}</div>
                                        {item.fromMeal && (
                                            <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>
                                                <span style={{fontWeight: 600, color: '#cbd5e1'}}>PER:</span> {item.fromMeal}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Footer */}
                        <div style={{ marginTop: '30px', paddingTop: '15px', borderTop: '2px solid #f1f5f9', textAlign: 'center', color: '#cbd5e1', fontSize: '10px', display: 'flex', justifyContent: 'space-between' }}>
                            <span>Generato da <strong>NutriGenius AI</strong></span>
                            <span>Pagina automatica</span>
                        </div>
                    </div>
               </div>
           </div>
        </div>
      )}

    </div>
  );
};
