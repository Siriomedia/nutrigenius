import React, { useState } from 'react';
import { User, Calendar, Mail, Phone, Shield, Edit2, CheckCircle } from 'lucide-react';
import { UserPersonalData } from '../types';
import ProfileSetupModal from './ProfileSetupModal';

interface UserProfileViewProps {
  personalData: UserPersonalData | null;
  onUpdateProfile: (data: UserPersonalData) => void;
}

const UserProfileView: React.FC<UserProfileViewProps> = ({ personalData, onUpdateProfile }) => {
  const [showEditModal, setShowEditModal] = useState(false);

  if (!personalData) {
    return (
      <div className="p-6">
        <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="w-8 h-8 text-gray-400" />
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Nessun Profilo</h2>
          <p className="text-gray-600 mb-6">I dati del profilo non sono ancora stati configurati.</p>
          <button
            onClick={() => setShowEditModal(true)}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-purple-700 hover:to-indigo-700 transition-all shadow-lg"
          >
            Configura il tuo profilo
          </button>
        </div>
        <ProfileSetupModal
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          onSave={(data) => {
            onUpdateProfile(data);
            setShowEditModal(false);
          }}
          editMode={false}
        />
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('it-IT', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const calculateAge = (birthDate: string) => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-6">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center">
              <span className="text-3xl font-bold text-white">
                {personalData.firstName.charAt(0)}{personalData.lastName.charAt(0)}
              </span>
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-white">
                {personalData.firstName} {personalData.lastName}
              </h1>
              <p className="text-purple-100">{calculateAge(personalData.birthDate)} anni</p>
            </div>
            <button
              onClick={() => setShowEditModal(true)}
              className="w-12 h-12 bg-white/20 hover:bg-white/30 rounded-xl flex items-center justify-center transition-colors"
            >
              <Edit2 className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid gap-4">
            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <Calendar className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Data di Nascita</p>
                <p className="font-semibold text-gray-800">{formatDate(personalData.birthDate)}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Mail className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-semibold text-gray-800">{personalData.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <Phone className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Telefono</p>
                <p className="font-semibold text-gray-800">{personalData.phone}</p>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-100">
            <div className="flex items-start gap-3 p-4 bg-green-50 rounded-xl">
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-green-800">Privacy accettata</p>
                <p className="text-sm text-green-600">
                  Consenso prestato il {formatDate(personalData.privacyConsentDate)}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-4 text-center">
            <p className="text-xs text-gray-400">
              Profilo creato il {formatDate(personalData.createdAt)}
              {personalData.updatedAt && ` - Ultimo aggiornamento: ${formatDate(personalData.updatedAt)}`}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-start gap-3">
          <Shield className="w-6 h-6 text-purple-600 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-gray-800">I tuoi dati sono al sicuro</h3>
            <p className="text-sm text-gray-600 mt-1">
              I tuoi dati personali sono protetti e non verranno mai condivisi con terzi. 
              Puoi modificarli o richiederne la cancellazione in qualsiasi momento.
            </p>
          </div>
        </div>
      </div>

      <ProfileSetupModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        onSave={(data) => {
          onUpdateProfile(data);
          setShowEditModal(false);
        }}
        editMode={true}
        initialData={personalData}
      />
    </div>
  );
};

export default UserProfileView;
