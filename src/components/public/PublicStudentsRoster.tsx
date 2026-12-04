import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { Student } from '../../types';
import {
  Search,
  Download,
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertCircle,
  Lock,
  Globe2,
  UserCheck,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  ArrowRight,
  Shield,
} from 'lucide-react';

const COUNTRY_FALLBACK: Record<string, { flag: string; name: string }> = {
  IT: { flag: '🇮🇹', name: 'Italie (Siège)' },
  BE: { flag: '🇧🇪', name: 'Belgique' },
  DE: { flag: '🇩🇪', name: 'Allemagne' },
  FR: { flag: '🇫🇷', name: 'France' },
  FI: { flag: '🇫🇮', name: 'Finlande' },
  NL: { flag: '🇳🇱', name: 'Pays-Bas' },
  RU: { flag: '🇷🇺', name: 'Russie' },
  PT: { flag: '🇵🇹', name: 'Portugal' },
  CH: { flag: '🇨🇭', name: 'Suisse' },
  SE: { flag: '🇸🇪', name: 'Suède' },
  CZ: { flag: '🇨🇿', name: 'Rép. Tchèque' },
  GB: { flag: '🇬🇧', name: 'Angleterre (UK)' },
  KE: { flag: '🇰🇪', name: 'Kenya' },
  DK: { flag: '🇩🇰', name: 'Danemark' },
  ES: { flag: '🇪🇸', name: 'Espagne' },
  EE: { flag: '🇪🇪', name: 'Estonie' },
  IE: { flag: '🇮🇪', name: 'Irlande' },
  PL: { flag: '🇵🇱', name: 'Pologne' },
  BW: { flag: '🇧🇼', name: 'Botswana' },
  CM: { flag: '🇨🇲', name: 'Cameroun' },
  GH: { flag: '🇬🇭', name: 'Ghana' },
  UA: { flag: '🇺🇦', name: 'Ukraine' },
  UG: { flag: '🇺🇬', name: 'Ouganda' },
};

const PAGE_SIZE = 50;

interface PublicStudentsRosterProps {
  onOpenAuthModal?: () => void;
}

export const PublicStudentsRoster: React.FC<PublicStudentsRosterProps> = ({ onOpenAuthModal }) => {
  const { allStudents, countries, currentUser, totalCohortCount, cohortKpis } = useApp();
  const [selectedCountry, setSelectedCountry] = useState<string>('ALL');
  const [paymentFilter, setPaymentFilter] = useState<string>('ALL');
  const [obiettivoFilter, setObiettivoFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const isVisitor = !currentUser;
  const isStudent = currentUser?.role === 'student';
  const isCoordinator = currentUser?.role === 'country_coordinator';
  const isFullAdmin = !!currentUser && !isStudent && !isCoordinator;

  const effectiveCountryFilter = isCoordinator && currentUser?.countryId
    ? currentUser.countryId
    : selectedCountry;

  const countryInfo = (code: string) => {
    const found = countries.find((c) => c.id === code);
    const fb = COUNTRY_FALLBACK[code];
    return {
      flag: found?.flag || fb?.flag || '🌐',
      name: found?.name || fb?.name || code,
    };
  };

  const stats = useMemo(() => {
    if (isCoordinator || isFullAdmin) {
      const total = allStudents.length;
      const confirmed = allStudents.filter((s) => s.admissionStatus === 'confirmed').length;
      const paid = allStudents.filter((s) => s.paymentStatus === 'paid').length;
      const partial = allStudents.filter((s) => s.paymentStatus === 'partial').length;
      const pending = allStudents.filter((s) => s.paymentStatus === 'pending').length;
      const diploma = allStudents.filter((s) => (s.obiettivo || '').toLowerCase() === 'diploma').length;
      const bachelor = allStudents.filter((s) => (s.obiettivo || '').toLowerCase() === 'bachelor').length;
      return { total, confirmed, paid, partial, pending, diploma, bachelor };
    }
    return {
      total: totalCohortCount,
      confirmed: cohortKpis.confirmedStudents,
      paid: cohortKpis.paidCount,
      partial: cohortKpis.partialCount,
      pending: cohortKpis.pendingCount,
      diploma: cohortKpis.diplomaCount,
      bachelor: cohortKpis.bachelorCount,
    };
  }, [isCoordinator, isFullAdmin, allStudents, totalCohortCount, cohortKpis]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allStudents.filter((student) => {
      if (effectiveCountryFilter !== 'ALL' && student.countryId !== effectiveCountryFilter) return false;
      if (paymentFilter !== 'ALL') {
        if (paymentFilter === 'paid' && student.paymentStatus !== 'paid') return false;
        if (paymentFilter === 'partial' && student.paymentStatus !== 'partial') return false;
        if (paymentFilter === 'pending' && student.paymentStatus !== 'pending') return false;
        if (paymentFilter === 'withdrawn' && student.admissionStatus !== 'withdrawn') return false;
      }
      if (obiettivoFilter !== 'ALL') {
        if (obiettivoFilter === 'NONE' && (student.obiettivo || '') !== '') return false;
        if (obiettivoFilter !== 'NONE' && (student.obiettivo || '').toLowerCase() !== obiettivoFilter.toLowerCase()) {
          return false;
        }
      }
      if (!q) return true;
      return (
        (student.fullName || `${student.firstName} ${student.lastName}`).toLowerCase().includes(q) ||
        student.id.toLowerCase().includes(q) ||
        (student.email || '').toLowerCase().includes(q) ||
        (student.phone || '').toLowerCase().includes(q) ||
        (student.churchAffiliation || '').toLowerCase().includes(q) ||
        (student.pastor || '').toLowerCase().includes(q) ||
        (student.comments || '').toLowerCase().includes(q)
      );
    });
  }, [allStudents, effectiveCountryFilter, paymentFilter, obiettivoFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedStudents = filteredStudents.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleCountryChange = (cid: string) => {
    if (isCoordinator) return;
    setSelectedCountry(cid);
    setCurrentPage(1);
  };

  const exportCSV = () => {
    if (!isCoordinator && !isFullAdmin) return;
    const headers = [
      'Matricule',
      'Nom Complet',
      'Pays',
      'Code Pays',
      'Obiettivo',
      'Email',
      'Téléphone',
      'Confirmation Email',
      'Paiement Brut',
      'Statut Paiement',
      'Montant Versé (€)',
      'Statut Admission',
      'Église',
      'Pasteur',
      'Commentaires',
    ];

    const rows = filteredStudents.map((s) => [
      s.id,
      `"${(s.fullName || `${s.firstName} ${s.lastName}`).replace(/"/g, '""')}"`,
      `"${countryInfo(s.countryId).name.replace(/"/g, '""')}"`,
      s.countryId,
      s.obiettivo || '',
      s.email || '',
      `"${(s.phone || '').replace(/"/g, '""')}"`,
      s.emailConfirmation || '',
      s.paymentRawStatus || '',
      s.paymentStatus,
      s.amountPaid,
      s.admissionStatus,
      `"${(s.churchAffiliation || '').replace(/"/g, '""')}"`,
      `"${(s.pastor || '').replace(/"/g, '""')}"`,
      `"${(s.comments || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(';'), ...rows.map((e) => e.join(';'))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `ZRBC_Europe_Etudiants_${effectiveCountryFilter}_2026.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const ownStudentRecord = isStudent ? allStudents[0] : null;

  return (
    <div className="space-y-10 py-10">
      {/* Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-bold text-emerald-300">
          <ShieldCheck className="h-4 w-4" />
          <span>PROMOTION 2026 • REGISTRE PROTÉGÉ RGPD</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-100 tracking-tight">
          {isCoordinator && currentUser?.countryId
            ? `Registre National — ${countryInfo(currentUser.countryId).name}`
            : `Promotion Européenne 2026 (${totalCohortCount} Inscrits)`}
        </h1>
        <p className="max-w-3xl mx-auto text-sm sm:text-base text-slate-400">
          {isVisitor
            ? `Statistiques consolidées sur ${countries.length} pays & territoires. Conformément au RGPD, les données nominatives des étudiants sont strictement réservées aux comptes authentifiés selon leur périmètre.`
            : isStudent
            ? `Accès personnel RGPD : vous visualisez exclusivement les données statistiques globales et votre propre dossier individuel (${currentUser.username || currentUser.id}).`
            : isCoordinator
            ? `Périmètre Coordonateur National (${currentUser.countryId}) : accès limité aux ${stats.total} étudiants rattachés à votre pays.`
            : `Accès Secrétariat Général : registre complet des ${totalCohortCount} étudiants répartis sur ${countries.length} pays & territoires.`}
        </p>
      </section>

      {/* Administrative KPIs Ribbon (Aggregated or Role-Scoped) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <div className="text-[11px] font-bold text-slate-400 uppercase">
              {isCoordinator ? 'Total Pays' : 'Total Cohorte'}
            </div>
            <div className="text-2xl font-black text-slate-100 mt-1">{stats.total}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              {isCoordinator && currentUser?.countryId ? currentUser.countryId : `${countries.length} pays`}
            </div>
          </div>
          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-950/20 p-4">
            <div className="text-[11px] font-bold text-emerald-300 uppercase">Confirmés</div>
            <div className="text-2xl font-black text-emerald-400 mt-1">{stats.confirmed}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Email / Versement</div>
          </div>
          <div className="rounded-2xl border border-amber-500/20 bg-amber-950/20 p-4">
            <div className="text-[11px] font-bold text-amber-300 uppercase">Pleinement inscrits</div>
            <div className="text-2xl font-black text-amber-400 mt-1">{stats.paid}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">120 € réglés</div>
          </div>
          <div className="rounded-2xl border border-blue-500/20 bg-blue-950/20 p-4">
            <div className="text-[11px] font-bold text-blue-300 uppercase">Par Tranches</div>
            <div className="text-2xl font-black text-blue-400 mt-1">{stats.partial}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Oct / Nov / Déc</div>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <div className="text-[11px] font-bold text-slate-400 uppercase">En attente</div>
            <div className="text-2xl font-black text-slate-300 mt-1">{stats.pending}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">À régulariser</div>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <div className="text-[11px] font-bold text-slate-400 uppercase">Programmes</div>
            <div className="text-sm font-black text-slate-100 mt-1.5">
              {stats.diploma} <span className="text-xs font-normal text-slate-400">Diploma</span>
            </div>
            <div className="text-sm font-black text-amber-400">
              {stats.bachelor} <span className="text-xs font-normal text-slate-400">Bachelor</span>
            </div>
          </div>
        </div>
      </section>

      {/* Public Countries Statistical Grid (Non-Nominative, Zero PII) */}
      {(isVisitor || isStudent || isFullAdmin) && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black uppercase tracking-wider text-amber-400 flex items-center gap-2">
              <Globe2 className="h-4 w-4" />
              <span>Répartition Statistique par Pays ({countries.length} territoires)</span>
            </h2>
            <span className="text-[11px] text-slate-400">Données agrégées publiques (RGPD)</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            {(isFullAdmin ? countries.slice(0, 12) : countries).map((c) => {
              const clickable = isFullAdmin;
              const isSelected = selectedCountry === c.id;
              return (
                <div
                  key={c.id}
                  onClick={clickable ? () => handleCountryChange(isSelected ? 'ALL' : c.id) : undefined}
                  className={`rounded-2xl border p-3.5 text-left transition-all ${
                    clickable ? 'cursor-pointer' : ''
                  } ${
                    isSelected
                      ? 'border-amber-500 bg-amber-500/10 shadow-lg shadow-amber-500/15'
                      : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xl">{c.flag || countryInfo(c.id).flag}</span>
                    <span className="font-mono text-[10px] font-bold text-slate-400">{c.id}</span>
                  </div>
                  <div className="text-xs font-bold text-slate-200 mt-1.5 truncate">{c.name}</div>
                  <div className="text-base font-black text-amber-400 mt-0.5">
                    {c.studentsCount}{' '}
                    <span className="text-[10px] font-normal text-slate-400">inscrits</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* VISITOR VIEW: RGPD Protection Card (No Individual Records Exposed) */}
      {isVisitor && (
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-amber-500/30 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 p-8 sm:p-10 shadow-2xl space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="h-14 w-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                <Lock className="h-7 w-7" />
              </div>
              <div>
                <div className="text-xs font-black uppercase tracking-wider text-amber-400">
                  Protection des Données Personnelles (RGPD)
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-100 mt-1">
                  Accès Restreint au Registre Nominatif
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
                  Afin de protéger la confidentialité des {totalCohortCount} étudiants inscrits (noms, courriels, numéros de téléphone et situation financière), la consultation nominative du registre exige une authentification.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-1.5">
                <div className="font-bold text-amber-300 flex items-center gap-1.5">
                  <UserCheck className="h-4 w-4" />
                  <span>Étudiant</span>
                </div>
                <p className="text-slate-400 leading-relaxed">
                  Connexion avec votre identifiant <code className="text-amber-300 font-mono">ZRBC-PAYS-NNN</code> : accès exclusif à votre espace et dossier personnel.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-1.5">
                <div className="font-bold text-cyan-300 flex items-center gap-1.5">
                  <Globe2 className="h-4 w-4" />
                  <span>Coordonateur National</span>
                </div>
                <p className="text-slate-400 leading-relaxed">
                  Connexion avec <code className="text-cyan-300 font-mono">ZRBC-PAYS-NC</code> (ex : <code className="text-cyan-300 font-mono">ZRBC-FR-NC</code>) : accès aux étudiants de votre pays uniquement.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-1.5">
                <div className="font-bold text-emerald-300 flex items-center gap-1.5">
                  <Shield className="h-4 w-4" />
                  <span>Secrétariat Général</span>
                </div>
                <p className="text-slate-400 leading-relaxed">
                  Connexion avec <code className="text-emerald-300 font-mono">ZRBC-Root</code> : accès complet à la base européenne des 23 pays et gestion administrative.
                </p>
              </div>
            </div>

            <div className="pt-2 flex justify-center">
              <button
                onClick={onOpenAuthModal}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs sm:text-sm shadow-lg shadow-amber-500/20 transition-all"
              >
                <Lock className="h-4 w-4" />
                <span>SE CONNECTER POUR ACCÉDER À MON PÉRIMÈTRE</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* STUDENT VIEW: Personal Dossier Card Only */}
      {isStudent && ownStudentRecord && (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-emerald-500/30 bg-slate-900/90 p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                  Accès Personnel RGPD • Dossier Individuel
                </span>
                <h2 className="text-xl font-black text-slate-100 mt-1">
                  {ownStudentRecord.fullName || `${ownStudentRecord.firstName} ${ownStudentRecord.lastName}`}
                </h2>
              </div>
              <span className="font-mono font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-xl text-xs">
                {ownStudentRecord.id}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
                <span className="text-slate-400 block">Pays & Centre</span>
                <span className="font-bold text-slate-100">
                  {countryInfo(ownStudentRecord.countryId).flag} {countryInfo(ownStudentRecord.countryId).name}
                </span>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
                <span className="text-slate-400 block">Statut Financier (120 €)</span>
                <span className="font-bold text-amber-400">
                  {ownStudentRecord.amountPaid >= 120
                    ? `Pleinement inscrit (${ownStudentRecord.amountPaid} €)`
                    : `${ownStudentRecord.amountPaid} € / 120 € réglés`}
                </span>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
                <span className="text-slate-400 block">Programme</span>
                <span className="font-bold text-slate-100">{ownStudentRecord.obiettivo || 'Standard'}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                onClick={() => setSelectedStudent(ownStudentRecord)}
                className="px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 transition-colors"
              >
                Voir la fiche complète
              </button>
              <button
                onClick={onOpenAuthModal}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black transition-colors"
              >
                Ouvrir Mon Espace Personnel
              </button>
            </div>
          </div>
        </section>
      )}

      {/* COORDINATOR & FULL ADMIN VIEW: Scoped Student Roster Table */}
      {(isCoordinator || isFullAdmin) && (
        <>
          {isCoordinator && currentUser?.countryId && (
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="rounded-2xl border border-cyan-500/30 bg-cyan-950/20 px-5 py-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5 text-cyan-200">
                  <ShieldCheck className="h-5 w-5 text-cyan-400 shrink-0" />
                  <span>
                    <strong>Périmètre Coordonateur National ({currentUser.countryId}) :</strong> Affichage exclusif des <strong>{allStudents.length}</strong> étudiants inscrits dans votre pays (conformité RGPD).
                  </span>
                </div>
                <button
                  onClick={onOpenAuthModal}
                  className="px-3.5 py-1.5 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-200 hover:bg-cyan-500/30 font-bold"
                >
                  Tableau de bord Coordinateur
                </button>
              </div>
            </section>
          )}

          {/* Controls Bar */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 sm:p-6 space-y-4 shadow-xl">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Nom, matricule ZRBC, église, pasteur..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-700 bg-slate-950 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                {/* Country Select (locked for Coordinator) */}
                <div>
                  {isCoordinator && currentUser?.countryId ? (
                    <div className="w-full px-3.5 py-2.5 rounded-xl border border-cyan-500/30 bg-slate-950 text-xs font-bold text-cyan-300 flex items-center justify-between">
                      <span>
                        {countryInfo(currentUser.countryId).flag} {countryInfo(currentUser.countryId).name}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">Verrouillé</span>
                    </div>
                  ) : (
                    <select
                      value={selectedCountry}
                      onChange={(e) => handleCountryChange(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-950 text-xs font-semibold text-slate-100 focus:outline-none focus:border-amber-500"
                    >
                      <option value="ALL">Tous les pays ({allStudents.length})</option>
                      {countries.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.flag || ''} {c.name} ({c.studentsCount})
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {/* Payment Status Filter */}
                <div>
                  <select
                    value={paymentFilter}
                    onChange={(e) => {
                      setPaymentFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-950 text-xs font-semibold text-slate-100 focus:outline-none focus:border-amber-500"
                  >
                    <option value="ALL">Toutes situations administratives</option>
                    <option value="paid">Pleinement inscrit — 120 € réglés ({stats.paid})</option>
                    <option value="partial">Par tranches — Oct / Nov / Déc ({stats.partial})</option>
                    <option value="pending">En attente de règlement ({stats.pending})</option>
                    <option value="withdrawn">Désistement / Will not joined</option>
                  </select>
                </div>

                {/* Obiettivo & Export */}
                <div className="flex items-center gap-2">
                  <select
                    value={obiettivoFilter}
                    onChange={(e) => {
                      setObiettivoFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="flex-1 px-3 py-2.5 rounded-xl border border-slate-700 bg-slate-950 text-xs font-semibold text-slate-100 focus:outline-none focus:border-amber-500"
                  >
                    <option value="ALL">Tout objectif ({allStudents.length})</option>
                    <option value="Diploma">Diploma ({stats.diploma})</option>
                    <option value="Bachelor">Bachelor ({stats.bachelor})</option>
                    <option value="NONE">Non spécifié</option>
                  </select>

                  <button
                    onClick={exportCSV}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 transition-colors whitespace-nowrap"
                    title="Exporter la sélection filtrée en CSV"
                  >
                    <Download className="h-4 w-4 text-amber-400" />
                    <span>CSV</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 pt-1">
                <span>
                  Affichage de <strong className="text-slate-200">{filteredStudents.length}</strong> étudiant{filteredStudents.length > 1 ? 's' : ''} sur {allStudents.length}
                </span>
                {(selectedCountry !== 'ALL' || paymentFilter !== 'ALL' || obiettivoFilter !== 'ALL' || searchQuery) && (
                  <button
                    onClick={() => {
                      setSelectedCountry('ALL');
                      setPaymentFilter('ALL');
                      setObiettivoFilter('ALL');
                      setSearchQuery('');
                      setCurrentPage(1);
                    }}
                    className="text-amber-400 hover:text-amber-300 font-semibold underline"
                  >
                    Réinitialiser les filtres
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Roster Table */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden shadow-2xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-300">
                  <thead className="border-b border-slate-800 bg-slate-950/80 text-[11px] font-black uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-5 py-4">Identifiant</th>
                      <th className="px-5 py-4">Étudiant & Contact</th>
                      <th className="px-5 py-4">Pays & Objectif</th>
                      <th className="px-5 py-4">Confirmation</th>
                      <th className="px-5 py-4">Situation Financière</th>
                      <th className="px-5 py-4">Observations / Notes</th>
                      <th className="px-5 py-4 text-right">Dossier</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {paginatedStudents.map((student) => {
                      const country = countryInfo(student.countryId);
                      return (
                        <tr
                          key={student.id}
                          className="hover:bg-slate-800/40 transition-colors cursor-pointer group"
                          onClick={() => setSelectedStudent(student)}
                        >
                          <td className="px-5 py-3.5 whitespace-nowrap">
                            <span className="font-mono font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-lg text-xs">
                              {student.id}
                            </span>
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="font-bold text-slate-100 group-hover:text-amber-300 transition-colors">
                              {student.fullName || `${student.firstName} ${student.lastName}`}
                            </div>
                            <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                              {student.email || student.phone || 'Contact via secrétariat'}
                            </div>
                          </td>
                          <td className="px-5 py-3.5 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <span className="text-base">{country.flag}</span>
                              <span className="font-medium text-slate-200 text-xs">
                                {country.name}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-400 mt-0.5">
                              {student.obiettivo ? (
                                <span className="inline-block px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 font-semibold text-[10px]">
                                  {student.obiettivo}
                                </span>
                              ) : (
                                <span className="text-slate-500">Parcours standard</span>
                              )}
                            </div>
                          </td>
                          <td className="px-5 py-3.5 whitespace-nowrap">
                            {student.admissionStatus === 'withdrawn' ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-500/10 border border-rose-500/30 text-rose-300 text-[11px] font-bold">
                                <AlertCircle className="h-3 w-3" />
                                Désistement
                              </span>
                            ) : student.emailConfirmation ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[11px] font-bold">
                                <CheckCircle2 className="h-3 w-3" />
                                {student.emailConfirmation}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-800 text-slate-400 text-[11px]">
                                <Clock className="h-3 w-3" />
                                Non confirmé
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-3.5 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <span
                                className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                                  student.paymentStatus === 'paid'
                                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                    : student.paymentStatus === 'partial'
                                    ? 'bg-blue-500/15 text-blue-300 border border-blue-500/30'
                                    : 'bg-slate-800 text-slate-400'
                                }`}
                              >
                                {student.amountPaid >= 120 || student.paymentStatus === 'paid'
                                  ? 'Pleinement inscrit'
                                  : student.paymentRawStatus || 'En attente'}
                              </span>
                              <span className="text-xs font-mono text-slate-300">
                                {student.amountPaid} €
                              </span>
                            </div>
                            <div className="flex items-center gap-1 mt-1.5">
                              <span className={`h-1.5 w-4 rounded-full ${student.tranche1 ? 'bg-emerald-400' : 'bg-slate-700'}`} title="Tranche 1 — Octobre (~40 €)" />
                              <span className={`h-1.5 w-4 rounded-full ${student.tranche2 ? 'bg-emerald-400' : 'bg-slate-700'}`} title="Tranche 2 — Novembre (~40 €)" />
                              <span className={`h-1.5 w-4 rounded-full ${student.tranche3 ? 'bg-emerald-400' : 'bg-slate-700'}`} title="Tranche 3 — Décembre (~40 €)" />
                            </div>
                          </td>
                          <td className="px-5 py-3.5 max-w-xs">
                            {student.comments ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300 bg-amber-500/10 border border-amber-500/25 px-2.5 py-1 rounded-md">
                                <MessageSquare className="h-3 w-3 shrink-0" />
                                <span className="truncate max-w-[180px]" title={student.comments}>
                                  {student.comments}
                                </span>
                              </span>
                            ) : (
                              <span className="text-[11px] text-slate-500 truncate block max-w-[180px]" title={student.churchAffiliation}>
                                {student.churchAffiliation || '—'}
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-3.5 text-right whitespace-nowrap">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedStudent(student);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-xs font-bold text-slate-200 transition-all"
                            >
                              Dossier
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {paginatedStudents.length === 0 && (
                      <tr>
                        <td colSpan={7} className="px-6 py-12 text-center text-sm text-slate-400">
                          Aucun étudiant ne correspond à vos critères de recherche.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="border-t border-slate-800 bg-slate-950/70 px-6 py-4 flex items-center justify-between text-xs text-slate-400">
                  <span>
                    Page <strong className="text-slate-200">{safePage}</strong> sur {totalPages} ({filteredStudents.length} dossiers)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      disabled={safePage <= 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-slate-200 font-bold"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Précédent
                    </button>
                    <button
                      disabled={safePage >= totalPages}
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-slate-200 font-bold"
                    >
                      Suivant
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        </>
      )}

      {/* Enriched Student Dossier Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
            <div className="bg-gradient-to-r from-amber-600 to-amber-500 p-6 text-slate-950 sticky top-0 z-10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-950 text-amber-400 font-mono font-bold text-xs">
                    {selectedStudent.id}
                  </span>
                  {selectedStudent.obiettivo && (
                    <span className="px-2.5 py-1 rounded-lg bg-slate-950/15 text-slate-950 font-bold text-xs">
                      {selectedStudent.obiettivo}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => setSelectedStudent(null)}
                  className="rounded-lg bg-slate-950/20 hover:bg-slate-950/40 px-2.5 py-1 text-slate-950 font-bold transition-colors"
                >
                  ✕
                </button>
              </div>
              <h3 className="text-xl sm:text-2xl font-black mt-3">
                {selectedStudent.fullName || `${selectedStudent.firstName} ${selectedStudent.lastName}`}
              </h3>
              <p className="text-xs font-semibold text-slate-900/80 mt-1 flex items-center gap-1.5">
                <span>{countryInfo(selectedStudent.countryId).flag}</span>
                <span>{countryInfo(selectedStudent.countryId).name}</span>
                <span>•</span>
                <span>{selectedStudent.localCentre}</span>
              </p>
            </div>

            <div className="p-6 space-y-6 text-xs text-slate-300">
              {/* Administrative & Financial Status */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 space-y-3">
                <div className="text-[11px] font-black uppercase tracking-wider text-amber-400">
                  Situation Administrative &amp; Financière
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <span className="text-slate-400 block">Statut du dossier</span>
                    <span className={`font-bold ${
                      selectedStudent.admissionStatus === 'withdrawn'
                        ? 'text-rose-400'
                        : selectedStudent.admissionStatus === 'confirmed'
                        ? 'text-emerald-400'
                        : 'text-amber-300'
                    }`}>
                      {selectedStudent.admissionStatus === 'withdrawn'
                        ? 'Désistement (Will not joined)'
                        : selectedStudent.admissionStatus === 'confirmed'
                        ? 'Confirmé (Promotion 2026)'
                        : 'En attente de confirmation'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Confirmation reçue par e-mail</span>
                    <span className="font-bold text-slate-100">
                      {selectedStudent.emailConfirmation || 'Non renseignée'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Frais d&apos;inscription (120 €)</span>
                    <span className="font-bold text-amber-400">
                      {selectedStudent.amountPaid >= 120 || selectedStudent.paymentStatus === 'paid'
                        ? `Pleinement inscrit (${selectedStudent.amountPaid} € / ${selectedStudent.feeAmount || 120} €)`
                        : `${selectedStudent.paymentRawStatus || 'En attente'} (${selectedStudent.amountPaid} € / ${selectedStudent.feeAmount || 120} €)`}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Date d’inscription</span>
                    <span className="font-mono text-slate-200">{selectedStudent.registrationDate}</span>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/80 text-[11px]">
                  <div className={`rounded-lg px-2.5 py-1.5 border ${selectedStudent.tranche1 ? 'border-emerald-700/60 bg-emerald-950/30 text-emerald-300' : 'border-slate-800 bg-slate-900 text-slate-400'}`}>
                    <span className="font-bold block">1ère (Octobre)</span>
                    <span>{selectedStudent.tranche1 ? '✓ Réglée (~40 €)' : 'En attente (~40 €)'}</span>
                  </div>
                  <div className={`rounded-lg px-2.5 py-1.5 border ${selectedStudent.tranche2 ? 'border-emerald-700/60 bg-emerald-950/30 text-emerald-300' : 'border-slate-800 bg-slate-900 text-slate-400'}`}>
                    <span className="font-bold block">2ème (Novembre)</span>
                    <span>{selectedStudent.tranche2 ? '✓ Réglée (~40 €)' : 'En attente (~40 €)'}</span>
                  </div>
                  <div className={`rounded-lg px-2.5 py-1.5 border ${selectedStudent.tranche3 ? 'border-emerald-700/60 bg-emerald-950/30 text-emerald-300' : 'border-slate-800 bg-slate-900 text-slate-400'}`}>
                    <span className="font-bold block">3ème (Décembre)</span>
                    <span>{selectedStudent.tranche3 ? '✓ Réglée (~40 €)' : 'En attente (~40 €)'}</span>
                  </div>
                </div>
                {selectedStudent.comments && (
                  <div className="pt-2 border-t border-slate-800 text-amber-300 font-semibold">
                    Observation secrétariat : {selectedStudent.comments}
                  </div>
                )}
              </div>

              {/* Personal & Contact Info */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-3">
                <div className="text-[11px] font-black uppercase tracking-wider text-amber-400">
                  Coordonnées &amp; Identité
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <span className="text-slate-400 block">Courriel</span>
                    <span className="font-mono text-slate-100 break-all">{selectedStudent.email || 'Non renseigné'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Téléphone</span>
                    <span className="font-mono text-slate-100">{selectedStudent.phone || 'Non renseigné'}</span>
                  </div>
                  {selectedStudent.dateOfBirth && (
                    <div>
                      <span className="text-slate-400 block">Date de naissance</span>
                      <span className="text-slate-200">{selectedStudent.dateOfBirth}</span>
                    </div>
                  )}
                  {selectedStudent.nationality && (
                    <div>
                      <span className="text-slate-400 block">Nationalité</span>
                      <span className="text-slate-200">{selectedStudent.nationality}</span>
                    </div>
                  )}
                  {selectedStudent.occupation && (
                    <div>
                      <span className="text-slate-400 block">Profession / Occupation</span>
                      <span className="text-slate-200">{selectedStudent.occupation}</span>
                    </div>
                  )}
                  {selectedStudent.permanentAddress && (
                    <div className="sm:col-span-2">
                      <span className="text-slate-400 block">Adresse permanente</span>
                      <span className="text-slate-200">{selectedStudent.permanentAddress}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Church & Academic Background */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-3">
                <div className="text-[11px] font-black uppercase tracking-wider text-amber-400">
                  Parcours Ecclésial &amp; Académique
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <span className="text-slate-400 block">Église affiliée</span>
                    <span className="text-slate-100 font-semibold">{selectedStudent.churchAffiliation || '—'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Pasteur référent</span>
                    <span className="text-slate-100">{selectedStudent.pastor || '—'}</span>
                  </div>
                  {selectedStudent.ministryInvolvement && (
                    <div>
                      <span className="text-slate-400 block">Ministère actuel</span>
                      <span className="text-slate-200">{selectedStudent.ministryInvolvement}</span>
                    </div>
                  )}
                  {selectedStudent.educationalQualification && (
                    <div>
                      <span className="text-slate-400 block">Dernier diplôme / Niveau</span>
                      <span className="text-slate-200">
                        {selectedStudent.educationalQualification}
                        {selectedStudent.institution ? ` — ${selectedStudent.institution}` : ''}
                      </span>
                    </div>
                  )}
                  {selectedStudent.priorTrainingDetails && (
                    <div className="sm:col-span-2">
                      <span className="text-slate-400 block">Formation biblique antérieure</span>
                      <span className="text-slate-200">{selectedStudent.priorTrainingDetails}</span>
                    </div>
                  )}
                </div>
                {selectedStudent.motivation && (
                  <div className="pt-2 border-t border-slate-800">
                    <span className="text-slate-400 block mb-1">Motivation</span>
                    <p className="text-slate-300 leading-relaxed">{selectedStudent.motivation}</p>
                  </div>
                )}
              </div>

              <div className="rounded-xl bg-slate-950 p-3 text-[11px] text-slate-400 flex items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-amber-400 shrink-0" />
                  <span>
                    Identifiant de connexion : <strong className="text-slate-200 font-mono">{selectedStudent.id}</strong>
                  </span>
                </span>
                <span className="text-slate-500">Accès personnel protégé RGPD</span>
              </div>

              <button
                onClick={() => setSelectedStudent(null)}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold transition-colors"
              >
                Fermer le dossier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
