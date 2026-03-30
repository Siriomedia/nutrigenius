import React, { useState } from 'react';
import { X, Coins, Check, Star, Zap, Loader2 } from 'lucide-react';
import { UserCredits, CreditPackage, CREDIT_PACKAGES, CREDIT_COSTS } from '../types';
import PayPalButton from './PayPalButton';

interface CreditPurchaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  credits: UserCredits | null;
  onPurchase: (packageId: string, credits: number, price: number, orderId: string) => Promise<void>;
}

const CreditPurchaseModal: React.FC<CreditPurchaseModalProps> = ({ 
  isOpen, 
  onClose, 
  credits,
  onPurchase
}) => {
  const [selectedPackage, setSelectedPackage] = useState<CreditPackage | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handlePayPalSuccess = async (orderId: string) => {
    if (!selectedPackage) return;
    setIsProcessing(true);
    setError(null);
    try {
      await onPurchase(selectedPackage.id, selectedPackage.credits, selectedPackage.price, orderId);
      onClose();
    } catch (err) {
      console.error('Purchase error:', err);
      setError('Errore nel completare l\'acquisto. Riprova.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePayPalError = (err: any) => {
    console.error('PayPal error:', err);
    setError('Errore con PayPal. Riprova più tardi.');
    setIsProcessing(false);
  };

  const handlePayPalCancel = () => {
    setError(null);
    setIsProcessing(false);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden animate-fade-in-up max-h-[90vh] overflow-y-auto">
        <div className="bg-gradient-to-r from-amber-500 to-orange-500 p-6">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                <Coins className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Crediti NutriGenius</h2>
                <p className="text-amber-100 text-sm">Acquista crediti per generare piani</p>
              </div>
            </div>
            <button onClick={onClose} className="text-white/70 hover:text-white">
              <X size={24} />
            </button>
          </div>
        </div>

        <div className="p-6">
          {credits && (
            <div className="mb-6 p-4 bg-gradient-to-r from-slate-50 to-slate-100 rounded-xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Il tuo saldo attuale</p>
                  <p className="text-2xl font-bold text-slate-800">{credits.isAdmin ? '∞' : credits.balance} crediti</p>
                </div>
                {credits.freePlansRemaining > 0 && (
                  <div className="text-right">
                    <p className="text-sm text-slate-500">Piani gratuiti</p>
                    <p className="text-lg font-bold text-emerald-600 flex items-center gap-1">
                      <Zap size={16} /> {credits.freePlansRemaining} rimasti
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="mb-6">
            <h3 className="font-semibold text-slate-800 mb-3">Costi operazioni:</h3>
            <div className="grid grid-cols-3 gap-2 text-sm">
              <div className="p-3 bg-purple-50 rounded-lg text-center">
                <p className="font-bold text-purple-700">{CREDIT_COSTS.GENERATE_PLAN}</p>
                <p className="text-purple-600 text-xs">Genera Piano</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg text-center">
                <p className="font-bold text-blue-700">{CREDIT_COSTS.MODIFY_PLAN}</p>
                <p className="text-blue-600 text-xs">Modifica AI</p>
              </div>
              <div className="p-3 bg-emerald-50 rounded-lg text-center">
                <p className="font-bold text-emerald-700">{CREDIT_COSTS.ASK_ASSISTANT}</p>
                <p className="text-emerald-600 text-xs">Domanda AI</p>
              </div>
            </div>
          </div>

          <h3 className="font-semibold text-slate-800 mb-3">Scegli un pacchetto:</h3>
          <div className="space-y-3 mb-6">
            {CREDIT_PACKAGES.map((pkg) => (
              <button
                key={pkg.id}
                onClick={() => setSelectedPackage(pkg)}
                disabled={isProcessing}
                className={`w-full p-4 rounded-xl border-2 transition-all flex items-center justify-between ${
                  selectedPackage?.id === pkg.id
                    ? 'border-amber-500 bg-amber-50'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                } disabled:opacity-50`}
              >
                <div className="flex items-center gap-3">
                  {selectedPackage?.id === pkg.id ? (
                    <div className="w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center">
                      <Check size={14} className="text-white" />
                    </div>
                  ) : (
                    <div className="w-6 h-6 border-2 border-slate-300 rounded-full" />
                  )}
                  <div className="text-left">
                    <p className="font-bold text-slate-800">{pkg.credits} Crediti</p>
                    <p className="text-sm text-slate-500">
                      {Math.floor(pkg.credits / CREDIT_COSTS.GENERATE_PLAN)} piani o {Math.floor(pkg.credits / CREDIT_COSTS.MODIFY_PLAN)} modifiche
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-lg text-slate-800">€{pkg.price.toFixed(2)}</p>
                  {pkg.popular && (
                    <span className="inline-flex items-center gap-1 text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-semibold">
                      <Star size={10} /> Popolare
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          {selectedPackage && (
            <div className="space-y-4">
              {isProcessing ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="animate-spin text-amber-600" size={24} />
                  <span className="ml-2 text-slate-600">Elaborazione pagamento...</span>
                </div>
              ) : (
                <PayPalButton
                  amount={selectedPackage.price.toFixed(2)}
                  currency="EUR"
                  intent="CAPTURE"
                  onSuccess={handlePayPalSuccess}
                  onError={handlePayPalError}
                  onCancel={handlePayPalCancel}
                />
              )}
            </div>
          )}

          <p className="text-xs text-center text-slate-400 mt-4">
            Pagamento sicuro tramite PayPal. I crediti non scadono mai.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CreditPurchaseModal;
