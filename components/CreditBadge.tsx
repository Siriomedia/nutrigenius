import React from 'react';
import { Coins, Zap, Loader2 } from 'lucide-react';
import { UserCredits } from '../types';

interface CreditBadgeProps {
  credits: UserCredits | null;
  onClick: () => void;
  loading?: boolean;
}

const CreditBadge: React.FC<CreditBadgeProps> = ({ credits, onClick, loading = false }) => {
  const hasFreePlans = credits ? credits.freePlansRemaining > 0 : false;

  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl text-sm font-bold hover:from-amber-600 hover:to-orange-600 transition-all shadow-lg hover:shadow-xl hover:scale-105 border-2 border-amber-300/50"
      title="Clicca per acquistare crediti"
    >
      {loading ? (
        <Loader2 size={18} className="animate-spin" />
      ) : (
        <Coins size={18} />
      )}
      <span className="text-base">
        {loading ? '...' : (credits?.isAdmin ? '∞' : (credits?.balance ?? 0))}
      </span>
      {hasFreePlans && credits && (
        <span className="flex items-center gap-1 text-xs bg-white/30 px-2 py-0.5 rounded-full font-medium">
          <Zap size={12} />
          {credits.freePlansRemaining} gratis
        </span>
      )}
      {!loading && credits?.isAdmin && (
        <span className="text-xs bg-purple-500/50 px-2 py-0.5 rounded-full">Admin</span>
      )}
      {!loading && !hasFreePlans && !credits?.isAdmin && (
        <span className="text-xs opacity-80">crediti</span>
      )}
    </button>
  );
};

export default CreditBadge;
