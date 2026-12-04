import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Video,
  FolderOpen,
  Users,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Lock,
} from 'lucide-react';

interface PublicHomeProps {
  setCurrentView: (view: string) => void;
  onOpenZoomModal: () => void;
  onOpenAuthModal: () => void;
}

export const PublicHome: React.FC<PublicHomeProps> = ({
  setCurrentView,
  onOpenZoomModal,
  onOpenAuthModal,
}) => {
  const { totalCohortCount, countries, t } = useApp();

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 sm:pt-16 sm:pb-28 border-b border-slate-800/80 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto space-y-6">
            {/* Tag / Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-xs font-bold text-amber-300">
              <Sparkles className="h-4 w-4 text-amber-400" />
              <span>PROMOTION EUROPÉENNE 2026 • {totalCohortCount} ÉTUDIANTS INSCRITS ({countries.length} PAYS)</span>
            </div>

            {/* Official Closure Ribbon */}
            <div className="inline-flex items-center gap-2 rounded-xl bg-slate-900/90 border border-slate-800 px-4 py-2 text-xs font-semibold text-slate-300 shadow-lg">
              <span className="inline-block h-2 w-2 rounded-full bg-amber-400"></span>
              <span>{t('badgeClosed')}</span>
              <span className="text-slate-500">•</span>
              <span className="text-amber-400 font-mono">Registre académique verrouillé</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-slate-100 tracking-tight leading-none">
              ZION RAJU INTERNATIONAL BIBLE COLLEGE
              <span className="block text-2xl sm:text-4xl lg:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-200 to-amber-500 mt-2">
                CAMPUS EUROPE — MILAN, ITALIE
              </span>
            </h1>

            <p className="max-w-3xl mx-auto text-base sm:text-lg text-slate-300 font-normal leading-relaxed">
              Formation théologique et ministérielle d’excellence unifiant {countries.length} pays et territoires européens et internationaux sous l'égide du siège central de Milan (Via Trecella, 24 — 20062 Cassano D'Adda) et la direction de Bishop Njila Pierick, dans la fidélité aux Écritures.
            </p>

            {/* Primary Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
              <button
                onClick={onOpenZoomModal}
                className="inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 px-7 py-4 text-sm font-black text-slate-950 shadow-xl shadow-amber-500/25 transition-all transform hover:-translate-y-0.5"
              >
                <Video className="h-5 w-5" />
                <span>REJOINDRE LE COURS ZOOM</span>
              </button>

              <button
                onClick={() => setCurrentView('materiel')}
                className="inline-flex items-center gap-2.5 rounded-2xl border border-slate-700 bg-slate-900/90 hover:bg-slate-800 px-7 py-4 text-sm font-bold text-slate-100 transition-all shadow-lg"
              >
                <FolderOpen className="h-5 w-5 text-amber-400" />
                <span>SUPPORTS PÉDAGOGIQUES (DRIVE)</span>
              </button>

              <button
                onClick={() => setCurrentView('inscrits')}
                className="inline-flex items-center gap-2.5 rounded-2xl border border-slate-800 bg-slate-950/80 hover:bg-slate-900 px-6 py-4 text-sm font-bold text-slate-300 hover:text-slate-100 transition-all"
              >
                <Users className="h-4 w-4 text-emerald-400" />
                <span>Effectifs & Statistiques ({totalCohortCount})</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Roster & Cohort Quick Glance */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-8 sm:p-12 space-y-8 shadow-2xl">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-bold text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>RÉPARTITION DE LA PROMOTION 2026</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-100">
                {totalCohortCount} Étudiants Enregistrés à Travers {countries.length} Pays
              </h2>
              <p className="text-xs sm:text-sm text-slate-400">
                Suivi centralisé des inscriptions, confirmations par courriel et tranches de scolarité conformément au registre officiel.
              </p>
            </div>

            <button
              onClick={() => setCurrentView('inscrits')}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all whitespace-nowrap"
            >
              <span>Consulter le Registre Complet</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
            {countries.slice(0, 6).map((c) => (
              <div key={c.id} className="rounded-2xl border border-slate-800 bg-slate-950 p-4 text-center">
                <span className="text-3xl block mb-2">{c.flag || '🌍'}</span>
                <p className="text-xs font-bold text-slate-300 truncate">{c.name}</p>
                <p className="text-xl font-black text-amber-400 mt-1">{c.studentsCount}</p>
                <span className="text-[10px] text-slate-400">étudiants</span>
              </div>
            ))}
          </div>
          {countries.length > 6 && (
            <p className="text-xs text-slate-400 text-center">
              + {countries.slice(6).map((c) => `${c.name} (${c.studentsCount})`).join(' • ')}
            </p>
          )}
        </div>
      </section>

      {/* Official Closure & Student Guidance */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-amber-500/30 bg-amber-500/5 p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-amber-500 text-slate-950 shadow-md">
              <Lock className="h-6 w-6" />
            </div>
            <div>
              <h4 className="font-extrabold text-slate-100 text-base">
                Rappel : Inscriptions en ligne clôturées pour la Promotion 2026
              </h4>
              <p className="text-xs text-slate-300 max-w-2xl mt-1 leading-relaxed">
                Les étudiants inscrits disposent d'un matricule officiel (<code className="text-amber-400 font-mono">ZRBC-XX-XXX</code>) leur permettant de se connecter à l'Espace Étudiant et de suivre les séances hebdomadaires en direct.
              </p>
            </div>
          </div>

          <button
            onClick={() => setCurrentView('espace')}
            className="px-6 py-3 rounded-xl bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-200 font-bold text-xs whitespace-nowrap transition-colors"
          >
            Accéder à l'Espace Étudiant
          </button>
        </div>
      </section>
    </div>
  );
};
