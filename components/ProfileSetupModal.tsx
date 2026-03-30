import React, { useState } from 'react';
import { X, User, Calendar, Mail, Phone, Shield, CheckCircle2 } from 'lucide-react';
import { UserPersonalData } from '../types';

interface ProfileSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: UserPersonalData) => void;
  initialEmail?: string;
  editMode?: boolean;
  initialData?: UserPersonalData | null;
}

const ProfileSetupModal: React.FC<ProfileSetupModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialEmail = '',
  editMode = false,
  initialData = null
}) => {
  const [firstName, setFirstName] = useState(initialData?.firstName || '');
  const [lastName, setLastName] = useState(initialData?.lastName || '');
  const [birthDate, setBirthDate] = useState(initialData?.birthDate || '');
  const [email, setEmail] = useState(initialData?.email || initialEmail);
  const [phone, setPhone] = useState(initialData?.phone || '');
  const [privacyConsent, setPrivacyConsent] = useState(initialData?.privacyConsent || false);
  const [showPrivacyDetails, setShowPrivacyDetails] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!firstName.trim()) newErrors.firstName = 'Il nome è obbligatorio';
    if (!lastName.trim()) newErrors.lastName = 'Il cognome è obbligatorio';
    if (!birthDate) newErrors.birthDate = 'La data di nascita è obbligatoria';
    if (!email.trim()) {
      newErrors.email = 'L\'email è obbligatoria';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Inserisci un\'email valida';
    }
    if (!phone.trim()) {
      newErrors.phone = 'Il numero di telefono è obbligatorio';
    } else if (!/^[+]?[\d\s-]{8,}$/.test(phone.replace(/\s/g, ''))) {
      newErrors.phone = 'Inserisci un numero di telefono valido';
    }
    if (!privacyConsent && !editMode) {
      newErrors.privacy = 'Devi accettare l\'informativa sulla privacy per continuare';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    const now = new Date().toISOString();
    const personalData: UserPersonalData = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      birthDate,
      email: email.trim(),
      phone: phone.trim(),
      privacyConsent: true,
      privacyConsentDate: initialData?.privacyConsentDate || now,
      createdAt: initialData?.createdAt || now,
      updatedAt: now
    };

    onSave(personalData);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-gradient-to-r from-purple-600 to-indigo-600 p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <User className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">
                  {editMode ? 'Modifica Profilo' : 'Completa il tuo Profilo'}
                </h2>
                <p className="text-purple-100 text-sm">
                  {editMode ? 'Aggiorna i tuoi dati personali' : 'Inserisci i tuoi dati personali'}
                </p>
              </div>
            </div>
            {editMode && (
              <button
                onClick={onClose}
                className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-xl flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5 text-white" />
              </button>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nome *</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all ${errors.firstName ? 'border-red-500' : 'border-gray-200'}`}
                  placeholder="Mario"
                />
              </div>
              {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cognome *</label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all ${errors.lastName ? 'border-red-500' : 'border-gray-200'}`}
                placeholder="Rossi"
              />
              {errors.lastName && <p className="text-red-500 text-xs mt-1">{errors.lastName}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Data di Nascita *</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
                className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all ${errors.birthDate ? 'border-red-500' : 'border-gray-200'}`}
              />
            </div>
            {errors.birthDate && <p className="text-red-500 text-xs mt-1">{errors.birthDate}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all ${errors.email ? 'border-red-500' : 'border-gray-200'}`}
                placeholder="mario.rossi@email.com"
              />
            </div>
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Telefono *</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all ${errors.phone ? 'border-red-500' : 'border-gray-200'}`}
                placeholder="+39 333 1234567"
              />
            </div>
            {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
          </div>

          {!editMode && (
            <div className="bg-gray-50 rounded-xl p-4 space-y-3">
              <div className="flex items-start gap-3">
                <Shield className="w-6 h-6 text-purple-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-800">Informativa sulla Privacy</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    I tuoi dati personali saranno trattati in conformità al GDPR (Regolamento UE 2016/679) 
                    e alla normativa italiana sulla privacy.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowPrivacyDetails(!showPrivacyDetails)}
                    className="text-purple-600 text-sm font-medium hover:underline mt-2"
                  >
                    {showPrivacyDetails ? 'Nascondi dettagli' : 'Leggi informativa completa'}
                  </button>
                </div>
              </div>

              {showPrivacyDetails && (
                <div className="bg-white rounded-lg p-4 text-sm text-gray-600 space-y-3 border border-gray-200">
                  <p><strong>Titolare del trattamento:</strong> NutriGenius AI</p>
                  
                  <p><strong>Finalità del trattamento:</strong></p>
                  <ul className="list-disc ml-5 space-y-1">
                    <li>Gestione dell'account utente e autenticazione</li>
                    <li>Personalizzazione dei piani alimentari in base al tuo profilo</li>
                    <li>Comunicazioni relative al servizio</li>
                  </ul>

                  <p><strong>Base giuridica:</strong> Il trattamento è basato sul tuo consenso esplicito.</p>

                  <p><strong>Conservazione dei dati:</strong> I tuoi dati saranno conservati per la durata 
                  del rapporto contrattuale e successivamente per il tempo necessario agli adempimenti di legge.</p>

                  <p><strong>Condivisione con terzi:</strong> I tuoi dati personali <strong>NON saranno 
                  comunicati a terzi</strong> né venduti per finalità di marketing. I dati sono conservati 
                  in modo sicuro su server protetti.</p>

                  <p><strong>Diritti dell'interessato:</strong> Hai diritto di accedere ai tuoi dati, 
                  rettificarli, cancellarli, limitarne il trattamento e richiederne la portabilità. 
                  Puoi esercitare questi diritti contattandoci in qualsiasi momento.</p>

                  <p><strong>Revoca del consenso:</strong> Puoi revocare il consenso in qualsiasi momento 
                  senza che ciò pregiudichi la liceità del trattamento basato sul consenso prestato prima 
                  della revoca.</p>
                </div>
              )}

              <label className={`flex items-start gap-3 cursor-pointer p-3 rounded-lg border-2 transition-all ${privacyConsent ? 'border-purple-500 bg-purple-50' : errors.privacy ? 'border-red-300 bg-red-50' : 'border-gray-200 hover:border-purple-300'}`}>
                <input
                  type="checkbox"
                  checked={privacyConsent}
                  onChange={(e) => setPrivacyConsent(e.target.checked)}
                  className="w-5 h-5 mt-0.5 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                />
                <span className="text-sm text-gray-700">
                  Dichiaro di aver letto e compreso l'informativa sulla privacy e acconsento al trattamento 
                  dei miei dati personali per le finalità indicate. Comprendo che i miei dati 
                  <strong> non saranno comunicati a terzi</strong>.
                </span>
              </label>
              {errors.privacy && <p className="text-red-500 text-xs">{errors.privacy}</p>}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-purple-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-5 h-5" />
            {editMode ? 'Salva Modifiche' : 'Conferma e Continua'}
          </button>

          {!editMode && (
            <p className="text-xs text-center text-gray-500">
              * Tutti i campi sono obbligatori
            </p>
          )}
        </form>
      </div>
    </div>
  );
};

export default ProfileSetupModal;
