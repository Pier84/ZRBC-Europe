import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  BookOpen,
  Clock,
  Calendar,
  CheckCircle2,
  Award,
  ShieldCheck,
  Video,
  FolderOpen,
  ArrowRight,
} from 'lucide-react';

interface PublicProgrammeProps {
  setCurrentView: (v: string) => void;
  onOpenZoomModal?: () => void;
}

export const PublicProgramme: React.FC<PublicProgrammeProps> = ({
  setCurrentView,
  onOpenZoomModal,
}) => {
  const { courses, zoomConfig } = useApp();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 animate-fade-in">
      {/* Header */}
      <div className="border-b border-slate-800 pb-8 space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-widest bg-amber-500/10 px-3.5 py-1 rounded-full border border-amber-500/30">
          Curriculum Académique Européen • Promotion 2026
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-100 tracking-tight">
          Programme des Études & Calendrier
        </h1>
        <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
          Un cursus pastoral et théologique rigoureux de 190 heures, dispensé en direct depuis Milan vers l'ensemble des pays européens partenaires.
        </p>
      </div>

      {/* Program Facts Box */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 flex items-start gap-4 shadow-xl">
          <Calendar className="h-8 w-8 text-amber-400 shrink-0 mt-1" />
          <div>
            <h3 className="text-base font-bold text-slate-100 mb-1">Période Académique</h3>
            <p className="text-xs text-slate-300">Septembre 2026 – Décembre 2026</p>
            <p className="text-[11px] text-amber-400/90 mt-1 font-semibold">12 semaines d'enseignement intensif</p>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 flex items-start gap-4 shadow-xl">
          <Clock className="h-8 w-8 text-amber-400 shrink-0 mt-1" />
          <div>
            <h3 className="text-base font-bold text-slate-100 mb-1">Volume Horaire (190h)</h3>
            <p className="text-xs text-slate-300">130 h de cours magistraux interactifs</p>
            <p className="text-[11px] text-slate-400 mt-1">+ 60 h d'études dirigées & travaux personnels</p>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 flex items-start gap-4 shadow-xl">
          <Award className="h-8 w-8 text-amber-400 shrink-0 mt-1" />
          <div>
            <h3 className="text-base font-bold text-slate-100 mb-1">Certification Officielle</h3>
            <p className="text-xs text-slate-300">Assiduité minimale requise : 75%</p>
            <p className="text-[11px] text-emerald-400 mt-1 font-semibold">Certificat officiel ZRBC délivré à Milan</p>
          </div>
        </div>
      </div>

      {/* Direct Action Hub */}
      <div className="rounded-3xl border-2 border-amber-500/30 bg-gradient-to-r from-slate-900 to-amber-950/20 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="text-lg font-bold text-slate-100">
            Accès aux Séances & Ressources en Ligne
          </h3>
          <p className="text-xs text-slate-400">
            Rejoignez la salle de cours Zoom ou téléchargez les fascicules sur le Google Drive partagé.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {onOpenZoomModal && (
            <button
              onClick={onOpenZoomModal}
              className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20 transition-all flex items-center gap-2"
            >
              <Video className="h-4 w-4" />
              <span>Direct Zoom</span>
            </button>
          )}
          <a
            href={zoomConfig.driveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-3 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-colors flex items-center gap-2"
          >
            <FolderOpen className="h-4 w-4 text-amber-400" />
            <span>Matériel d&apos;Étude (Drive)</span>
          </a>
          <a
            href={zoomConfig.recordingsDriveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-3 rounded-xl border border-purple-500/40 bg-purple-500/10 hover:bg-purple-500/20 text-purple-200 font-bold text-xs transition-colors flex items-center gap-2"
          >
            <Video className="h-4 w-4 text-purple-300" />
            <span>Enregistrements (Drive)</span>
          </a>
        </div>
      </div>

      {/* Detailed Course Modules */}
      <div className="space-y-6">
        <h2 className="text-2xl sm:text-3xl font-black text-slate-100">
          Les 3 Modules Certifiés
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div
              key={course.id}
              className="rounded-3xl border border-slate-800 bg-slate-900 p-8 space-y-5 flex flex-col justify-between hover:border-amber-500/40 transition-all shadow-xl"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-amber-500/10 px-3 py-1 text-xs font-mono font-bold text-amber-400 border border-amber-500/20">
                    {course.code}
                  </span>
                  <span className="text-xs font-bold text-slate-400">{course.hours} Heures</span>
                </div>

                <h3 className="text-xl font-bold text-slate-100 leading-snug">{course.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{course.description}</p>
              </div>

              <div className="border-t border-slate-800/80 pt-4 space-y-2 text-xs text-slate-400">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-300">Enseignant :</span>
                  <span className="text-amber-300 font-bold">{course.teacherName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-300">Créneau :</span>
                  <span className="text-slate-200 font-mono">{course.scheduleDay} ({course.scheduleTime})</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
