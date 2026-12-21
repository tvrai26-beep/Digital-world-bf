import React from 'react';
import { ArrowLeft, Home } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const BackBar: React.FC = () => {
  const { route, goBack, navigate } = useStore();
  const path = route.split('?')[0].toLowerCase();

  if (path === '/' || path === '') return null;

  return (
    <div className="bg-slate-50/90 border-b border-slate-200/70">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 h-10 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => goBack('/')}
          aria-label="Revenir à la page précédente"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#14202C] hover:text-[#009E49] transition-colors cursor-pointer py-1 pr-2 rounded-lg"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/')}
          aria-label="Aller à l’accueil"
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 hover:text-[#009E49] transition-colors cursor-pointer py-1 pl-2"
        >
          <Home className="w-3.5 h-3.5" />
          <span>Accueil</span>
        </button>
      </div>
    </div>
  );
};
