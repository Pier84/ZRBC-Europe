import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Video, Copy, Check, ExternalLink, X, Shield, Clock, Calendar } from 'lucide-react';

interface ZoomModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ZoomModal: React.FC<ZoomModalProps> = ({ isOpen, onClose }) => {
  const { zoomConfig, totalCohortCount } = useApp();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-2xl rounded-2xl border border-amber-500/30 bg-slate-900 shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
        {/* Header Ribbon */}
        <div className="bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 px-6 py-4 flex items-center justify-between text-slate-950">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-slate-950 text-amber-400 shadow-md">
              <Video className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-base tracking-wide">
                SALLES DE COURS VIRTUELLES • ZOOM
              </h3>
              <p className="text-xs font-semibold text-slate-900/80">
                ZRBC Europe — Heure de Milan / Paris (CET)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-950/10 hover:bg-slate-950/20 text-slate-950 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Monday & Thursday Room */}
          <div className="rounded-2xl border border-amber-500/30 bg-slate-950/80 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold">
                  <Calendar className="h-3.5 w-3.5" />
                  Tous les Lundis & Jeudis
                </span>
                <span className="text-xs text-slate-400 font-mono flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-amber-400" />
                  18:30 – 21:30 CET
                </span>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                ID : <strong className="text-slate-100">{zoomConfig.meetingId}</strong>
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <a
                href={zoomConfig.meetingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 px-5 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-500/20 transition-all"
              >
                <Video className="h-4 w-4" />
                <span>Rejoindre Zoom (Lundis & Jeudis)</span>
                <ExternalLink className="h-4 w-4" />
              </a>

              <button
                onClick={() => handleCopy(zoomConfig.meetingUrl, 'weekday')}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors"
              >
                {copiedKey === 'weekday' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedKey === 'weekday' ? 'Lien copié' : 'Copier le lien'}</span>
              </button>
            </div>
          </div>

          {/* Saturday Room */}
          <div className="rounded-2xl border border-amber-500/30 bg-slate-950/80 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] font-bold">
                  <Calendar className="h-3.5 w-3.5" />
                  Tous les Samedis
                </span>
                <span className="text-xs text-slate-400 font-mono flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-amber-400" />
                  09:00 – 13:00 CET
                </span>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                ID : <strong className="text-slate-100">{zoomConfig.saturdayMeetingId}</strong>
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <a
                href={zoomConfig.saturdayMeetingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 px-5 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-500/20 transition-all"
              >
                <Video className="h-4 w-4" />
                <span>Rejoindre Zoom (Samedis)</span>
                <ExternalLink className="h-4 w-4" />
              </a>

              <button
                onClick={() => handleCopy(zoomConfig.saturdayMeetingUrl, 'saturday')}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors"
              >
                {copiedKey === 'saturday' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedKey === 'saturday' ? 'Lien copié' : 'Copier le lien'}</span>
              </button>
            </div>
          </div>

          {/* Google Drive Quick Links */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <a
              href={zoomConfig.driveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 hover:bg-slate-800 px-4 py-2.5 text-xs font-bold text-slate-200 transition-colors"
            >
              <span>Matériel d&apos;étude (Google Drive)</span>
              <ExternalLink className="h-3.5 w-3.5 text-amber-400" />
            </a>
            <a
              href={zoomConfig.recordingsDriveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-xl border border-purple-500/30 bg-purple-500/10 hover:bg-purple-500/20 px-4 py-2.5 text-xs font-bold text-purple-200 transition-colors"
            >
              <span>Enregistrements des leçons (Drive)</span>
              <ExternalLink className="h-3.5 w-3.5 text-purple-300" />
            </a>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-400 justify-center">
            <Shield className="h-3.5 w-3.5 text-amber-400" />
            <span>Accès réservé aux {totalCohortCount} étudiants inscrits et auditeurs certifiés ZRBC Europe.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
