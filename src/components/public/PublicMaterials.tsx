import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  FolderOpen,
  FileText,
  ExternalLink,
  Download,
  Search,
  BookOpen,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Video,
} from 'lucide-react';

export const PublicMaterials: React.FC = () => {
  const { documents, zoomConfig, t } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = [
    { id: 'ALL', label: 'Tous les Documents' },
    { id: 'Général', label: 'Règlement & Syllabus' },
    { id: 'Théologie', label: 'Théologie Systématique' },
    { id: 'Herméneutique', label: 'Herméneutique Biblique' },
    { id: 'Ministère Pratique', label: 'Ministère & Leadership' },
  ];

  const filteredDocs = documents.filter((doc) => {
    const matchesCategory =
      selectedCategory === 'ALL' || doc.category === selectedCategory;
    const matchesSearch =
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (doc.contentSnippet &&
        doc.contentSnippet.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-12 py-10">
      {/* Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-xs font-bold text-amber-300">
          <FolderOpen className="h-4 w-4" />
          <span>ACCÈS LIBRE AUX ÉTUDIANTS ET AUDITEURS</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-100 tracking-tight">
          Supports Pédagogiques & Espace Documentaire
        </h1>
        <p className="max-w-3xl mx-auto text-base text-slate-400">
          Consultez et téléchargez l’ensemble des fascicules officiels, syllabi académiques, guides d'exégèse et notes de cours directement sur le dossier partagé Google Drive officiel de ZRBC Europe.
        </p>
      </section>

      {/* Main Google Drive Direct Access Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border-2 border-amber-500/40 bg-gradient-to-r from-slate-900 via-amber-950/30 to-slate-900 p-8 sm:p-12 shadow-2xl">
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="space-y-4 max-w-2xl">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20">
                  <FolderOpen className="h-8 w-8" />
                </div>
                <div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100">
                    Dossier Google Drive Officiel 2026
                  </h2>
                  <p className="text-sm text-amber-400/90 font-medium">
                    Répertoire Cloud Partagé • Accessible sans barrière de mot de passe
                  </p>
                </div>
              </div>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                Retrouvez l’arborescence complète des supports de cours : manuels PDF en haute résolution, présentations PowerPoint/Keynote des professeurs, formulaires d'évaluation et enregistrements des sessions passées.
              </p>
              <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-300">
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  Mises à jour hebdomadaires
                </span>
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  Téléchargement direct PDF
                </span>
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  Audio & Vidéos de révision
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-3 flex-shrink-0 w-full md:w-auto">
              <a
                href={zoomConfig.driveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-3 w-full sm:w-auto px-7 py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-sm sm:text-base shadow-xl shadow-amber-500/30 transition-all transform hover:-translate-y-0.5"
              >
                <FolderOpen className="h-5 w-5" />
                <span>MATÉRIEL D&apos;ÉTUDE (DRIVE)</span>
                <ExternalLink className="h-4 w-4" />
              </a>
              <a
                href={zoomConfig.recordingsDriveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2.5 w-full sm:w-auto px-7 py-3 rounded-2xl border border-purple-500/40 bg-purple-500/15 hover:bg-purple-500/25 text-purple-200 font-bold text-xs sm:text-sm transition-all"
              >
                <Video className="h-4 w-4 text-purple-300" />
                <span>ENREGISTREMENTS DES LEÇONS</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Filter and Search Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un cours, fascicule..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-800 bg-slate-900 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>
        </div>
      </section>

      {/* Document Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDocs.map((doc) => (
            <div
              key={doc.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-6 hover:border-amber-500/40 hover:bg-slate-900 transition-all shadow-xl group"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-[11px] font-bold text-amber-300">
                    {doc.category}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">
                    {doc.fileSize}
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-base text-slate-100 group-hover:text-amber-300 transition-colors">
                    {doc.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-2 line-clamp-3 leading-relaxed">
                    {doc.contentSnippet}
                  </p>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-800/80 mt-6 flex items-center justify-between">
                <div className="text-[11px] text-slate-400">
                  <span>Mis à jour le {doc.updatedAt}</span>
                </div>
                <a
                  href={zoomConfig.driveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-xs font-bold text-slate-200 transition-all"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Consulter</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Audio & Video Recordings Notice */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400">
              <Video className="h-6 w-6" />
            </div>
            <div>
              <h4 className="font-bold text-slate-200 text-sm">
                Enregistrements des Cours en Direct
              </h4>
              <p className="text-xs text-slate-400">
                Toutes les sessions Zoom sont enregistrées et téléversées sur le Google Drive officiel sous 24 heures pour les révisions.
              </p>
            </div>
          </div>
          <a
            href={zoomConfig.recordingsDriveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2.5 rounded-xl border border-purple-500/40 bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 text-xs font-bold transition-colors whitespace-nowrap inline-flex items-center gap-2"
          >
            <span>Accéder aux Enregistrements</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </section>
    </div>
  );
};
