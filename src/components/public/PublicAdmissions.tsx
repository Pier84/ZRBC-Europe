import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Lock,
  CheckCircle2,
  AlertCircle,
  Building2,
  GraduationCap,
  Mail,
  ShieldCheck,
  Globe2,
  ArrowRight,
  BookOpen,
  Users,
} from 'lucide-react';

interface PublicAdmissionsProps {
  setCurrentView: (v: string) => void;
  onOpenAuthModal?: () => void;
}

export const PublicAdmissions: React.FC<PublicAdmissionsProps> = ({
  setCurrentView,
  onOpenAuthModal,
}) => {
  const { countries, totalCohortCount } = useApp();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10 animate-fade-in">
      {/* Official Closure Banner */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest bg-rose-950/70 text-rose-300 px-4 py-1.5 rounded-full border border-rose-800 shadow-lg">
          <AlertCircle className="h-4 w-4 text-rose-400" />
          <span>Inscriptions En Ligne Clôturées • Cohorte Européenne 2026</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black text-slate-100 tracking-tight">
          Admissions & Inscriptions Clôturées
        </h1>

        <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
          La campagne d'inscription pour l'année académique 2026 est officiellement terminée.
          Les étudiants retenus ont été intégrés dans le registre académique centralisé sous l'autorité du Secrétariat Général en Italie.
        </p>
      </div>

      {/* Main Notice Card */}
      <div className="rounded-2xl border border-amber-900/40 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 p-6 sm:p-10 shadow-2xl space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-100">
                Portail Étudiant Actif pour les {totalCohortCount} Étudiants Inscrits
              </h2>
              <p className="text-xs text-slate-400">
                Immatriculation définitive au format officiel européen :{' '}
                <code className="text-amber-400 font-mono">ZRBC-[PAYS]-[NNN]</code>
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-950/60 text-emerald-400 border border-emerald-800">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Registre Verrouillé & Validé
          </span>
        </div>

        {/* Instructions for Students */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
              <Lock className="h-4 w-4" />
              <span>Accès Sécurisé &amp; Conformité RGPD</span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Conformément aux règles de protection des données (RGPD), le registre complet n&apos;est pas exposé publiquement. Trois niveaux d&apos;accès authentifiés sont disponibles :
            </p>

            <ul className="space-y-2.5 text-xs text-slate-300">
              <li className="flex items-start gap-2.5">
                <span className="h-5 w-5 rounded bg-amber-500/10 text-amber-400 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                  1
                </span>
                <div>
                  <strong className="text-slate-100">Étudiants (Espace Personnel) :</strong>
                  <div className="text-slate-400">Identifiant <code className="text-amber-300 font-mono">ZRBC-[PAYS]-[NNN]</code> (ex : <code className="text-amber-300 font-mono">ZRBC-IT-001</code>) — accès à votre seul dossier personnel. Changement de mot de passe obligatoire à la 1ère connexion.</div>
                </div>
              </li>

              <li className="flex items-start gap-2.5">
                <span className="h-5 w-5 rounded bg-cyan-500/10 text-cyan-400 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                  2
                </span>
                <div>
                  <strong className="text-slate-100">Coordonateurs Nationaux :</strong>
                  <div className="text-slate-400">Identifiant <code className="text-cyan-300 font-mono">ZRBC-[PAYS]-NC</code> (ex : <code className="text-cyan-300 font-mono">ZRBC-FR-NC</code>) — accès restreint aux étudiants de leur pays uniquement. Changement du mot de passe requis à la 1ère connexion.</div>
                </div>
              </li>

              <li className="flex items-start gap-2.5">
                <span className="h-5 w-5 rounded bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                  3
                </span>
                <div>
                  <strong className="text-slate-100">Secrétariat Général :</strong>
                  <div className="text-slate-400">Identifiant <code className="text-emerald-300 font-mono">ZRBC-Root</code> (ou <code className="text-slate-200">zionraju.italia@gmail.com</code>) — accès complet aux 23 pays et gestion administrative (mot de passe modifiable à tout moment).</div>
                </div>
              </li>
            </ul>

            <div className="pt-2">
              <button
                onClick={() => {
                  if (onOpenAuthModal) {
                    onOpenAuthModal();
                  }
                }}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-5 py-3 text-xs font-black text-slate-950 hover:from-amber-400 hover:to-amber-500 transition-all shadow-lg shadow-amber-500/20"
              >
                <Lock className="h-4 w-4" />
                <span>OUVRIR L&apos;ESPACE DE CONNEXION</span>
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-300 uppercase tracking-wider">
              <Building2 className="h-4 w-4 text-amber-400" />
              <span>Contact Administratif & Renseignements</span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Les frais d&apos;inscription sont fixés à <strong className="text-amber-300">120 €</strong> (pleinement inscrit dès 120 € versés), avec possibilité de règlement en <strong className="text-slate-100">3 tranches d&apos;environ 40 €</strong> (Octobre, Novembre et Décembre). Pour toute régularisation :
            </p>

            <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-4 space-y-3 text-xs">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Siège Européen — Milan (Italie)</span>
                <div className="font-semibold text-slate-200">Direction : Bishop Njila Pierick</div>
                <div className="text-slate-300 text-[11px] mt-0.5">Via Trecella, 24 — 20062 Cassano D&apos;Adda (Milano), Italie</div>
                <div className="text-amber-300 font-mono text-[11px] mt-0.5">zionraju.italia@gmail.com • italy@zrbc-europe.org</div>
              </div>

              <div className="pt-2 border-t border-slate-800/80">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Répartition Multi-Pays ({countries.length} pays)</span>
                <div className="text-slate-300 text-[11px] mt-0.5 leading-relaxed">
                  {countries.slice(0, 6).map((c) => `${c.name} (${c.studentsCount})`).join(', ')} et {Math.max(0, countries.length - 6)} autres pays et antennes.
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setCurrentView('programme')}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs font-bold text-slate-200 hover:bg-slate-800 transition-colors"
              >
                <BookOpen className="h-3.5 w-3.5 text-amber-400" />
                <span>Voir le Programme</span>
              </button>

              <button
                onClick={() => setCurrentView('contact')}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs font-bold text-slate-200 hover:bg-slate-800 transition-colors"
              >
                <Mail className="h-3.5 w-3.5 text-amber-400" />
                <span>Contacter le Siège</span>
              </button>
            </div>
          </div>
        </div>

        {/* Cohort Stats Ribbon */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <div className="font-bold text-slate-200">Effectif Officiel Validé</div>
              <div className="text-slate-400 text-[11px]">
                {totalCohortCount} étudiants immatriculés dans la base centrale européenne
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Période Académique</span>
              <span className="font-semibold text-amber-300">14 Septembre – 15 Décembre 2026</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
