import React from 'react';
import { useApp } from '../context/AppContext';
import { GraduationCap, ShieldCheck, Building2, Lock, FolderOpen, Video } from 'lucide-react';

interface FooterProps {
  setCurrentView: (v: string) => void;
  onOpenZoomModal?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ setCurrentView, onOpenZoomModal }) => {
  const { t, zoomConfig, totalCohortCount, countries } = useApp();

  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-slate-400 text-xs mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
          {/* Institutional Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-amber-500 flex items-center justify-center text-slate-950 font-black text-sm shadow-md">
                ZR
              </div>
              <div>
                <span className="font-extrabold text-slate-100 text-sm tracking-tight block">
                  ZRBC EUROPE
                </span>
                <span className="text-[10px] text-slate-400">
                  Zion Raju International Bible College
                </span>
              </div>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Institution centrale européenne de formation biblique et théologique. Siège administratif et académique situé à Milan (Via Trecella, 24 — 20062 Cassano D'Adda), Italie, sous la direction de Bishop Njila Pierick.
            </p>
            <div className="rounded-xl border border-amber-900/40 bg-amber-950/20 p-3 text-[11px] text-amber-300 flex items-center gap-2.5">
              <Building2 className="h-4 w-4 text-amber-400 shrink-0" />
              <div>
                <strong className="block text-slate-200">Siège Général & Direction (Bishop Njila Pierick) :</strong>
                Via Trecella, 24 — 20062 Cassano D'Adda (Milano), Italie • Promotion 2026
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold text-slate-200 uppercase tracking-wider text-[11px] mb-3 text-amber-400">
              Plateforme Académique
            </h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>
                <button
                  onClick={() => setCurrentView('home')}
                  className="hover:text-amber-400 transition-colors"
                >
                  Accueil & Hub des Cours
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCurrentView('programme')}
                  className="hover:text-amber-400 transition-colors"
                >
                  Programme des Études (190h)
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCurrentView('materiel')}
                  className="hover:text-amber-400 transition-colors"
                >
                  Supports Pédagogiques (Google Drive)
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCurrentView('inscrits')}
                  className="hover:text-amber-400 transition-colors"
                >
                  Registre des {totalCohortCount} Inscrits
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCurrentView('admissions')}
                  className="hover:text-amber-400 transition-colors"
                >
                  Admissions 2026 (Clôturées)
                </button>
              </li>
            </ul>
          </div>

          {/* Direct Class Access */}
          <div>
            <h4 className="font-bold text-slate-200 uppercase tracking-wider text-[11px] mb-3 text-amber-400">
              Accès Immédiats
            </h4>
            <ul className="space-y-3 text-xs text-slate-300">
              <li>
                {onOpenZoomModal ? (
                  <button
                    onClick={onOpenZoomModal}
                    className="flex items-center gap-1.5 text-amber-300 hover:text-amber-200 font-bold"
                  >
                    <Video className="h-4 w-4 text-amber-400" />
                    <span>Rejoindre la séance Zoom</span>
                  </button>
                ) : (
                  <a
                    href={zoomConfig.meetingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-amber-300 hover:text-amber-200 font-bold"
                  >
                    <Video className="h-4 w-4 text-amber-400" />
                    <span>Lien Direct Zoom</span>
                  </a>
                )}
              </li>
              <li>
                <a
                  href={zoomConfig.driveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-blue-300 hover:text-blue-200 font-bold"
                >
                  <FolderOpen className="h-4 w-4 text-blue-400" />
                  <span>Matériel d&apos;Étude (Drive)</span>
                </a>
              </li>
              <li>
                <a
                  href={zoomConfig.recordingsDriveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-purple-300 hover:text-purple-200 font-bold"
                >
                  <Video className="h-4 w-4 text-purple-400" />
                  <span>Enregistrements des Leçons (Drive)</span>
                </a>
              </li>
              <li>
                <button
                  onClick={() => setCurrentView('espace')}
                  className="flex items-center gap-1.5 text-slate-300 hover:text-amber-400"
                >
                  <Lock className="h-4 w-4 text-amber-400" />
                  <span>Espace Inscrits / Connexion</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCurrentView('contact')}
                  className="text-slate-400 hover:text-slate-200"
                >
                  Secrétariat : zionraju.italia@gmail.com
                </button>
              </li>
            </ul>
          </div>

          {/* Real European Cohort Snapshot */}
          <div>
            <h4 className="font-bold text-slate-200 uppercase tracking-wider text-[11px] mb-3 text-amber-400">
              Promotion Européenne 2026
            </h4>
            <p className="text-slate-400 text-xs leading-relaxed mb-3">
              {totalCohortCount} étudiants officiellement inscrits représentant {countries.length} pays : {countries.slice(0, 5).map((c) => `${c.name} (${c.studentsCount})`).join(', ')}, etc.
            </p>
            <div className="flex items-center gap-2 text-[11px] text-emerald-400 font-semibold bg-emerald-950/40 border border-emerald-800/40 p-2.5 rounded-xl">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>Conforme aux normes RGPD de l’UE</span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-slate-800/80 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
          <div>
            © 2026 {t('institutionName')}. Tous droits réservés.
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => setCurrentView('home')} className="hover:text-amber-300">
              Accueil
            </button>
            <span>•</span>
            <button onClick={() => setCurrentView('materiel')} className="hover:text-amber-300">
              Supports Pédagogiques
            </button>
            <span>•</span>
            <button onClick={() => setCurrentView('inscrits')} className="hover:text-amber-300">
              {totalCohortCount} Inscrits
            </button>
            <span>•</span>
            <button onClick={() => setCurrentView('admissions')} className="hover:text-amber-300">
              Inscriptions Clôturées
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
