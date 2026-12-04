import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { Student } from '../../types';
import {
  Shield,
  Video,
  FolderOpen,
  Lock,
  KeyRound,
  LogOut,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Download,
  CreditCard,
  Settings,
  GraduationCap,
  Globe2,
  Search,
  ShieldCheck,
} from 'lucide-react';

interface EspaceInscritsProps {
  onOpenZoomModal: () => void;
}

export const EspaceInscrits: React.FC<EspaceInscritsProps> = ({ onOpenZoomModal }) => {
  const {
    currentUser,
    setCurrentUser,
    logout,
    setIsChangePasswordOpen,
    allStudents,
    countries,
    totalCohortCount,
    updateStudentTranches,
    zoomConfig,
    updateZoomConfig,
    refreshBackendData,
  } = useApp();

  // Login form state
  const [loginTab, setLoginTab] = useState<'student' | 'coordinator' | 'secretariat'>('student');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Admin settings state
  const [isEditingZoom, setIsEditingZoom] = useState(false);
  const [editMeetingUrl, setEditMeetingUrl] = useState(zoomConfig.meetingUrl);
  const [editMeetingId, setEditMeetingId] = useState(zoomConfig.meetingId);
  const [editSaturdayMeetingUrl, setEditSaturdayMeetingUrl] = useState(zoomConfig.saturdayMeetingUrl);
  const [editSaturdayMeetingId, setEditSaturdayMeetingId] = useState(zoomConfig.saturdayMeetingId);
  const [editPasscode, setEditPasscode] = useState(zoomConfig.passcode);
  const [editDriveUrl, setEditDriveUrl] = useState(zoomConfig.driveUrl);
  const [editRecordingsDriveUrl, setEditRecordingsDriveUrl] = useState(zoomConfig.recordingsDriveUrl);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Coordinator / Admin search & edit state
  const [coordSearch, setCoordSearch] = useState('');
  const [coordPaymentFilter, setCoordPaymentFilter] = useState('ALL');
  const [adminSearch, setAdminSearch] = useState('');
  const [adminCountryFilter, setAdminCountryFilter] = useState('ALL');
  const [adminPage, setAdminPage] = useState(1);
  const [showCoordDirectory, setShowCoordDirectory] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [editT1, setEditT1] = useState(false);
  const [editT2, setEditT2] = useState(false);
  const [editT3, setEditT3] = useState(false);
  const [editAmountPaid, setEditAmountPaid] = useState<number>(0);
  const [editTerms, setEditTerms] = useState('');

  const studentProfile =
    allStudents.find(
      (s) =>
        s.id.toLowerCase() === currentUser?.username?.toLowerCase() ||
        s.id.toLowerCase() === currentUser?.id?.toLowerCase() ||
        (currentUser?.email && s.email && s.email.toLowerCase() === currentUser.email.toLowerCase())
    ) || (currentUser?.role === 'student' ? allStudents[0] : undefined);

  const coordinatorCountryMeta = useMemo(() => {
    if (!currentUser?.countryId) return null;
    return countries.find((c) => c.id === currentUser.countryId) || {
      id: currentUser.countryId,
      name: currentUser.countryId,
      flag: '🌍',
      studentsCount: allStudents.length,
    };
  }, [currentUser, countries, allStudents.length]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setIsSubmitting(true);

    try {
      const data = await api.auth.login(identifier.trim(), password);
      if (data.ok && data.user) {
        setCurrentUser(data.user);
        setPassword('');
        await refreshBackendData(data.user);
        if (data.user.mustChangePassword) {
          setIsChangePasswordOpen(true);
        }
      } else {
        setLoginError('Identifiant ou mot de passe incorrect.');
      }
    } catch (err: any) {
      setLoginError(err.message || 'Identifiant ou mot de passe incorrect.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveZoomSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateZoomConfig({
      meetingUrl: editMeetingUrl,
      meetingId: editMeetingId,
      saturdayMeetingUrl: editSaturdayMeetingUrl,
      saturdayMeetingId: editSaturdayMeetingId,
      passcode: editPasscode,
      driveUrl: editDriveUrl,
      recordingsDriveUrl: editRecordingsDriveUrl,
    });
    setIsEditingZoom(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const startEditStudent = (student: Student) => {
    setEditingStudentId(student.id);
    setEditT1(!!student.tranche1);
    setEditT2(!!student.tranche2);
    setEditT3(!!student.tranche3);
    setEditAmountPaid(student.amountPaid || 0);
    setEditTerms(student.paymentTerms || '');
  };

  const toggleEditTranche = (trancheNum: 1 | 2 | 3, checked: boolean) => {
    const nextT1 = trancheNum === 1 ? checked : editT1;
    const nextT2 = trancheNum === 2 ? checked : editT2;
    const nextT3 = trancheNum === 3 ? checked : editT3;
    setEditT1(nextT1);
    setEditT2(nextT2);
    setEditT3(nextT3);
    setEditAmountPaid((nextT1 ? 40 : 0) + (nextT2 ? 40 : 0) + (nextT3 ? 40 : 0));
  };

  const saveStudentTrancheChanges = (id: string) => {
    updateStudentTranches(id, editT1, editT2, editT3, editTerms, editAmountPaid);
    setEditingStudentId(null);
  };

  const exportCountryCSV = (rowsSource: Student[], code: string) => {
    const headers = [
      'Matricule',
      'Nom Complet',
      'Pays',
      'Obiettivo',
      'Email',
      'Téléphone',
      'Confirmation Email',
      'Statut Paiement',
      'Montant Versé (€)',
      'Statut Admission',
      'Église',
      'Pasteur',
    ];
    const rows = rowsSource.map((s) => [
      s.id,
      `"${(s.fullName || `${s.firstName} ${s.lastName}`).replace(/"/g, '""')}"`,
      s.countryId,
      s.obiettivo || '',
      s.email || '',
      `"${(s.phone || '').replace(/"/g, '""')}"`,
      s.emailConfirmation || '',
      s.paymentStatus,
      s.amountPaid,
      s.admissionStatus,
      `"${(s.churchAffiliation || '').replace(/"/g, '""')}"`,
      `"${(s.pastor || '').replace(/"/g, '""')}"`,
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `ZRBC_Europe_${code}_2026.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- NOT LOGGED IN: LOGIN VIEW ---
  if (!currentUser) {
    return (
      <div className="py-12 px-4 max-w-xl mx-auto space-y-8 animate-fade-in">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-xs font-bold text-amber-300">
            <Lock className="h-4 w-4" />
            <span>ESPACE SÉCURISÉ ZRBC EUROPE • RGPD</span>
          </div>
          <h1 className="text-3xl font-black text-slate-100">
            Connexion aux Espaces Réservés
          </h1>
          <p className="text-sm text-slate-400">
            Sélectionnez votre profil d&apos;accès pour consulter vos informations et rejoindre les cours.
          </p>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900 shadow-2xl overflow-hidden">
          {/* 3-Tier Tab Selection */}
          <div className="grid grid-cols-3 border-b border-slate-800 bg-slate-950/60 p-1.5 gap-1">
            <button
              type="button"
              onClick={() => {
                setLoginTab('student');
                setLoginError('');
              }}
              className={`py-2.5 px-2 rounded-2xl text-[11px] sm:text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                loginTab === 'student'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <GraduationCap className="h-4 w-4 shrink-0" />
              <span>Étudiant</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setLoginTab('coordinator');
                setLoginError('');
              }}
              className={`py-2.5 px-2 rounded-2xl text-[11px] sm:text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                loginTab === 'coordinator'
                  ? 'bg-cyan-400 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Globe2 className="h-4 w-4 shrink-0" />
              <span>Coordonateur</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setLoginTab('secretariat');
                setLoginError('');
              }}
              className={`py-2.5 px-2 rounded-2xl text-[11px] sm:text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                loginTab === 'secretariat'
                  ? 'bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Shield className="h-4 w-4 shrink-0" />
              <span>Secrétariat</span>
            </button>
          </div>

          <form onSubmit={handleLogin} className="p-6 sm:p-8 space-y-5">
            {loginError && (
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2.5">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">
                {loginTab === 'student'
                  ? 'Identifiant Étudiant (ex: ZRBC-IT-001) ou Courriel'
                  : loginTab === 'coordinator'
                  ? 'UserID Coordonateur National (ex: ZRBC-FR-NC)'
                  : 'UserID Secrétariat Général (ex: ZRBC-Root ou courriel)'}
              </label>
              <input
                type="text"
                required
                translate="no"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={
                  loginTab === 'student'
                    ? 'ZRBC-IT-001 ou email@exemple.com'
                    : loginTab === 'coordinator'
                    ? 'ZRBC-FR-NC'
                    : 'ZRBC-Root ou zionraju.italia@gmail.com'
                }
                className="notranslate w-full px-4 py-3 rounded-xl border border-slate-700 bg-slate-950 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-amber-500 transition-colors font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 block">
                Mot de passe
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-slate-950 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              translate="no"
              className="notranslate w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold text-sm shadow-lg shadow-amber-500/20 transition-all disabled:opacity-50"
            >
              <span>{isSubmitting ? 'Vérification sécurisée...' : 'SE CONNECTER'}</span>
            </button>

            {loginTab === 'student' && (
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-xs text-slate-400 space-y-1 leading-relaxed">
                <p className="font-semibold text-slate-300">
                  Accès Personnel Étudiant ({totalCohortCount} inscrits) :
                </p>
                <p>
                  Utilisez votre matricule national attribué (ex : <span className="font-mono text-amber-400">ZRBC-IT-001</span>, <span className="font-mono text-amber-400">ZRBC-BE-001</span>, <span className="font-mono text-amber-400">ZRBC-FR-001</span>) et votre mot de passe.
                </p>
                <p>
                  À votre première connexion, vous devrez définir un mot de passe personnel. Vous accédez exclusivement à votre dossier individuel (RGPD).
                </p>
              </div>
            )}

            {loginTab === 'coordinator' && (
              <div className="rounded-xl border border-cyan-900/40 bg-cyan-950/20 p-4 text-xs text-slate-400 space-y-1 leading-relaxed">
                <p className="font-semibold text-cyan-300">
                  Accès Coordonateur National (23 pays) :
                </p>
                <p>
                  Saisissez votre identifiant pays au format <span className="font-mono text-cyan-300">ZRBC-[CODE]-NC</span> (ex : <span className="font-mono text-cyan-300">ZRBC-FR-NC</span>, <span className="font-mono text-cyan-300">ZRBC-IT-NC</span>, <span className="font-mono text-cyan-300">ZRBC-BE-NC</span>).
                </p>
                <p>
                  Le mot de passe initial doit obligatoirement être personnalisé lors de la première connexion. Seuls les étudiants de votre pays sont accessibles.
                </p>
              </div>
            )}

            {loginTab === 'secretariat' && (
              <div className="rounded-xl border border-emerald-900/40 bg-emerald-950/20 p-4 text-xs text-slate-400 space-y-1 leading-relaxed">
                <p className="font-semibold text-emerald-300">
                  Accès Secrétariat Général (zionraju.italia@gmail.com) :
                </p>
                <p>
                  Connectez-vous avec l&apos;identifiant <span className="font-mono text-emerald-300">ZRBC-Root</span> ou votre courriel officiel pour gérer les {totalCohortCount} étudiants répartis dans les 23 pays.
                </p>
                <p>
                  Vous pourrez modifier votre mot de passe à tout moment depuis le panneau d&apos;administration.
                </p>
              </div>
            )}
          </form>
        </div>
      </div>
    );
  }

  // --- LOGGED IN AS STUDENT ---
  if (currentUser.role === 'student') {
    return (
      <div className="py-10 max-w-5xl mx-auto px-4 sm:px-6 space-y-8 animate-fade-in">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div className="space-y-1">
            <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-bold inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Étudiant Actif • Promotion 2026
            </span>
            <h1 className="text-2xl sm:text-4xl font-black text-slate-100">
              Espace Personnel de Formation
            </h1>
            <p className="text-sm text-slate-400">
              Bienvenue, <strong className="text-amber-400">{currentUser.name}</strong> (Matricule : <span className="font-mono text-slate-200">{currentUser.username || currentUser.id}</span>)
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsChangePasswordOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 transition-colors"
            >
              <KeyRound className="h-4 w-4 text-amber-400" />
              <span>Changer mot de passe</span>
            </button>
            <button
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-xs font-bold text-rose-300 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span>Déconnexion</span>
            </button>
          </div>
        </div>

        {/* Action Grid: Direct Zoom & Teaching Materials */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Zoom Class Join Card */}
          <div className="rounded-3xl border-2 border-amber-500/50 bg-gradient-to-br from-slate-900 to-amber-950/30 p-6 sm:p-8 space-y-4 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-amber-500 text-slate-950 font-bold shadow-lg shadow-amber-500/20">
                <Video className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-100">
                  Cours en Direct (Zoom)
                </h3>
                <p className="text-xs text-amber-400 font-medium">
                  Salle virtuelle centrale européenne
                </p>
              </div>
            </div>

            <div className="space-y-2 text-xs bg-slate-950/80 rounded-2xl p-4 border border-slate-800">
              <div className="flex justify-between">
                <span className="text-slate-400">Lundis &amp; Jeudis (ID) :</span>
                <span className="font-mono font-bold text-slate-100">{zoomConfig.meetingId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Tous les Samedis (ID) :</span>
                <span className="font-mono font-bold text-amber-400">{zoomConfig.saturdayMeetingId}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <a
                href={zoomConfig.meetingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 py-3 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/25 transition-all"
              >
                <Video className="h-4 w-4" />
                <span>Lundis &amp; Jeudis</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                href={zoomConfig.saturdayMeetingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 py-3 px-3 rounded-xl bg-amber-500/15 border border-amber-500/40 hover:bg-amber-500/25 text-amber-300 font-black text-xs transition-all"
              >
                <Video className="h-4 w-4" />
                <span>Samedis</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                onClick={onOpenZoomModal}
                className="px-4 py-3 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 transition-colors"
              >
                Détails
              </button>
            </div>
          </div>

          {/* Teaching Materials Google Drive Card */}
          <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6 sm:p-8 space-y-4 shadow-xl flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-blue-500/10 border border-blue-500/30 text-blue-400">
                  <FolderOpen className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-100">
                    Supports &amp; Enregistrements
                  </h3>
                  <p className="text-xs text-blue-400 font-medium">
                    Dossiers officiels Google Drive
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Accédez au matériel d&apos;étude officiel (manuels, guides d&apos;exégèse) ainsi qu&apos;au répertoire des enregistrements vidéo des leçons.
              </p>
            </div>

            <div className="space-y-2.5">
              <a
                href={zoomConfig.driveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-blue-500/40 bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 font-bold text-xs sm:text-sm transition-colors"
              >
                <FolderOpen className="h-4 w-4" />
                <span>Matériel d&apos;étude (Google Drive)</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                href={zoomConfig.recordingsDriveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-purple-500/40 bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 font-bold text-xs transition-colors"
              >
                <Video className="h-4 w-4" />
                <span>Enregistrements des leçons (Drive)</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Student Record & Tuition Tranche Details */}
        {studentProfile && (
          <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6 sm:p-8 space-y-6 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-amber-400" />
                <span>Dossier Administratif &amp; Frais de Scolarité</span>
              </h3>
              {studentProfile.obiettivo && (
                <span className="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold">
                  Programme : {studentProfile.obiettivo}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 space-y-1">
                <span className="text-[11px] text-slate-400">Pays &amp; Centre</span>
                <p className="text-sm font-black text-slate-100">{studentProfile.countryName || studentProfile.countryId}</p>
                <p className="text-[11px] text-slate-400">{studentProfile.localCentre}</p>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 space-y-1">
                <span className="text-[11px] text-slate-400">Confirmation Email</span>
                <p className="text-lg font-black text-emerald-400">
                  {studentProfile.emailConfirmation || 'En attente'}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 space-y-1">
                <span className="text-[11px] text-slate-400">Montant Versé (Frais : 120 €)</span>
                <p className="text-xl font-black text-amber-400">
                  {studentProfile.amountPaid} € <span className="text-xs font-normal text-slate-500">/ {studentProfile.feeAmount || 120} €</span>
                </p>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 space-y-1">
                <span className="text-[11px] text-slate-400">Statut Inscription</span>
                <p className={`text-base font-black ${
                  studentProfile.amountPaid >= 120 || studentProfile.paymentStatus === 'paid'
                    ? 'text-emerald-400'
                    : studentProfile.paymentStatus === 'partial'
                    ? 'text-blue-400'
                    : 'text-amber-300'
                }`}>
                  {studentProfile.amountPaid >= 120 || studentProfile.paymentStatus === 'paid'
                    ? 'Pleinement inscrit'
                    : studentProfile.paymentStatus === 'partial'
                    ? 'Par tranches (en cours)'
                    : 'En attente'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 space-y-2.5">
                <span className="text-xs font-bold text-slate-300">
                  Modalités et Tranches (Octobre • Novembre • Décembre) :
                </span>
                <p className="text-sm font-semibold text-slate-100">
                  {studentProfile.amountPaid >= 120
                    ? 'Pleinement inscrit — 120 € réglés'
                    : studentProfile.paymentTerms || studentProfile.paymentPlan || '3 tranches (~40 €) : Oct / Nov / Déc'}
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <span className={`h-2.5 w-2.5 rounded-full ${studentProfile.tranche1 ? 'bg-emerald-400' : 'bg-slate-700'}`} />
                    1ère Tranche (Oct • ~40 €)
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className={`h-2.5 w-2.5 rounded-full ${studentProfile.tranche2 ? 'bg-emerald-400' : 'bg-slate-700'}`} />
                    2ème Tranche (Nov • ~40 €)
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className={`h-2.5 w-2.5 rounded-full ${studentProfile.tranche3 ? 'bg-emerald-400' : 'bg-slate-700'}`} />
                    3ème Tranche (Déc • ~40 €)
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Frais d&apos;inscription : 120 € au total. Règlement possible en 3 tranches (~40 € chacune, montants modulables sur les 3 échéances).
                </p>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 space-y-2 text-xs">
                <span className="font-bold text-slate-300 block">Rattachement Ecclésial &amp; Observations :</span>
                <div className="text-slate-400">
                  Église : <span className="text-slate-200">{studentProfile.churchAffiliation || '—'}</span>
                </div>
                <div className="text-slate-400">
                  Pasteur : <span className="text-slate-200">{studentProfile.pastor || '—'}</span>
                </div>
                {studentProfile.comments && (
                  <div className="text-amber-300 font-semibold pt-1">
                    Note secrétariat : {studentProfile.comments}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- LOGGED IN AS COUNTRY COORDINATOR (COUNTRY-SCOPED RGPD WORKSPACE) ---
  if (currentUser.role === 'country_coordinator') {
    const q = coordSearch.trim().toLowerCase();
    const filteredCoordStudents = allStudents.filter((s) => {
      if (coordPaymentFilter !== 'ALL' && s.paymentStatus !== coordPaymentFilter) return false;
      if (!q) return true;
      return (
        s.id.toLowerCase().includes(q) ||
        (s.fullName || `${s.firstName} ${s.lastName}`).toLowerCase().includes(q) ||
        (s.email || '').toLowerCase().includes(q) ||
        (s.phone || '').toLowerCase().includes(q) ||
        (s.churchAffiliation || '').toLowerCase().includes(q)
      );
    });

    const countryPaid = allStudents.filter((s) => s.paymentStatus === 'paid').length;
    const countryPartial = allStudents.filter((s) => s.paymentStatus === 'partial').length;
    const countryPending = allStudents.filter((s) => s.paymentStatus === 'pending').length;
    const countryConfirmed = allStudents.filter((s) => s.admissionStatus === 'confirmed').length;

    return (
      <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 animate-fade-in">
        {/* Coordinator Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div className="space-y-1">
            <span className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-bold inline-flex items-center gap-1.5">
              <Globe2 className="h-3.5 w-3.5" />
              Coordonateur National • {coordinatorCountryMeta?.flag} {coordinatorCountryMeta?.name} ({currentUser.countryId})
            </span>
            <h1 className="text-2xl sm:text-4xl font-black text-slate-100">
              Espace Coordonateur — {coordinatorCountryMeta?.name}
            </h1>
            <p className="text-sm text-slate-400">
              Connecté : <strong className="text-cyan-300 font-mono">{currentUser.username || currentUser.id}</strong> • Périmètre RGPD limité à votre pays ({allStudents.length} étudiants)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setIsChangePasswordOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 transition-colors"
            >
              <KeyRound className="h-4 w-4 text-amber-400" />
              <span>Changer mot de passe</span>
            </button>
            <button
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-xs font-bold text-rose-300 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span>Déconnexion</span>
            </button>
          </div>
        </div>

        {/* Country KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <div className="text-[11px] font-bold text-slate-400 uppercase">Total Pays</div>
            <div className="text-2xl font-black text-slate-100 mt-1">{allStudents.length}</div>
          </div>
          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-950/20 p-4">
            <div className="text-[11px] font-bold text-emerald-300 uppercase">Confirmés</div>
            <div className="text-2xl font-black text-emerald-400 mt-1">{countryConfirmed}</div>
          </div>
          <div className="rounded-2xl border border-amber-500/20 bg-amber-950/20 p-4">
            <div className="text-[11px] font-bold text-amber-300 uppercase">Pleinement inscrits</div>
            <div className="text-2xl font-black text-amber-400 mt-1">{countryPaid}</div>
          </div>
          <div className="rounded-2xl border border-blue-500/20 bg-blue-950/20 p-4">
            <div className="text-[11px] font-bold text-blue-300 uppercase">Par tranches</div>
            <div className="text-2xl font-black text-blue-400 mt-1">{countryPartial}</div>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <div className="text-[11px] font-bold text-slate-400 uppercase">En attente</div>
            <div className="text-2xl font-black text-slate-300 mt-1">{countryPending}</div>
          </div>
        </div>

        {/* Quick Links (Zoom & Drive) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={onOpenZoomModal}
            className="rounded-2xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/15 p-4 text-left flex items-center justify-between transition-colors"
          >
            <div>
              <div className="text-xs font-black text-amber-300">Salles Zoom Officielles</div>
              <div className="text-[11px] text-slate-300 mt-0.5">Lundis, Jeudis &amp; Samedis</div>
            </div>
            <Video className="h-5 w-5 text-amber-400" />
          </button>

          <a
            href={zoomConfig.driveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-2xl border border-blue-500/30 bg-blue-500/10 hover:bg-blue-500/15 p-4 flex items-center justify-between transition-colors"
          >
            <div>
              <div className="text-xs font-black text-blue-300">Matériel d&apos;étude (Drive)</div>
              <div className="text-[11px] text-slate-300 mt-0.5">Manuels &amp; guides officiels</div>
            </div>
            <FolderOpen className="h-5 w-5 text-blue-400" />
          </a>

          <a
            href={zoomConfig.recordingsDriveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-2xl border border-purple-500/30 bg-purple-500/10 hover:bg-purple-500/15 p-4 flex items-center justify-between transition-colors"
          >
            <div>
              <div className="text-xs font-black text-purple-300">Enregistrements (Drive)</div>
              <div className="text-[11px] text-slate-300 mt-0.5">Rediffusions des cours</div>
            </div>
            <ExternalLink className="h-5 w-5 text-purple-400" />
          </a>
        </div>

        {/* Country Student Table */}
        <div className="rounded-3xl border border-slate-800 bg-slate-900 overflow-hidden shadow-2xl space-y-5 p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-black text-slate-100">
                Étudiants Inscrits — {coordinatorCountryMeta?.name} ({filteredCoordStudents.length})
              </h3>
              <p className="text-xs text-slate-400">
                Suivi administratif de votre délégation nationale (les modifications financières sont centralisées par le Secrétariat Général)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
              <div className="relative flex-1 lg:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  value={coordSearch}
                  onChange={(e) => setCoordSearch(e.target.value)}
                  placeholder="Rechercher nom, matricule, église..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-700 bg-slate-950 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <select
                value={coordPaymentFilter}
                onChange={(e) => setCoordPaymentFilter(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-950 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
              >
                <option value="ALL">Tous statuts</option>
                <option value="paid">Pleinement inscrit (120 €)</option>
                <option value="partial">Par tranches</option>
                <option value="pending">En attente</option>
              </select>

              <button
                onClick={() => exportCountryCSV(filteredCoordStudents, currentUser.countryId || 'PAYS')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 transition-colors"
              >
                <Download className="h-4 w-4 text-amber-400" />
                <span>CSV Pays</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="border-b border-slate-800 bg-slate-950/80 text-[10px] font-black uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-4 py-3">Matricule</th>
                  <th className="px-4 py-3">Étudiant &amp; Coordonnées</th>
                  <th className="px-4 py-3">Programme</th>
                  <th className="px-4 py-3">Confirmation</th>
                  <th className="px-4 py-3">Frais (120 €)</th>
                  <th className="px-4 py-3">Tranches (Oct/Nov/Déc)</th>
                  <th className="px-4 py-3">Église / Pasteur</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredCoordStudents.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-amber-400 whitespace-nowrap">
                      {s.id}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-100">
                        {s.fullName || `${s.firstName} ${s.lastName}`}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {s.email || '—'} {s.phone ? `• ${s.phone}` : ''}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {s.obiettivo || 'Standard'}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {s.admissionStatus === 'withdrawn' ? (
                        <span className="text-rose-400 font-bold">Désistement</span>
                      ) : s.emailConfirmation ? (
                        <span className="text-emerald-400 font-semibold">{s.emailConfirmation}</span>
                      ) : (
                        <span className="text-slate-500">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap font-bold">
                      <span className={s.amountPaid >= 120 ? 'text-emerald-400' : 'text-amber-300'}>
                        {s.amountPaid} € / {s.feeAmount || 120} €
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span className={`h-2 w-4 rounded-full ${s.tranche1 ? 'bg-emerald-400' : 'bg-slate-700'}`} title="Octobre" />
                        <span className={`h-2 w-4 rounded-full ${s.tranche2 ? 'bg-emerald-400' : 'bg-slate-700'}`} title="Novembre" />
                        <span className={`h-2 w-4 rounded-full ${s.tranche3 ? 'bg-emerald-400' : 'bg-slate-700'}`} title="Décembre" />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[11px] text-slate-400">
                      <div>{s.churchAffiliation || '—'}</div>
                      {s.pastor && <div className="text-slate-500">Past. {s.pastor}</div>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // --- LOGGED IN AS GENERAL SECRETARIAT / DIRECTION ---
  return (
    <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 animate-fade-in">
      {/* Admin Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div className="space-y-1">
          <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold inline-flex items-center gap-1.5">
            <Shield className="h-3.5 w-3.5" />
            Secrétariat Général Officiel • ZRBC Europe
          </span>
          <h1 className="text-2xl sm:text-4xl font-black text-slate-100">
            Panneau de Gestion Académique ({totalCohortCount} Inscrits)
          </h1>
          <p className="text-sm text-slate-400">
            Connecté : <strong className="text-amber-400 font-mono">{currentUser.username || currentUser.id}</strong> — {currentUser.name} ({currentUser.title})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setIsChangePasswordOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 transition-colors"
          >
            <KeyRound className="h-4 w-4 text-amber-400" />
            <span>Changer mot de passe</span>
          </button>
          <button
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-xs font-bold text-rose-300 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span>Déconnexion</span>
          </button>
        </div>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          <span>Paramètres de session Zoom et Google Drive mis à jour avec succès !</span>
        </div>
      )}

      {/* National Coordinators Directory Quick Reference */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6 space-y-4 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">
                Identifiants des Coordonateurs Nationaux ({countries.length} Pays)
              </h3>
              <p className="text-xs text-slate-400">
                Chaque pays dispose d&apos;un identifiant dédié <code className="text-cyan-300 font-mono">ZRBC-[CODE]-NC</code> limité aux étudiants de son pays.
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowCoordDirectory((v) => !v)}
            className="px-3.5 py-1.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 transition-colors"
          >
            {showCoordDirectory ? 'Masquer la liste' : 'Voir les 23 UserIDs'}
          </button>
        </div>

        {showCoordDirectory && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 pt-2">
            {countries.map((c) => (
              <div key={c.id} className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span>{c.flag || '🌍'}</span>
                  <span className="text-[10px] text-slate-400">{c.studentsCount} étud.</span>
                </div>
                <div className="font-mono font-bold text-cyan-300 mt-1">ZRBC-{c.id}-NC</div>
                <div className="text-[11px] text-slate-400 truncate">{c.name}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Live Class & Drive Link Config Box */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6 sm:p-8 space-y-6 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Settings className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-100">
                Configuration des Liens Directs (Zoom &amp; Google Drive)
              </h3>
              <p className="text-xs text-slate-400">
                Modifiez en direct les coordonnées communiquées aux {allStudents.length} étudiants
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsEditingZoom(!isEditingZoom)}
            className="px-3.5 py-1.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 transition-colors"
          >
            {isEditingZoom ? 'Annuler' : 'Modifier les liens'}
          </button>
        </div>

        {isEditingZoom ? (
          <form onSubmit={handleSaveZoomSettings} className="space-y-4 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Lien Zoom (Lundis &amp; Jeudis)</label>
                <input
                  type="url"
                  required
                  value={editMeetingUrl}
                  onChange={(e) => setEditMeetingUrl(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-950 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">ID Zoom (Lundis &amp; Jeudis)</label>
                <input
                  type="text"
                  required
                  value={editMeetingId}
                  onChange={(e) => setEditMeetingId(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-950 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Lien Zoom (Samedis)</label>
                <input
                  type="url"
                  required
                  value={editSaturdayMeetingUrl}
                  onChange={(e) => setEditSaturdayMeetingUrl(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-950 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">ID Zoom (Samedis)</label>
                <input
                  type="text"
                  required
                  value={editSaturdayMeetingId}
                  onChange={(e) => setEditSaturdayMeetingId(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-950 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Google Drive — Matériel d&apos;étude</label>
                <input
                  type="url"
                  required
                  value={editDriveUrl}
                  onChange={(e) => setEditDriveUrl(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-950 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Google Drive — Enregistrements des leçons</label>
                <input
                  type="url"
                  required
                  value={editRecordingsDriveUrl}
                  onChange={(e) => setEditRecordingsDriveUrl(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-950 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsEditingZoom(false)}
                className="px-4 py-2 rounded-xl border border-slate-700 text-xs font-bold text-slate-300 hover:bg-slate-800"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20"
              >
                Enregistrer les nouveaux liens
              </button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
              <span className="text-slate-400 text-[10px]">Zoom Lundis &amp; Jeudis ({zoomConfig.meetingId}) :</span>
              <p className="font-mono text-slate-200 truncate mt-0.5">{zoomConfig.meetingUrl}</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
              <span className="text-slate-400 text-[10px]">Zoom Samedis ({zoomConfig.saturdayMeetingId}) :</span>
              <p className="font-mono text-amber-300 truncate mt-0.5">{zoomConfig.saturdayMeetingUrl}</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
              <span className="text-slate-400 text-[10px]">Drive — Matériel d&apos;étude :</span>
              <p className="font-mono text-blue-400 truncate mt-0.5">{zoomConfig.driveUrl}</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
              <span className="text-slate-400 text-[10px]">Drive — Enregistrements :</span>
              <p className="font-mono text-purple-400 truncate mt-0.5">{zoomConfig.recordingsDriveUrl}</p>
            </div>
          </div>
        )}
      </div>

      {/* Roster & Tranche Management Table */}
      {(() => {
        const q = adminSearch.trim().toLowerCase();
        const filteredAdminStudents = allStudents.filter((s) => {
          if (adminCountryFilter !== 'ALL' && s.countryId !== adminCountryFilter) return false;
          if (!q) return true;
          return (
            s.id.toLowerCase().includes(q) ||
            (s.fullName || `${s.firstName} ${s.lastName}`).toLowerCase().includes(q) ||
            (s.email || '').toLowerCase().includes(q) ||
            (s.comments || '').toLowerCase().includes(q)
          );
        });
        const adminPageSize = 40;
        const adminTotalPages = Math.max(1, Math.ceil(filteredAdminStudents.length / adminPageSize));
        const safeAdminPage = Math.min(adminPage, adminTotalPages);
        const visibleAdminStudents = filteredAdminStudents.slice(
          (safeAdminPage - 1) * adminPageSize,
          safeAdminPage * adminPageSize
        );

        return (
          <div className="rounded-3xl border border-slate-800 bg-slate-900 overflow-hidden shadow-2xl space-y-5 p-6 sm:p-8">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-black text-slate-100">
                  Gestion Administrative des {allStudents.length} Étudiants Inscrits
                </h3>
                <p className="text-xs text-slate-400">
                  Mettez à jour les versements d&apos;écolage, tranches et annotations administratives ({filteredAdminStudents.length} affichés)
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                <input
                  type="text"
                  value={adminSearch}
                  onChange={(e) => {
                    setAdminSearch(e.target.value);
                    setAdminPage(1);
                  }}
                  placeholder="Filtrer par nom, matricule, email..."
                  className="flex-1 lg:w-64 px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-950 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
                <select
                  value={adminCountryFilter}
                  onChange={(e) => {
                    setAdminCountryFilter(e.target.value);
                    setAdminPage(1);
                  }}
                  className="px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-950 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                >
                  <option value="ALL">Tous les pays ({allStudents.length})</option>
                  {countries.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.flag || ''} {c.name} ({c.studentsCount})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="border-b border-slate-800 bg-slate-950/80 text-[10px] font-black uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Matricule</th>
                    <th className="px-4 py-3">Nom &amp; Objectif</th>
                    <th className="px-4 py-3">Pays</th>
                    <th className="px-4 py-3">Confirmation</th>
                    <th className="px-4 py-3">Versé (€)</th>
                    <th className="px-4 py-3">Tranches</th>
                    <th className="px-4 py-3">Notes Administratives</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {visibleAdminStudents.map((s) => {
                    const isEditing = editingStudentId === s.id;
                    return (
                      <tr key={s.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="px-4 py-3 font-mono font-bold text-amber-400 whitespace-nowrap">
                          {s.id}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-100">
                            {s.fullName || `${s.firstName} ${s.lastName}`}
                          </div>
                          {s.obiettivo && (
                            <span className="text-[10px] text-amber-300 font-semibold">{s.obiettivo}</span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-medium whitespace-nowrap">
                          {s.countryId}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          {s.admissionStatus === 'withdrawn' ? (
                            <span className="text-rose-400 font-bold">Désistement</span>
                          ) : s.emailConfirmation ? (
                            <span className="text-emerald-400 font-semibold">{s.emailConfirmation}</span>
                          ) : (
                            <span className="text-slate-500">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-bold text-slate-100 whitespace-nowrap">
                          {isEditing ? (
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                min={0}
                                step={1}
                                value={editAmountPaid}
                                onChange={(e) => setEditAmountPaid(Number(e.target.value))}
                                className="w-20 px-2 py-1 rounded bg-slate-950 border border-slate-700 text-xs text-amber-300 font-mono"
                              />
                              <span className="text-[10px] text-slate-400">/ 120 €</span>
                            </div>
                          ) : (
                            <div className="space-y-0.5">
                              <span>{s.amountPaid} € <span className="text-[10px] text-slate-500 font-normal">/ {s.feeAmount || 120} €</span></span>
                              {s.amountPaid >= 120 && (
                                <span className="block text-[10px] text-emerald-400 font-bold">
                                  Pleinement inscrit
                                </span>
                              )}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          {isEditing ? (
                            <div className="flex items-center gap-2.5">
                              <label className="flex items-center gap-1 cursor-pointer" title="1ère Tranche — Octobre (~40 €)">
                                <input
                                  type="checkbox"
                                  checked={editT1}
                                  onChange={(e) => toggleEditTranche(1, e.target.checked)}
                                  className="rounded border-slate-700 text-amber-500"
                                />
                                <span>Oct</span>
                              </label>
                              <label className="flex items-center gap-1 cursor-pointer" title="2ème Tranche — Novembre (~40 €)">
                                <input
                                  type="checkbox"
                                  checked={editT2}
                                  onChange={(e) => toggleEditTranche(2, e.target.checked)}
                                  className="rounded border-slate-700 text-amber-500"
                                />
                                <span>Nov</span>
                              </label>
                              <label className="flex items-center gap-1 cursor-pointer" title="3ème Tranche — Décembre (~40 €)">
                                <input
                                  type="checkbox"
                                  checked={editT3}
                                  onChange={(e) => toggleEditTranche(3, e.target.checked)}
                                  className="rounded border-slate-700 text-amber-500"
                                />
                                <span>Déc</span>
                              </label>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`h-2 w-2 rounded-full ${
                                  s.tranche1 ? 'bg-emerald-400' : 'bg-slate-700'
                                }`}
                                title="1ère Tranche (Octobre • ~40 €)"
                              />
                              <span
                                className={`h-2 w-2 rounded-full ${
                                  s.tranche2 ? 'bg-emerald-400' : 'bg-slate-700'
                                }`}
                                title="2ème Tranche (Novembre • ~40 €)"
                              />
                              <span
                                className={`h-2 w-2 rounded-full ${
                                  s.tranche3 ? 'bg-emerald-400' : 'bg-slate-700'
                                }`}
                                title="3ème Tranche (Décembre • ~40 €)"
                              />
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {isEditing ? (
                            <input
                              type="text"
                              value={editTerms}
                              onChange={(e) => setEditTerms(e.target.value)}
                              className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-700 text-xs text-slate-100"
                            />
                          ) : (
                            <span className="text-slate-400 text-[11px] truncate block max-w-xs" title={s.comments || s.paymentTerms}>
                              {s.comments || s.paymentTerms || s.paymentPlan || 'Standard'}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          {isEditing ? (
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => saveStudentTrancheChanges(s.id)}
                                className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[11px]"
                              >
                                Valider
                              </button>
                              <button
                                onClick={() => setEditingStudentId(null)}
                                className="px-2 py-1 rounded-lg bg-slate-800 text-slate-300 text-[11px]"
                              >
                                ✕
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => startEditStudent(s)}
                              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold"
                            >
                              Modifier
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {adminTotalPages > 1 && (
              <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs text-slate-400">
                <span>
                  Page <strong className="text-slate-200">{safeAdminPage}</strong> / {adminTotalPages}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    disabled={safeAdminPage <= 1}
                    onClick={() => setAdminPage((p) => Math.max(1, p - 1))}
                    className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 disabled:opacity-40 text-slate-200 font-bold"
                  >
                    Précédent
                  </button>
                  <button
                    disabled={safeAdminPage >= adminTotalPages}
                    onClick={() => setAdminPage((p) => Math.min(adminTotalPages, p + 1))}
                    className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 disabled:opacity-40 text-slate-200 font-bold"
                  >
                    Suivant
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
};
