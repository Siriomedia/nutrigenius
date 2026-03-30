import React from 'react';
import { X, AlertCircle, Coins } from 'lucide-react';

interface InsufficientCreditsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBuyCredits: () => void;
  requiredCredits: number;
  currentCredits: number;
  action: string;
}

const InsufficientCreditsModal: React.FC<InsufficientCreditsModalProps> = ({
  isOpen,
  onClose,
  onBuyCredits,
  requiredCredits,
  currentCredits,
  action
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden animate-fade-in-up">
        <div className="bg-gradient-to-r from-red-500 to-orange-500 p-6">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Crediti Insufficienti</h2>
                <p className="text-red-100 text-sm">Non hai abbastanza crediti</p>
              </div>
            </div>
            <button onClick={onClose} className="text-white/70 hover:text-white">
              <X size={24} />
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className="text-center mb-6">
            <p className="text-slate-600 mb-4">
              Per <strong>{action}</strong> servono <strong className="text-amber-600">{requiredCredits} crediti</strong>.
            </p>
            <div className="flex items-center justify-center gap-4">
              <div className="text-center">
                <p className="text-sm text-slate-500">Hai</p>
                <p className="text-2xl font-bold text-red-500">{currentCredits}</p>
              </div>
              <div className="text-slate-400">→</div>
              <div className="text-center">
                <p className="text-sm text-slate-500">Servono</p>
                <p className="text-2xl font-bold text-amber-500">{requiredCredits}</p>
              </div>
            </div>
          </div>

          <button
            onClick={onBuyCredits}
            className="w-full py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold rounded-xl hover:from-amber-600 hover:to-orange-600 transition-all shadow-lg flex items-center justify-center gap-2"
          >
            <Coins size={20} />
            Acquista Crediti
          </button>

          <button
            onClick={onClose}
            className="w-full mt-3 py-3 text-slate-500 hover:text-slate-700 font-medium transition-colors"
          >
            Annulla
          </button>
        </div>
      </div>
    </div>
  );
};

export default InsufficientCreditsModal;
