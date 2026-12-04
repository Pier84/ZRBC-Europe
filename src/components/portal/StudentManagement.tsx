import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Student } from '../../types';
import {
  Users,
  Search,
  Plus,
  UserCheck,
  CreditCard,
  CalendarCheck,
  Award,
  ShieldCheck,
  FileText,
  X,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Copy,
  KeyRound,
  Download,
  RotateCcw,
  Check,
  ExternalLink,
  Lock,
} from 'lucide-react';

export const StudentManagement: React.FC = () => {
  const { students, countries, currentRole, roleScopeCountry, addStudent, updateStudent } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountryFilter, setSelectedCountryFilter] = useState<string>('ALL');
  const [selectedPaymentFilter, setSelectedPaymentFilter] = useState<string>('ALL');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isCredentialsModalOpen, setIsCredentialsModalOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [notificationMsg, setNotificationMsg] = useState<string | null>(null);

  // RBAC scope check: Country Coordinators are technically restricted to their own country data!
  const isCountryCoordinator = currentRole === 'country_coordinator';
  const effectiveCountryScope = isCountryCoordinator ? (roleScopeCountry || 'FR') : selectedCountryFilter;

  const showNotification = (msg: string) => {
    setNotificationMsg(msg);
    setTimeout(() => setNotificationMsg(null), 3000);
  };

  const copyCredentials = (student: Student) => {
    const text = `Identifiants ZRBC Europe\nNom: ${student.firstName} ${student.lastName}\nUsername / ID: ${student.id}\nMot de passe initial: password\nPays: ${student.countryId}\nURL: https://zrbc-europe.org`;
    navigator.clipboard.writeText(text);
    setCopiedId(student.id);
    showNotification(`Identifiants copiés pour ${student.firstName} ${student.lastName}`);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const copySingleText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredStudents = students.filter((student) => {
    // Country isolation
    if (isCountryCoordinator && student.countryId !== roleScopeCountry) {
      return false;
    }
    if (!isCountryCoordinator && selectedCountryFilter !== 'ALL' && student.countryId !== selectedCountryFilter) {
      return false;
    }
    if (selectedPaymentFilter !== 'ALL' && student.paymentStatus !== selectedPaymentFilter) {
      return false;
    }

    const q = searchQuery.toLowerCase();
    return (
      student.id.toLowerCase().includes(q) ||
      (student.username && student.username.toLowerCase().includes(q)) ||
      student.firstName.toLowerCase().includes(q) ||
      student.lastName.toLowerCase().includes(q) ||
      student.email.toLowerCase().includes(q) ||
      student.countryId.toLowerCase().includes(q) ||
      (student.paymentTerms && student.paymentTerms.toLowerCase().includes(q))
    );
  });

  const [newForm, setNewForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    countryId: 'FR',
    localCentre: 'Paris Satellite',
    preferredLanguage: 'fr' as any,
    feeAmount: 120,
    paymentPlan: 'Pagamento 3 rate (~40 €)',
    paymentTerms: '',
  });

  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const created = addStudent({
      userId: `USR-${Date.now().toString().slice(-4)}`,
      username: '',
      firstName: newForm.firstName,
      lastName: newForm.lastName,
      email: newForm.email,
      phone: newForm.phone,
      countryId: newForm.countryId,
      localCentre: newForm.localCentre,
      preferredLanguage: newForm.preferredLanguage,
      cohort: '2026-Autumn',
      admissionStatus: 'confirmed',
      feeAmount: newForm.feeAmount,
      amountPaid: 0,
      currency: 'EUR',
      paymentStatus: 'pending',
      paymentPlan: newForm.paymentPlan,
      paymentTerms: newForm.paymentTerms || 'En attente 1° tranche',
      tranche1: false,
      tranche2: false,
      tranche3: false,
      attendancePercentage: 100,
      enrolledCourses: ['THEO-101', 'BIBL-102', 'PRAC-103'],
      examResults: {},
      academicValidated: false,
      certificateIssued: false,
      mustChangePassword: true,
      gdprConsent: true,
    });

    setIsAddModalOpen(false);
    setSelectedStudent(created);
    showNotification(`Étudiant ${created.firstName} ${created.lastName} enregistré avec l'ID ${created.id}`);
  };

  const handleToggleTranche = (student: Student, trancheNumber: 1 | 2 | 3) => {
    const key = `tranche${trancheNumber}` as 'tranche1' | 'tranche2' | 'tranche3';
    const currentVal = !!student[key];
    const newVal = !currentVal;

    let newTranches = {
      tranche1: trancheNumber === 1 ? newVal : !!student.tranche1,
      tranche2: trancheNumber === 2 ? newVal : !!student.tranche2,
      tranche3: trancheNumber === 3 ? newVal : !!student.tranche3,
    };

    const countPaid = (newTranches.tranche1 ? 1 : 0) + (newTranches.tranche2 ? 1 : 0) + (newTranches.tranche3 ? 1 : 0);
    const fee = student.feeAmount || 120;
    const estPaid = countPaid === 3 ? fee : countPaid * 40;
    const status = countPaid === 3 ? 'paid' : countPaid > 0 ? 'partial' : 'pending';

    const updates: Partial<Student> = {
      [key]: newVal,
      feeAmount: fee,
      amountPaid: estPaid,
      paymentStatus: status,
      paymentDate: newVal ? new Date().toISOString().split('T')[0] : student.paymentDate,
    };

    updateStudent(student.id, updates);
    setSelectedStudent((prev) => prev ? { ...prev, ...updates } : null);
    showNotification(`Tranche ${trancheNumber} mise à jour pour ${student.firstName} ${student.lastName}`);
  };

  const handleResetPassword = (studentId: string) => {
    updateStudent(studentId, { mustChangePassword: true });
    showNotification(`Mot de passe réinitialisé à 'password' pour ${studentId}.`);
  };

  const exportCredentialsCsv = () => {
    const headers = ['Student ID (Username)', 'Nom', 'Prenom', 'Email', 'Pays', 'Mot de passe initial', 'Tranche 1', 'Tranche 2', 'Tranche 3', 'Modalites Paiement'];
    const rows = filteredStudents.map((s) => [
      s.id,
      s.lastName,
      s.firstName,
      s.email,
      s.countryId,
      'password',
      s.tranche1 ? 'YES' : 'NO',
      s.tranche2 ? 'YES' : 'NO',
      s.tranche3 ? 'YES' : 'NO',
      `"${s.paymentTerms || s.paymentPlan || ''}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `zrbc_identifiants_etudiants_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Stats calculation
  const totalCount = students.length;
  const tranche1PaidCount = students.filter((s) => s.tranche1).length;
  const tranche2PaidCount = students.filter((s) => s.tranche2).length;
  const tranche3PaidCount = students.filter((s) => s.tranche3).length;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Title & Top Stats Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-400 bg-amber-950/80 px-2.5 py-0.5 rounded border border-amber-800">
              Section 8 • Registre Central des Étudiants
            </span>
            <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-800/80 px-2 py-0.5 rounded">
              {totalCount} Étudiants Actifs
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-100 mt-1">Registre Officiel des Étudiants & Accès</h1>
          <p className="text-xs text-slate-400">
            Identifiants standardisés <code className="text-amber-300 font-mono">ZRBC-[PAYS]-[NUMERO]</code>, mot de passe initial <code className="text-amber-300 font-mono font-bold">password</code> et suivi des tranches de paiement.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsCredentialsModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700 transition-colors shadow-sm"
          >
            <KeyRound className="h-4 w-4 text-amber-400" />
            <span>Fiches d'Accès Étudiants</span>
          </button>

          <button
            onClick={exportCredentialsCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700 transition-colors"
            title="Exporter la liste complète avec identifiants et tranches"
          >
            <Download className="h-4 w-4 text-emerald-400" />
            <span>Export CSV</span>
          </button>

          {!isCountryCoordinator && (
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors shadow-lg shadow-amber-500/20"
            >
              <Plus className="h-4 w-4" />
              <span>Inscrire un Étudiant</span>
            </button>
          )}
        </div>
      </div>

      {/* Notification Toast */}
      {notificationMsg && (
        <div className="p-3 rounded-xl border border-emerald-800 bg-emerald-950/80 text-emerald-200 text-xs font-semibold flex items-center gap-2 animate-in fade-in duration-200 shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{notificationMsg}</span>
        </div>
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5">
          <div className="text-[10px] font-mono uppercase text-slate-400">Total Inscrits</div>
          <div className="text-xl font-mono font-black text-slate-100 mt-0.5">{totalCount} Étudiants</div>
          <div className="text-[10px] text-amber-400 font-medium mt-1">Identifiants ZRBC créés</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5">
          <div className="text-[10px] font-mono uppercase text-slate-400">1° Tranche (Octobre)</div>
          <div className="text-xl font-mono font-black text-emerald-400 mt-0.5">{tranche1PaidCount} / {totalCount}</div>
          <div className="text-[10px] text-slate-400 font-medium mt-1">{totalCount > 0 ? Math.round((tranche1PaidCount / totalCount) * 100) : 0}% encaissé</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5">
          <div className="text-[10px] font-mono uppercase text-slate-400">2° Tranche (Novembre)</div>
          <div className="text-xl font-mono font-black text-cyan-400 mt-0.5">{tranche2PaidCount} / {totalCount}</div>
          <div className="text-[10px] text-slate-400 font-medium mt-1">3 tranches (~40 €) : Oct / Nov / Déc</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5">
          <div className="text-[10px] font-mono uppercase text-slate-400">Mot de passe Initial</div>
          <div className="text-base font-mono font-black text-amber-300 mt-0.5">"password"</div>
          <div className="text-[10px] text-slate-400 font-medium mt-1">Modifiable à la 1ère connexion</div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900 p-4 rounded-xl border border-slate-800">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher par ID (ex: ZRBC-FR-01), nom, email..."
            className="w-full rounded-lg border border-slate-700 bg-slate-950 pl-9 pr-4 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none placeholder-slate-500"
          />
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto flex-wrap">
          {!isCountryCoordinator ? (
            <div className="flex items-center gap-1.5">
              <label className="text-xs text-slate-400 font-semibold">Pays :</label>
              <select
                value={selectedCountryFilter}
                onChange={(e) => setSelectedCountryFilter(e.target.value)}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-200 focus:outline-none"
              >
                <option value="ALL">Tous les pays ({totalCount})</option>
                {countries.filter((c) => c.studentsCount > 0).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.id}) - {c.studentsCount} étud.
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="text-xs text-cyan-300 font-bold bg-cyan-950 border border-cyan-800 px-3 py-1.5 rounded-lg flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              <span>Périmètre : {roleScopeCountry}</span>
            </div>
          )}

          <div className="flex items-center gap-1.5">
            <label className="text-xs text-slate-400 font-semibold">Paiement :</label>
            <select
              value={selectedPaymentFilter}
              onChange={(e) => setSelectedPaymentFilter(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-200 focus:outline-none"
            >
              <option value="ALL">Tous statuts</option>
              <option value="paid">Payé Intégralement</option>
              <option value="partial">Paiement Partiel (Tranches)</option>
              <option value="pending">En attente</option>
            </select>
          </div>
        </div>
      </div>

      {/* Student Table */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px] border-b border-slate-800">
              <tr>
                <th className="p-3">Username / ID</th>
                <th className="p-3">Nom & Prénom</th>
                <th className="p-3">Pays</th>
                <th className="p-3 text-center">1° Tr. (Oct)</th>
                <th className="p-3 text-center">2° Tr. (Nov)</th>
                <th className="p-3 text-center">3° Tr. (Déc)</th>
                <th className="p-3">Modalités de Paiement</th>
                <th className="p-3 text-center">Accès / Mot de passe</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-slate-400 text-xs">
                    Aucun étudiant trouvé correspondant aux filtres ou à la recherche.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => {
                  return (
                    <tr
                      key={student.id}
                      className="hover:bg-slate-800/50 transition-colors cursor-pointer group"
                      onClick={() => setSelectedStudent(student)}
                    >
                      {/* ID / Username with Quick Copy */}
                      <td className="p-3">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-amber-400 bg-amber-950/60 border border-amber-900/60 px-2 py-0.5 rounded text-[11px]">
                            {student.id}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              copySingleText(student.id, `id-${student.id}`);
                            }}
                            className="p-1 rounded text-slate-500 hover:text-amber-300 hover:bg-slate-800 transition-colors"
                            title="Copier l'identifiant"
                          >
                            {copiedId === `id-${student.id}` ? (
                              <Check className="h-3.5 w-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </td>

                      {/* Name & Email */}
                      <td className="p-3 font-semibold text-slate-100">
                        {student.firstName} {student.lastName}
                        <div className="text-[10px] text-slate-400 font-mono font-normal">{student.email}</div>
                      </td>

                      {/* Country */}
                      <td className="p-3">
                        <span className="font-semibold text-slate-200">{student.countryId}</span>
                        <div className="text-[10px] text-slate-400">{student.localCentre}</div>
                      </td>

                      {/* 1° Tranche */}
                      <td className="p-3 text-center">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleTranche(student, 1);
                          }}
                          className={`px-2 py-0.5 rounded text-[10px] font-bold border transition-colors ${
                            student.tranche1
                              ? 'bg-emerald-950 text-emerald-300 border-emerald-800 hover:bg-emerald-900'
                              : 'bg-slate-950 text-slate-500 border-slate-800 hover:border-slate-700'
                          }`}
                          title="Cliquer pour basculer l'état de la 1° tranche"
                        >
                          {student.tranche1 ? '✓ Versée' : '-'}
                        </button>
                      </td>

                      {/* 2° Tranche */}
                      <td className="p-3 text-center">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleTranche(student, 2);
                          }}
                          className={`px-2 py-0.5 rounded text-[10px] font-bold border transition-colors ${
                            student.tranche2
                              ? 'bg-emerald-950 text-emerald-300 border-emerald-800 hover:bg-emerald-900'
                              : 'bg-slate-950 text-slate-500 border-slate-800 hover:border-slate-700'
                          }`}
                          title="Cliquer pour basculer l'état de la 2° tranche"
                        >
                          {student.tranche2 ? '✓ Versée' : '-'}
                        </button>
                      </td>

                      {/* 3° Tranche */}
                      <td className="p-3 text-center">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleTranche(student, 3);
                          }}
                          className={`px-2 py-0.5 rounded text-[10px] font-bold border transition-colors ${
                            student.tranche3
                              ? 'bg-emerald-950 text-emerald-300 border-emerald-800 hover:bg-emerald-900'
                              : 'bg-slate-950 text-slate-500 border-slate-800 hover:border-slate-700'
                          }`}
                          title="Cliquer pour basculer l'état de la 3° tranche"
                        >
                          {student.tranche3 ? '✓ Versée' : '-'}
                        </button>
                      </td>

                      {/* Payment Terms & Notes */}
                      <td className="p-3 max-w-[220px]">
                        <div className="text-[11px] text-slate-200 font-medium truncate" title={student.paymentTerms || student.paymentPlan}>
                          {student.paymentTerms || student.paymentPlan || 'Standard'}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {student.paymentStatus === 'paid' || student.amountPaid >= 120 ? 'Pleinement inscrit (€120)' : `Payé: €${student.amountPaid} / €${student.feeAmount || 120}`}
                        </div>
                      </td>

                      {/* Credentials status */}
                      <td className="p-3 text-center">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono bg-slate-950 border border-slate-800 text-amber-300">
                          <Lock className="h-3 w-3 text-slate-400" />
                          <span>password</span>
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              copyCredentials(student);
                            }}
                            className="p-1.5 rounded bg-slate-800 hover:bg-amber-500/20 text-slate-300 hover:text-amber-300 transition-colors"
                            title="Copier les identifiants complets"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedStudent(student);
                            }}
                            className="rounded bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-amber-400 hover:bg-slate-700 transition-colors"
                          >
                            Profil
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: All Student Credentials Card Exporter */}
      {isCredentialsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-4xl rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-slate-800 bg-slate-950 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <KeyRound className="h-5 w-5 text-amber-400" />
                  <span>Fiches d'Accès Étudiants • Identifiants de Connexion</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Liste des {students.length} étudiants avec leur Username officiel et mot de passe initial "password" pour transmission aux coordinateurs et étudiants.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={exportCredentialsCsv}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-emerald-400 hover:bg-slate-700"
                >
                  <Download className="h-3.5 w-3.5" />
                  Exporter CSV
                </button>
                <button
                  onClick={() => setIsCredentialsModalOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="p-5 overflow-y-auto flex-1 space-y-4">
              <div className="rounded-xl border border-amber-900/40 bg-amber-950/20 p-3.5 text-xs text-amber-200 flex items-center justify-between">
                <div>
                  <strong>Consignes de distribution :</strong> Transmettez à chaque étudiant son <strong>Username (ex: ZRBC-FR-01)</strong>. Le mot de passe initial est <code className="text-amber-300 font-mono font-bold">password</code>. L'étudiant sera invité à définir son propre mot de passe personnel dès sa première connexion.
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredStudents.map((s) => (
                  <div
                    key={s.id}
                    className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/80 hover:border-slate-700 transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-black text-amber-400 bg-amber-950 px-2 py-0.5 rounded border border-amber-800">
                          {s.id}
                        </span>
                        <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-slate-800 text-slate-300">
                          {s.countryId}
                        </span>
                      </div>
                      <div className="font-bold text-slate-100 text-xs">
                        {s.firstName} {s.lastName}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {s.email}
                      </div>
                      <div className="text-[10px] text-slate-400 pt-1 flex items-center gap-2">
                        <span>Pass: <code className="text-amber-300 font-mono">password</code></span>
                        <span>•</span>
                        <span>{s.paymentTerms || s.paymentPlan || 'Standard'}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => copyCredentials(s)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 shrink-0"
                    >
                      <Copy className="h-3.5 w-3.5 text-amber-400" />
                      <span>Copier</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Student Profile Drawer & Tranche Manager */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            {/* Header */}
            <div className="p-5 border-b border-slate-800 bg-slate-950 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-amber-400 bg-amber-950 px-2 py-0.5 rounded border border-amber-800">
                    {selectedStudent.id}
                  </span>
                  <span className="text-xs text-slate-400">• Pays ({selectedStudent.countryId})</span>
                </div>
                <h3 className="text-lg font-black text-slate-100 mt-1">
                  {selectedStudent.firstName} {selectedStudent.lastName}
                </h3>
              </div>
              <button
                onClick={() => setSelectedStudent(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto flex-1 space-y-5">
              {/* Credentials Box */}
              <div className="rounded-xl border border-amber-900/50 bg-amber-950/20 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-300 uppercase tracking-wider">
                    <KeyRound className="h-4 w-4" />
                    <span>Identifiants de Connexion Étudiant</span>
                  </div>
                  <button
                    onClick={() => copyCredentials(selectedStudent)}
                    className="text-[11px] font-semibold text-amber-300 hover:underline flex items-center gap-1"
                  >
                    <Copy className="h-3 w-3" />
                    Copier la fiche
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg bg-slate-950 p-2.5 border border-slate-800">
                    <div className="text-[10px] text-slate-400 uppercase font-mono">Username / Identifiant</div>
                    <div className="font-mono font-bold text-amber-400 text-sm mt-0.5">{selectedStudent.id}</div>
                  </div>

                  <div className="rounded-lg bg-slate-950 p-2.5 border border-slate-800">
                    <div className="text-[10px] text-slate-400 uppercase font-mono">Mot de passe Initial</div>
                    <div className="font-mono font-bold text-slate-200 text-sm mt-0.5">password</div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                  <span>Statut : {selectedStudent.mustChangePassword ? '⚠️ Mot de passe initial (à modifier à la 1ère connexion)' : 'Personnalisé ✓'}</span>
                  <button
                    onClick={() => handleResetPassword(selectedStudent.id)}
                    className="text-amber-400 hover:underline flex items-center gap-1"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Réinitialiser à "password"
                  </button>
                </div>
              </div>

              {/* Tranches de paiement interactives */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-3">
                <div className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <CreditCard className="h-4 w-4 text-emerald-400" />
                    Suivi des Tranches de Scolarité
                  </span>
                  <span className="text-[11px] font-mono text-emerald-400">
                    {selectedStudent.paymentStatus === 'paid' || selectedStudent.amountPaid >= 120 ? 'Pleinement inscrit (€120)' : `Réglé : €${selectedStudent.amountPaid} / €${selectedStudent.feeAmount || 120}`}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1">
                  <button
                    onClick={() => handleToggleTranche(selectedStudent, 1)}
                    className={`p-3 rounded-lg border text-center transition-all ${
                      selectedStudent.tranche1
                        ? 'border-emerald-700 bg-emerald-950/60 text-emerald-300 font-bold'
                        : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="text-[10px] uppercase font-mono">1° Tranche (Oct)</div>
                    <div className="text-sm font-black mt-0.5">{selectedStudent.tranche1 ? '✓ Payée' : 'Non réglée'}</div>
                  </button>

                  <button
                    onClick={() => handleToggleTranche(selectedStudent, 2)}
                    className={`p-3 rounded-lg border text-center transition-all ${
                      selectedStudent.tranche2
                        ? 'border-emerald-700 bg-emerald-950/60 text-emerald-300 font-bold'
                        : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="text-[10px] uppercase font-mono">2° Tranche (Nov)</div>
                    <div className="text-sm font-black mt-0.5">{selectedStudent.tranche2 ? '✓ Payée' : 'Non réglée'}</div>
                  </button>

                  <button
                    onClick={() => handleToggleTranche(selectedStudent, 3)}
                    className={`p-3 rounded-lg border text-center transition-all ${
                      selectedStudent.tranche3
                        ? 'border-emerald-700 bg-emerald-950/60 text-emerald-300 font-bold'
                        : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="text-[10px] uppercase font-mono">3° Tranche (Déc)</div>
                    <div className="text-sm font-black mt-0.5">{selectedStudent.tranche3 ? '✓ Payée' : 'Non réglée'}</div>
                  </button>
                </div>

                <div className="text-xs bg-slate-900 p-2.5 rounded-lg border border-slate-800 space-y-1">
                  <div className="text-[10px] uppercase font-mono text-slate-400">Modalités & Remarques Enregistrées :</div>
                  <div className="font-semibold text-slate-200">{selectedStudent.paymentTerms || selectedStudent.paymentPlan || 'Standard'}</div>
                </div>
              </div>

              {/* General details */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-[10px] font-mono uppercase text-slate-400">Email</label>
                  <div className="text-slate-200 font-mono mt-0.5">{selectedStudent.email}</div>
                </div>
                <div>
                  <label className="text-[10px] font-mono uppercase text-slate-400">Téléphone</label>
                  <div className="text-slate-200 mt-0.5">{selectedStudent.phone || 'Non renseigné'}</div>
                </div>
                <div>
                  <label className="text-[10px] font-mono uppercase text-slate-400">Centre Régional</label>
                  <div className="text-slate-200 mt-0.5">{selectedStudent.localCentre}</div>
                </div>
                <div>
                  <label className="text-[10px] font-mono uppercase text-slate-400">Taux d'assiduité</label>
                  <div className="text-slate-200 font-bold mt-0.5">{selectedStudent.attendancePercentage}%</div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
              <button
                onClick={() => copyCredentials(selectedStudent)}
                className="px-3.5 py-1.5 rounded-lg border border-slate-700 bg-slate-800 text-xs font-semibold text-slate-200 hover:bg-slate-700 flex items-center gap-1.5"
              >
                <Copy className="h-3.5 w-3.5 text-amber-400" />
                Copier Identifiants
              </button>

              <button
                onClick={() => setSelectedStudent(null)}
                className="px-4 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-400"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Register New Student Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-slate-800 bg-slate-950 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Plus className="h-4 w-4 text-amber-400" />
                Inscrire un Nouvel Étudiant
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateStudent} className="p-6 space-y-3.5 overflow-y-auto flex-1">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Prénom</label>
                  <input
                    type="text"
                    value={newForm.firstName}
                    onChange={(e) => setNewForm({ ...newForm, firstName: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Nom</label>
                  <input
                    type="text"
                    value={newForm.lastName}
                    onChange={(e) => setNewForm({ ...newForm, lastName: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Email Institutionnel</label>
                <input
                  type="email"
                  value={newForm.email}
                  onChange={(e) => setNewForm({ ...newForm, email: e.target.value })}
                  placeholder="prenom.nom@student.zrbc.eu"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Pays</label>
                  <select
                    value={newForm.countryId}
                    onChange={(e) => {
                      const c = countries.find((item) => item.id === e.target.value);
                      setNewForm({
                        ...newForm,
                        countryId: e.target.value,
                        localCentre: c ? c.localCentre : 'Hub National',
                      });
                    }}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                  >
                    {countries.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.id})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Modalité de Paiement</label>
                  <select
                    value={newForm.paymentPlan}
                    onChange={(e) => setNewForm({ ...newForm, paymentPlan: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                  >
                    <option value="Pagamento 3 rate">Pagamento 3 rate</option>
                    <option value="Pagamento 2 rate">Pagamento 2 rate</option>
                    <option value="Saldo Unico">Saldo Unico (€120)</option>
                    <option value="Sponsor">Pris en charge par sponsor</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Remarques paiement / Accord</label>
                <input
                  type="text"
                  value={newForm.paymentTerms}
                  onChange={(e) => setNewForm({ ...newForm, paymentTerms: e.target.value })}
                  placeholder="ex: Pagamento 3 rate, 1° tranche prevista le 01/10"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-700 bg-slate-800 text-xs font-semibold text-slate-300 hover:bg-slate-700"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-400"
                >
                  Valider l'Inscription
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
