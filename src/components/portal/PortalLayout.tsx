import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ROLES_LIST } from '../../data/mockData';
import {
  LayoutDashboard,
  Users,
  Building2,
  BookOpen,
  CalendarCheck,
  Languages,
  FolderKanban,
  Award,
  CreditCard,
  ClipboardList,
  ShieldAlert,
  ChevronRight,
  Shield,
  UserCheck,
  Database,
  LogOut,
  Lock,
  KeyRound,
} from 'lucide-react';

interface PortalLayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenAuthModal?: () => void;
}

export const PortalLayout: React.FC<PortalLayoutProps> = ({
  children,
  activeTab,
  setActiveTab,
  onOpenAuthModal,
}) => {
  const { currentRole, roleScopeCountry, countries, currentUser, logout, setIsChangePasswordOpen } = useApp();

  const currentRoleMeta = ROLES_LIST.find((r) => r.role === currentRole) || ROLES_LIST[0];
  const scopeCountryName = countries.find((c) => c.id === roleScopeCountry)?.name || roleScopeCountry || 'France';

  // Navigation Items with RBAC visibility rules
  const navItems = [
    {
      id: 'dashboard',
      label: 'European Dashboard',
      icon: LayoutDashboard,
      allowedRoles: ['european_director', 'deputy_director', 'general_secretariat', 'academic_office', 'translation_office', 'technical_office'],
    },
    {
      id: 'students',
      label: 'Student Register',
      icon: Users,
      allowedRoles: ['european_director', 'deputy_director', 'general_secretariat', 'academic_office', 'country_coordinator', 'technical_office'],
    },
    {
      id: 'country',
      label: 'Country Management',
      icon: Building2,
      allowedRoles: ['european_director', 'deputy_director', 'general_secretariat', 'country_coordinator'],
    },
    {
      id: 'lms',
      label: 'Learning Portal / LMS',
      icon: BookOpen,
      allowedRoles: ['student', 'teacher', 'academic_office', 'general_secretariat', 'european_director', 'deputy_director'],
    },
    {
      id: 'attendance',
      label: 'Attendance Register',
      icon: CalendarCheck,
      allowedRoles: ['teacher', 'general_secretariat', 'academic_office', 'country_coordinator', 'european_director'],
    },
    {
      id: 'translation',
      label: 'Translation Workflow',
      icon: Languages,
      allowedRoles: ['translation_office', 'translator', 'academic_office', 'european_director', 'general_secretariat'],
    },
    {
      id: 'documents',
      label: 'Document Repository',
      icon: FolderKanban,
      allowedRoles: ['european_director', 'deputy_director', 'general_secretariat', 'academic_office', 'translation_office', 'technical_office', 'country_coordinator', 'teacher', 'student'],
    },
    {
      id: 'exams',
      label: 'Exams & Certificates',
      icon: Award,
      allowedRoles: ['academic_office', 'general_secretariat', 'european_director', 'teacher', 'student'],
    },
    {
      id: 'finance',
      label: 'Finance & Payments',
      icon: CreditCard,
      allowedRoles: ['general_secretariat', 'european_director', 'deputy_director', 'country_coordinator'],
    },
    {
      id: 'governance',
      label: 'Meetings & Issues',
      icon: ClipboardList,
      allowedRoles: ['european_director', 'deputy_director', 'general_secretariat', 'academic_office', 'translation_office', 'technical_office', 'country_coordinator'],
    },
    {
      id: 'audit',
      label: 'Audit & Security',
      icon: ShieldAlert,
      allowedRoles: ['technical_office', 'european_director', 'general_secretariat'],
    },
    {
      id: 'database',
      label: 'Admin Database Studio',
      icon: Database,
      allowedRoles: ['technical_office', 'european_director', 'deputy_director', 'general_secretariat'],
    },
  ];

  // Filter tabs allowed for current role
  const visibleNavItems = navItems.filter((item) =>
    item.allowedRoles.includes(currentRole)
  );

  // Check if current active tab is authorized for current role
  const currentTabAllowed = visibleNavItems.some((item) => item.id === activeTab);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 border-r border-slate-800 bg-slate-900/90 shrink-0 flex flex-col">
        {/* Active Role & User Context Card */}
        <div className="p-4 border-b border-slate-800 bg-slate-950/60">
          <div className="text-[10px] uppercase font-bold text-amber-400 tracking-wider mb-1.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Shield className="h-3 w-3" />
              Profil Habilité
            </span>
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" title="MFA Verified"></span>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-900 p-2.5 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${currentRoleMeta.badgeColor}`}>
                {currentRoleMeta.title}
              </span>
              {currentUser?.isSuperAdmin && (
                <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-purple-950 text-purple-300 border border-purple-800">
                  ROOT
                </span>
              )}
            </div>

            <div className="text-xs font-semibold text-slate-200 flex items-center gap-1">
              <UserCheck className="h-3.5 w-3.5 text-slate-400" />
              <span className="truncate">{currentUser?.name || currentRoleMeta.defaultUser}</span>
            </div>

            {(currentRole === 'student' || currentUser?.username?.startsWith('ZRBC-')) && (
              <div className="bg-slate-950 px-2 py-1 rounded border border-slate-800 text-[10px] font-mono flex items-center justify-between">
                <span className="text-slate-400">Username:</span>
                <span className="font-bold text-amber-300">{currentUser?.username || currentUser?.id}</span>
              </div>
            )}

            <div className="text-[10px] text-slate-400 font-mono pt-1 border-t border-slate-800/80 flex items-center justify-between">
              <span className="truncate">
                Périmètre: {currentRole === 'country_coordinator' ? `Pays (${scopeCountryName})` : currentRoleMeta.scope}
              </span>
            </div>

            {currentUser?.mustChangePassword && (
              <button
                onClick={() => setIsChangePasswordOpen(true)}
                className="w-full text-[10px] font-bold py-1 px-2 rounded bg-amber-500/20 border border-amber-500/50 text-amber-300 hover:bg-amber-500/30 transition-colors flex items-center justify-center gap-1.5 animate-pulse"
                title="Modifier le mot de passe générique 'password'"
              >
                <KeyRound className="h-3 w-3" />
                <span>Modifier mot de passe initial</span>
              </button>
            )}

            {/* Quick Switch Profile / Change Password / Logout buttons */}
            <div className="pt-1.5 border-t border-slate-800/80 flex items-center gap-1.5">
              {onOpenAuthModal && (
                <button
                  onClick={onOpenAuthModal}
                  className="flex-1 text-[10px] font-medium py-1 px-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors flex items-center justify-center gap-1"
                >
                  <KeyRound className="h-3 w-3 text-amber-400" />
                  Changer profil
                </button>
              )}
              <button
                onClick={() => setIsChangePasswordOpen(true)}
                title="Modifier mon mot de passe"
                className="p-1 rounded bg-slate-800 hover:bg-amber-950/60 text-slate-400 hover:text-amber-300 transition-colors"
              >
                <Lock className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={logout}
                title="Déconnexion"
                className="p-1 rounded bg-slate-800 hover:bg-rose-950/80 text-slate-400 hover:text-rose-300 transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Portal Nav Links */}
        <nav className="p-3 space-y-1 flex-1 overflow-y-auto">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center justify-between transition-colors ${
                  isActive
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-slate-100'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`h-4 w-4 ${isActive ? 'text-amber-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {isActive && <ChevronRight className="h-3.5 w-3.5 text-amber-400" />}
              </button>
            );
          })}
        </nav>

        {/* Bottom Security Info */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/80 text-[10px] text-slate-400 space-y-1">
          <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
            <Shield className="h-3 w-3" />
            <span>MFA & Audit Logs Actifs</span>
          </div>
          <div>Siège Central : Via Trecella, 24 — 20062 Cassano D&apos;Adda (Milano)</div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl">
        {/* Banner Alert for First Login & Temporary Password */}
        {currentUser?.mustChangePassword && (
          <div className="mb-6 p-4 rounded-2xl border border-amber-500/50 bg-gradient-to-r from-amber-950/60 via-slate-900 to-slate-900 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-in fade-in">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
                <KeyRound className="h-5 w-5" />
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-950 px-2 py-0.5 rounded border border-amber-800">
                    Première Connexion Étudiant
                  </span>
                  <span className="text-[11px] font-mono font-bold text-slate-300">
                    ID : {currentUser.username || currentUser.id}
                  </span>
                </div>
                <p className="text-xs text-slate-200">
                  Vous utilisez actuellement le mot de passe initial générique <code className="text-amber-300 font-mono font-bold">password</code>. Veuillez définir votre mot de passe personnel pour sécuriser votre compte.
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsChangePasswordOpen(true)}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shrink-0 transition-colors shadow-lg shadow-amber-500/20 flex items-center gap-1.5"
            >
              <KeyRound className="h-4 w-4" />
              <span>Personnaliser mon mot de passe</span>
            </button>
          </div>
        )}

        {!currentTabAllowed ? (
          <div className="rounded-xl border border-rose-900/60 bg-rose-950/20 p-8 text-center max-w-xl mx-auto my-12 space-y-4">
            <div className="h-16 w-16 rounded-full bg-rose-950 border border-rose-800 flex items-center justify-center text-rose-400 mx-auto">
              <Lock className="h-8 w-8" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-rose-200">Accès Restreint par Rôle (RBAC)</h3>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Votre profil actuel (<strong>{currentRoleMeta.title}</strong>) ne possède pas les habilitations nécessaires pour accéder au module <strong>'{activeTab}'</strong>.
              </p>
            </div>
            <div className="pt-2 flex items-center justify-center gap-3">
              <button
                onClick={() => setActiveTab(visibleNavItems[0]?.id || 'dashboard')}
                className="px-4 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-400 transition-colors"
              >
                Retour aux modules autorisés
              </button>
              {onOpenAuthModal && (
                <button
                  onClick={onOpenAuthModal}
                  className="px-4 py-2 rounded-lg border border-slate-700 bg-slate-800 text-xs text-slate-200 hover:bg-slate-700"
                >
                  Changer de compte
                </button>
              )}
            </div>
          </div>
        ) : (
          children
        )}
      </main>
    </div>
  );
};
