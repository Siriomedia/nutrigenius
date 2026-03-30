
import React, { useState, useEffect, useRef } from 'react';
import { Upload, Book, X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, AlertCircle, Library, BookOpen } from 'lucide-react';
// @ts-ignore
import ePub from 'epubjs';
import { PRELOADED_BOOKS } from '../constants';
import { PreloadedBook } from '../types';

interface EbookReaderViewProps {
  onBack: () => void;
}

export const EbookReaderView: React.FC<EbookReaderViewProps> = ({ onBack }) => {
  // Mode: 'home' (library grid), 'read-file' (uploaded pdf/epub), 'read-text' (preloaded text book)
  const [mode, setMode] = useState<'home' | 'read-file' | 'read-text'>('home');

  // File Upload State
  const [file, setFile] = useState<File | null>(null);
  const [fileType, setFileType] = useState<'pdf' | 'epub' | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Text Reader State (Preloaded Books)
  const [currentBook, setCurrentBook] = useState<PreloadedBook | null>(null);
  const [pages, setPages] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [isFlipping, setIsFlipping] = useState(false);
  
  // EPUB State
  const [rendition, setRendition] = useState<any>(null);
  const [fontSize, setFontSize] = useState(100);
  const viewerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      if (rendition) rendition.destroy();
    };
  }, [objectUrl, rendition]);

  // Logic to paginate raw text
  useEffect(() => {
    if (currentBook && mode === 'read-text') {
        const CHARS_PER_PAGE = 1500; // Approximate characters per page
        const rawContent = currentBook.content;
        
        // Split by paragraphs to avoid cutting words/sentences awkwardly
        const paragraphs = rawContent.split('\n');
        const newPages: string[] = [];
        let currentPageContent = '';

        paragraphs.forEach((paragraph) => {
            if ((currentPageContent.length + paragraph.length) > CHARS_PER_PAGE) {
                if (currentPageContent.trim().length > 0) {
                    newPages.push(currentPageContent);
                }
                currentPageContent = paragraph + '\n';
            } else {
                currentPageContent += paragraph + '\n';
            }
        });
        if (currentPageContent.trim().length > 0) {
            newPages.push(currentPageContent);
        }

        setPages(newPages);
        setCurrentPage(0);
    }
  }, [currentBook, mode]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setError(null);
    const lowerName = selectedFile.name.toLowerCase();

    if (lowerName.endsWith('.pdf')) {
        setFileType('pdf');
        setFile(selectedFile);
        const url = URL.createObjectURL(selectedFile);
        setObjectUrl(url);
        setMode('read-file');
    } else if (lowerName.endsWith('.epub')) {
        setFileType('epub');
        setFile(selectedFile);
        setMode('read-file');
        // Wait for render to mount div
        setTimeout(() => loadEpub(selectedFile), 100);
    } else {
        setError('Formato non supportato. Carica solo file .pdf o .epub');
    }
  };

  const loadEpub = (epubFile: File) => {
      if (!viewerRef.current) return;
      
      const reader = new FileReader();
      reader.onload = (e) => {
          const buffer = e.target?.result;
          if (buffer) {
              try {
                  const book = ePub(buffer);
                  const rend = book.renderTo(viewerRef.current, { 
                      width: "100%", 
                      height: "100%", 
                      flow: "scrolled-doc" 
                  });
                  rend.display();
                  setRendition(rend);
              } catch (err) {
                  console.error("EPUB Error:", err);
                  setError("Errore durante l'apertura dell'EPUB. Prova un altro file.");
              }
          }
      };
      reader.readAsArrayBuffer(epubFile);
  };

  const handleEpubPrev = () => rendition?.prev();
  const handleEpubNext = () => rendition?.next();
  
  const changeFontSize = (delta: number) => {
      const newSize = Math.max(50, Math.min(200, fontSize + delta));
      setFontSize(newSize);
      rendition?.themes.fontSize(`${newSize}%`);
  };

  const closeReader = () => {
      setMode('home');
      setFile(null);
      setFileType(null);
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      setObjectUrl(null);
      if (rendition) rendition.destroy();
      setRendition(null);
      setCurrentBook(null);
      setPages([]);
      setCurrentPage(0);
      setError(null);
  };

  const openPreloadedBook = (book: PreloadedBook) => {
      setCurrentBook(book);
      setMode('read-text');
  };

  const goToNextPage = () => {
      if (currentPage < pages.length - 1) {
          setIsFlipping(true);
          setTimeout(() => {
              setCurrentPage(c => c + 1);
              setIsFlipping(false);
              // Scroll to top of reader container
              const readerContainer = document.getElementById('text-reader-content');
              if (readerContainer) readerContainer.scrollTop = 0;
          }, 200);
      }
  };

  const goToPrevPage = () => {
      if (currentPage > 0) {
          setIsFlipping(true);
          setTimeout(() => {
            setCurrentPage(c => c - 1);
            setIsFlipping(false);
            const readerContainer = document.getElementById('text-reader-content');
            if (readerContainer) readerContainer.scrollTop = 0;
          }, 200);
      }
  };

  // --- RENDERERS ---

  const renderLibrary = () => (
      <div className="space-y-10 animate-fade-in">
          
          {/* Upload Section */}
          <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-100 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm">
              <div>
                  <h3 className="text-lg font-bold text-indigo-900 mb-1">Importa Ebook</h3>
                  <p className="text-indigo-700 text-sm">Carica file .PDF o .EPUB dal tuo dispositivo.</p>
              </div>
              <label className="cursor-pointer shrink-0">
                    <input 
                        type="file" 
                        accept=".pdf,.epub" 
                        onChange={handleFileUpload}
                        className="hidden" 
                    />
                    <div className="px-6 py-3 bg-white text-indigo-600 font-bold rounded-xl shadow-sm border border-indigo-200 hover:bg-indigo-50 transition-all flex items-center gap-2 cursor-pointer">
                        <Upload size={18} /> Carica File
                    </div>
              </label>
          </div>

          {/* Preloaded Books Grid */}
          <div>
              <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <Library className="text-emerald-600" /> Libreria KetoGenius
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-8">
                  {PRELOADED_BOOKS.map((book) => (
                      <div 
                        key={book.id}
                        onClick={() => openPreloadedBook(book)}
                        className="group cursor-pointer flex flex-col items-center"
                      >
                          {/* Book Cover Simulation */}
                          <div className={`w-full aspect-[2/3] ${book.coverColor} rounded-r-xl rounded-l-sm shadow-md group-hover:shadow-2xl group-hover:-translate-y-2 transition-all duration-300 relative overflow-hidden mb-4 border-l-4 border-black/20`}>
                              {/* Spine effect */}
                              <div className="absolute left-0 top-0 bottom-0 w-2 bg-gradient-to-r from-black/20 to-transparent z-20"></div>
                              
                              <div className="absolute inset-0 flex flex-col justify-between p-4 z-10">
                                  <div className="text-white/80 text-xs font-bold uppercase tracking-widest">{book.author}</div>
                                  <h4 className="text-white font-black text-xl leading-tight shadow-sm drop-shadow-md">{book.title}</h4>
                                  <div className="flex justify-end">
                                     <BookOpen className="text-white/60" size={24} />
                                  </div>
                              </div>
                              
                              {/* Decor */}
                              <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
                          </div>
                          
                          <div className="text-center px-2">
                              <h5 className="text-slate-800 font-bold text-sm leading-tight mb-1 group-hover:text-indigo-600 transition-colors">{book.title}</h5>
                              <p className="text-xs text-slate-500">{book.author}</p>
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      </div>
  );

  const renderTextReader = () => {
      if (!currentBook || pages.length === 0) return null;
      
      const progressPercent = ((currentPage + 1) / pages.length) * 100;

      return (
        <div className="flex flex-col h-[calc(100vh-140px)] animate-fade-in relative bg-slate-200 rounded-2xl shadow-inner p-2 sm:p-4">
            
            {/* Reader Card */}
            <div className="flex-1 bg-[#fffdf8] rounded-xl shadow-2xl overflow-hidden flex flex-col border border-slate-300 relative max-w-3xl mx-auto w-full">
                {/* Header */}
                <div className="h-14 border-b border-stone-200 flex items-center justify-between px-4 bg-[#fcfaf2] shrink-0">
                    <h3 className="font-serif font-bold text-stone-800 truncate pr-4 text-sm sm:text-base">{currentBook.title}</h3>
                    <button onClick={closeReader} className="p-2 hover:bg-stone-200 rounded-full text-stone-500 transition-colors" title="Chiudi">
                        <X size={20} />
                    </button>
                </div>

                {/* Content Page */}
                <div 
                    id="text-reader-content"
                    className={`flex-1 overflow-y-auto p-8 sm:p-12 font-serif text-stone-800 leading-relaxed text-lg whitespace-pre-wrap transition-opacity duration-200 ${isFlipping ? 'opacity-0' : 'opacity-100'}`}
                >
                    {pages[currentPage]}
                </div>

                {/* Footer / Controls */}
                <div className="h-16 border-t border-stone-200 bg-[#fcfaf2] flex items-center justify-between px-4 sm:px-8 shrink-0 relative">
                     {/* Progress Bar */}
                     <div className="absolute top-0 left-0 w-full h-1 bg-stone-200">
                        <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: `${progressPercent}%` }}></div>
                     </div>

                     <button 
                        onClick={goToPrevPage} 
                        disabled={currentPage === 0}
                        className="flex items-center gap-1 text-stone-600 font-medium disabled:opacity-30 hover:bg-stone-200 px-3 py-1 rounded-lg transition-colors"
                     >
                        <ChevronLeft size={20} /> <span className="hidden sm:inline">Prec.</span>
                     </button>

                     <span className="text-xs text-stone-400 font-mono">
                        Pagina {currentPage + 1} di {pages.length}
                     </span>

                     <button 
                        onClick={goToNextPage} 
                        disabled={currentPage === pages.length - 1}
                        className="flex items-center gap-1 text-stone-600 font-medium disabled:opacity-30 hover:bg-stone-200 px-3 py-1 rounded-lg transition-colors"
                     >
                        <span className="hidden sm:inline">Succ.</span> <ChevronRight size={20} />
                     </button>
                </div>
            </div>
        </div>
      );
  };

  const renderFileReader = () => (
     <>
        {/* PDF Viewer */}
        {file && fileType === 'pdf' && objectUrl && (
            <div className="bg-slate-800 rounded-2xl overflow-hidden shadow-2xl relative h-[75vh]">
                <iframe 
                    src={objectUrl} 
                    className="w-full h-full border-none"
                    title="PDF Reader"
                />
            </div>
        )}

        {/* EPUB Viewer */}
        {file && fileType === 'epub' && (
            <div className="bg-white rounded-2xl shadow-xl border border-slate-200 flex flex-col overflow-hidden relative h-[75vh]">
                
                {/* EPUB Toolbar */}
                <div className="h-12 border-b border-slate-100 flex items-center justify-between px-4 bg-slate-50 shrink-0">
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-500 uppercase truncate max-w-[200px]">{file.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={() => changeFontSize(-10)} className="p-1.5 hover:bg-white rounded border border-transparent hover:border-slate-200 text-slate-600">
                            <ZoomOut size={16} />
                        </button>
                        <span className="text-xs font-mono w-10 text-center">{fontSize}%</span>
                        <button onClick={() => changeFontSize(10)} className="p-1.5 hover:bg-white rounded border border-transparent hover:border-slate-200 text-slate-600">
                            <ZoomIn size={16} />
                        </button>
                    </div>
                </div>

                {/* EPUB Content Area */}
                <div className="flex-1 relative overflow-hidden bg-[#fafafa]">
                    <div ref={viewerRef} className="w-full h-full" />
                </div>

                {/* EPUB Navigation Footer */}
                <div className="h-14 border-t border-slate-100 bg-white flex items-center justify-between px-6 shrink-0 z-10">
                    <button 
                        onClick={handleEpubPrev}
                        className="flex items-center gap-2 px-4 py-2 hover:bg-slate-100 rounded-lg text-slate-600 font-medium transition-colors"
                    >
                        <ChevronLeft size={20} /> Precedente
                    </button>
                    <button 
                        onClick={handleEpubNext}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-md"
                    >
                        Successiva <ChevronRight size={20} />
                    </button>
                </div>
            </div>
        )}
     </>
  );

  return (
    <div className="max-w-6xl mx-auto h-full flex flex-col pb-4">
        
        {/* Main Header (Always visible unless reading) */}
        {mode === 'home' && (
            <div className="flex justify-between items-center mb-8 shrink-0">
                <div className="flex items-center gap-3">
                    <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors">
                        <ChevronLeft size={24} />
                    </button>
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                            La tua Libreria
                        </h2>
                        <p className="text-sm text-slate-500">Guide, ricettari e manuali per il tuo successo.</p>
                    </div>
                </div>
            </div>
        )}

        {/* Reader Header (Back button when reading) */}
        {mode !== 'home' && (
             <div className="flex justify-between items-center mb-4 shrink-0">
                <button onClick={closeReader} className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-600 font-medium hover:bg-slate-50 transition-colors shadow-sm">
                    <ChevronLeft size={18} /> Torna alla Libreria
                </button>
             </div>
        )}

        {/* Error Message */}
        {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl flex items-center gap-2 shrink-0">
                <AlertCircle size={20} />
                {error}
            </div>
        )}

        {mode === 'home' && renderLibrary()}
        {mode === 'read-text' && renderTextReader()}
        {mode === 'read-file' && renderFileReader()}

    </div>
  );
};
