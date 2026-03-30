
import React from 'react';
import { X, Home, PieChart, Calendar, ShoppingCart, ChefHat, LogOut, BookOpen, TrendingUp, Info, Moon, Sun, History, UserCircle } from 'lucide-react';
import { AppView, UserPersonalData } from '../types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  hasPlan: boolean;
  hasAnalysis: boolean;
  onReset: () => void;
  onOpenInfo: () => void;
  currentTheme: 'light' | 'dark';
  onToggleTheme: () => void;
  userPersonalData: UserPersonalData | null;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  isOpen, 
  onClose, 
  currentView, 
  onNavigate, 
  hasPlan, 
  hasAnalysis,
  onReset,
  onOpenInfo,
  currentTheme,
  onToggleTheme,
  userPersonalData
}) => {
  return (
    <>
      {/* Overlay - hidden on print */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 transition-opacity print:hidden"
          onClick={onClose}
        />
      )}

      {/* Drawer - hidden on print */}
      <div className={`fixed top-0 left-0 h-full w-72 bg-white shadow-2xl transform transition-transform duration-300 ease-in-out z-50 print:hidden ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        {/* User greeting header */}
        <div className="p-6 bg-gradient-to-r from-purple-600 to-indigo-600 border-b border-slate-100">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                {userPersonalData ? (
                  <span className="text-lg font-bold text-white">
                    {userPersonalData.firstName.charAt(0)}{userPersonalData.lastName.charAt(0)}
                  </span>
                ) : (
                  <UserCircle className="text-white" size={24} />
                )}
              </div>
              <div>
                <p className="text-white/80 text-sm">Ciao,</p>
                <p className="text-white font-bold text-lg">
                  {userPersonalData ? userPersonalData.firstName : 'Utente'}
                </p>
              </div>
            </div>
            <button onClick={onClose} className="text-white/70 hover:text-white">
              <X size={24} />
            </button>
          </div>
        </div>

        <nav className="p-4 space-y-2">
            <button 
                onClick={() => { onNavigate('advice'); onClose(); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${currentView === 'advice' || currentView === 'form' ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-600 hover:bg-slate-50'}`}
            >
                <Home size={20} /> Home
            </button>

            <button 
                onClick={() => { onNavigate('user-profile'); onClose(); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${currentView === 'user-profile' ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-600 hover:bg-slate-50'}`}
            >
                <UserCircle size={20} /> Il Mio Profilo
            </button>

            <button 
                onClick={() => { onNavigate('history'); onClose(); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${currentView === 'history' ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-600 hover:bg-slate-50'}`}
            >
                <History size={20} /> Storico Piani
            </button>

            <button 
                onClick={() => { onNavigate('all-recipes'); onClose(); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${currentView === 'all-recipes' || currentView === 'recipe-detail' ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-600 hover:bg-slate-50'}`}
            >
                <BookOpen size={20} /> Ricettario Completo
            </button>

            {hasAnalysis && (
                <>
                    <button 
                        onClick={() => { onNavigate('analysis'); onClose(); }}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${currentView === 'analysis' ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-600 hover:bg-slate-50'}`}
                    >
                        <PieChart size={20} /> Analisi
                    </button>
                    
                    <button 
                        onClick={() => { onNavigate('progress'); onClose(); }}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${currentView === 'progress' ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-600 hover:bg-slate-50'}`}
                    >
                        <TrendingUp size={20} /> Il Tuo Percorso
                    </button>
                </>
            )}

            {hasPlan && (
                <button 
                    onClick={() => { onNavigate('plan'); onClose(); }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${currentView === 'plan' ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-600 hover:bg-slate-50'}`}
                >
                    <Calendar size={20} /> Piano Alimentare
                </button>
            )}

            <button 
                onClick={() => { onNavigate('shopping-list'); onClose(); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${currentView === 'shopping-list' ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-600 hover:bg-slate-50'}`}
            >
                <ShoppingCart size={20} /> Lista Spesa
            </button>

            {/* THEME TOGGLE */}
            <div className="pt-2">
                <button 
                    onClick={onToggleTheme}
                    className="w-full flex items-center justify-between px-4 py-3 text-slate-600 hover:bg-slate-50 rounded-xl transition-colors font-medium border border-slate-100"
                >
                    <div className="flex items-center gap-3">
                        {currentTheme === 'light' ? <Sun size={20} className="text-amber-500" /> : <Moon size={20} className="text-indigo-500" />}
                        Aspetto
                    </div>
                    <span className="text-xs bg-slate-100 px-2 py-1 rounded-md uppercase font-bold tracking-wider">
                        {currentTheme === 'light' ? 'Chiaro' : 'Scuro'}
                    </span>
                </button>
            </div>

            <div className="pt-4 mt-4 border-t border-slate-100">
                <button 
                    onClick={() => { onOpenInfo(); onClose(); }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-slate-500 hover:bg-slate-50 rounded-xl transition-colors text-sm font-medium"
                >
                    <Info size={20} /> Info Legali & Disclaimer
                </button>
            </div>
        </nav>

        <div className="absolute bottom-0 w-full p-4 border-t border-slate-100 bg-white">
             <button 
                onClick={() => { onReset(); onClose(); }}
                className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl transition-colors font-medium"
            >
                <LogOut size={20} /> Ricomincia
            </button>
        </div>
      </div>
    </>
  );
};
