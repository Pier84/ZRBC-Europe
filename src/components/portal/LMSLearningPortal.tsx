import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Course, Session } from '../../types';
import {
  BookOpen,
  Video,
  FileText,
  PlayCircle,
  Calendar,
  Clock,
  ExternalLink,
  X,
  CheckCircle2,
  Users,
} from 'lucide-react';

export const LMSLearningPortal: React.FC = () => {
  const { courses, sessions, currentRole, currentUser, allStudents, zoomConfig, setIsChangePasswordOpen } = useApp();

  const [activeSessionModal, setActiveSessionModal] = useState<Session | null>(null);

  const isTeacher = currentRole === 'teacher';
  const isStudent = currentRole === 'student' || currentUser?.role === 'student';

  const currentStudent = allStudents.find(
    (s) =>
      s.id === currentUser?.id ||
      s.username === currentUser?.username ||
      s.username === currentUser?.id ||
      s.email.toLowerCase() === currentUser?.email?.toLowerCase()
  );

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Student Passport & Digital Credentials Banner */}
      {isStudent && (
        <div className="rounded-2xl border border-sky-500/30 bg-gradient-to-r from-slate-900 via-sky-950/20 to-slate-900 p-6 space-y-4 shadow-xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400 font-mono font-black text-sm shadow-inner">
                {currentStudent?.countryId || 'EU'}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-400 bg-amber-950/80 px-2.5 py-0.5 rounded border border-amber-800">
                    Compte Numérique Étudiant ZRBC Europe
                  </span>
                  {currentUser?.mustChangePassword ? (
                    <span className="text-[10px] font-bold text-amber-400 bg-amber-950 px-2 py-0.5 rounded border border-amber-800">
                      Mot de passe initial ("password")
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                      Mot de passe personnalisé ✓
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-black text-slate-100 mt-1">
                  {currentUser?.name || `${currentStudent?.firstName || ''} ${currentStudent?.lastName || ''}`}
                </h2>
                <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                  <span>Centre Local : <strong className="text-slate-200">{currentStudent?.localCentre || 'Siège Central ZRBC Milan'}</strong></span>
                  <span>•</span>
                  <span>Email : <code className="text-slate-300 font-mono">{currentUser?.email || currentStudent?.email}</code></span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-right">
                <span className="text-[10px] text-slate-400 uppercase font-mono block">Username / ID Connexion</span>
                <span className="text-sm font-mono font-black text-amber-400">
                  {currentUser?.username || currentUser?.id || currentStudent?.id}
                </span>
              </div>

              <button
                onClick={() => setIsChangePasswordOpen(true)}
                className="px-3.5 py-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-xs font-bold transition-all flex items-center gap-2 shadow-sm"
              >
                <Lock className="h-4 w-4" />
                <span>Modifier le mot de passe</span>
              </button>
            </div>
          </div>

          {/* Payment Tranches Follow-up Banner */}
          {currentStudent && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className={`p-3 rounded-xl border text-xs flex items-center justify-between ${
                currentStudent.tranche1
                  ? 'border-emerald-800/80 bg-emerald-950/30 text-emerald-200'
                  : 'border-slate-800 bg-slate-950/60 text-slate-400'
              }`}>
                <div>
                  <span className="text-[10px] uppercase font-bold block">1° Tranche (Octobre)</span>
                  <span className="font-semibold text-slate-200">~40 € (Échéance Oct.)</span>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  currentStudent.tranche1 ? 'bg-emerald-900 text-emerald-200' : 'bg-slate-800 text-slate-400'
                }`}>
                  {currentStudent.tranche1 ? '✓ Versée' : 'En attente'}
                </span>
              </div>

              <div className={`p-3 rounded-xl border text-xs flex items-center justify-between ${
                currentStudent.tranche2
                  ? 'border-emerald-800/80 bg-emerald-950/30 text-emerald-200'
                  : 'border-slate-800 bg-slate-950/60 text-slate-400'
              }`}>
                <div>
                  <span className="text-[10px] uppercase font-bold block">2° Tranche (Novembre)</span>
                  <span className="font-semibold text-slate-200">~40 € (Échéance Nov.)</span>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  currentStudent.tranche2 ? 'bg-emerald-900 text-emerald-200' : 'bg-slate-800 text-slate-400'
                }`}>
                  {currentStudent.tranche2 ? '✓ Versée' : 'En attente'}
                </span>
              </div>

              <div className={`p-3 rounded-xl border text-xs flex items-center justify-between ${
                currentStudent.tranche3
                  ? 'border-emerald-800/80 bg-emerald-950/30 text-emerald-200'
                  : 'border-slate-800 bg-slate-950/60 text-slate-400'
              }`}>
                <div>
                  <span className="text-[10px] uppercase font-bold block">3° Tranche (Décembre)</span>
                  <span className="font-semibold text-slate-200">~40 € (Total 120 €)</span>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  currentStudent.tranche3 ? 'bg-emerald-900 text-emerald-200' : 'bg-slate-800 text-slate-400'
                }`}>
                  {currentStudent.tranche3 ? '✓ Versée' : 'En attente'}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Header (Section 10 Mockup format) */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-400 bg-amber-950/80 px-2.5 py-0.5 rounded border border-amber-800">
              Section 10 • Learning Portal / LMS
            </span>
            <h1 className="text-2xl font-black text-slate-100 mt-1">
              {isTeacher ? 'TEACHER WORKSPACE' : 'MY LEARNING'}
            </h1>
            <p className="text-xs text-slate-400">European Academic Programme 2026 • Term 1</p>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <span className="text-[10px] text-slate-400 uppercase font-mono">Academic Progress</span>
              <div className="text-xl font-mono font-black text-amber-400">82%</div>
            </div>
            <div className="h-10 w-24 bg-slate-950 rounded-lg border border-slate-800 overflow-hidden relative p-1">
              <div className="h-full bg-amber-500 rounded" style={{ width: '82%' }}></div>
            </div>
          </div>
        </div>

        {/* Academic Period Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300 font-mono bg-slate-950 p-3 rounded-xl border border-slate-800">
          <div>
            Term Duration: <span className="text-amber-300 font-bold">14 September 2026 – 15 December 2026</span>
          </div>
          <div>
            Weekly Model: <span className="text-amber-300 font-bold">Mon 3h, Thu 3h, Sat 4h</span> (130 guided + 60 autonomous)
          </div>
        </div>
      </div>

      {/* Schedule & Live Classes (Exact format from PDF Section 10) */}
      <div className="space-y-6">
        <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
          <Calendar className="h-5 w-5 text-amber-400" />
          Weekly Class Sessions & Live Broadcasts
        </h2>

        {/* MONDAY */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-xs font-mono font-bold uppercase text-amber-400 bg-amber-950/80 px-2.5 py-1 rounded border border-amber-800">
              MONDAY • 18:30 – 21:30 CET (3 Hours)
            </span>
            <span className="text-xs text-slate-400">Introduction to Systematic Theology</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-100">THEO-101: Systematic Theology & Pneumatology</h3>
              <p className="text-xs text-slate-400">Faculty Lead: Dr. Michael Taylor • Session 1 & 2 Broadcast</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() =>
                  setActiveSessionModal({
                    id: 'SES-LIVE-MON',
                    courseId: 'THEO-101',
                    courseTitle: 'Introduction to Systematic Theology',
                    date: '2026-09-21',
                    dayOfWeek: 'Monday',
                    startTime: '18:30',
                    endTime: '21:30',
                    deliveryMode: 'central',
                    zoomLink: zoomConfig.meetingUrl,
                    zoomMeetingId: zoomConfig.meetingId,
                    status: 'live',
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-500 transition-colors shadow-md shadow-emerald-600/20"
              >
                <Video className="h-4 w-4" />
                <span>[JOIN LIVE CLASS]</span>
              </button>

              <a
                href={zoomConfig.driveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800 transition-colors"
              >
                <FileText className="h-4 w-4 text-amber-400" />
                <span>[COURSE MATERIAL]</span>
              </a>

              <a
                href={zoomConfig.recordingsDriveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800 transition-colors"
              >
                <PlayCircle className="h-4 w-4 text-amber-400" />
                <span>[AUTHORIZED RECORDING]</span>
              </a>
            </div>
          </div>
        </div>

        {/* THURSDAY */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-xs font-mono font-bold uppercase text-amber-400 bg-amber-950/80 px-2.5 py-1 rounded border border-amber-800">
              THURSDAY • 18:30 – 21:30 CET (3 Hours)
            </span>
            <span className="text-xs text-slate-400">Biblical Hermeneutics & Exposition</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-100">BIBL-102: Hermeneutical Principles & Exegesis</h3>
              <p className="text-xs text-slate-400">Faculty Lead: Prof. David Miller • Session 1 Exegetical Principles</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() =>
                  setActiveSessionModal({
                    id: 'SES-LIVE-THU',
                    courseId: 'BIBL-102',
                    courseTitle: 'Biblical Hermeneutics & Exposition',
                    date: '2026-09-24',
                    dayOfWeek: 'Thursday',
                    startTime: '18:30',
                    endTime: '21:30',
                    deliveryMode: 'central',
                    zoomLink: zoomConfig.meetingUrl,
                    zoomMeetingId: zoomConfig.meetingId,
                    status: 'upcoming',
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-500 transition-colors"
              >
                <Video className="h-4 w-4" />
                <span>[JOIN LIVE CLASS]</span>
              </button>

              <a
                href={zoomConfig.driveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800 transition-colors"
              >
                <FileText className="h-4 w-4 text-amber-400" />
                <span>[COURSE MATERIAL]</span>
              </a>
            </div>
          </div>
        </div>

        {/* SATURDAY */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-xs font-mono font-bold uppercase text-amber-400 bg-amber-950/80 px-2.5 py-1 rounded border border-amber-800">
              SATURDAY • 09:00 – 13:00 CET (4 Hours)
            </span>
            <span className="text-xs text-slate-400">Practical Ministry & Leadership</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-100">PRAC-103: Pastoral Ethics & Church Leadership</h3>
              <p className="text-xs text-slate-400">Faculty Lead: Bishop Njila Pierick • Practicum & Group Workshops</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() =>
                  setActiveSessionModal({
                    id: 'SES-LIVE-SAT',
                    courseId: 'PRAC-103',
                    courseTitle: 'Practical Ministry, Leadership & Ethics',
                    date: '2026-09-26',
                    dayOfWeek: 'Saturday',
                    startTime: '09:00',
                    endTime: '13:00',
                    deliveryMode: 'central',
                    zoomLink: zoomConfig.saturdayMeetingUrl,
                    zoomMeetingId: zoomConfig.saturdayMeetingId,
                    status: 'upcoming',
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-500 transition-colors"
              >
                <Video className="h-4 w-4" />
                <span>[JOIN LIVE CLASS]</span>
              </button>

              <a
                href={zoomConfig.driveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800 transition-colors"
              >
                <FileText className="h-4 w-4 text-amber-400" />
                <span>[COURSE MATERIAL]</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Zoom Modal Simulation */}
      {activeSessionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Video className="h-5 w-5 text-emerald-400" />
                <h3 className="text-base font-bold text-slate-100">Zoom Live Class Launcher</h3>
              </div>
              <button onClick={() => setActiveSessionModal(null)} className="text-slate-400 hover:text-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-300">
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-1">
                <div className="text-amber-400 font-bold">{activeSessionModal.courseTitle}</div>
                <div>Meeting ID: <code className="text-slate-100 font-mono font-bold">{activeSessionModal.zoomMeetingId}</code></div>
                <div>Schedule: {activeSessionModal.dayOfWeek} ({activeSessionModal.startTime} – {activeSessionModal.endTime} CET)</div>
              </div>

              <p className="text-slate-400 leading-relaxed">
                Click below to launch the official Zoom videoconferencing session. Attendance metadata will be automatically captured for central attendance registers.
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-slate-800">
              <button
                onClick={() => setActiveSessionModal(null)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-slate-700"
              >
                Cancel
              </button>
              <a
                href={activeSessionModal.zoomLink}
                target="_blank"
                rel="noreferrer"
                onClick={() => setActiveSessionModal(null)}
                className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 flex items-center gap-2"
              >
                <span>Launch Zoom Meeting</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
