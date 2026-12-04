import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { LanguageSelector } from './LanguageSelector';
import {
  Video,
  FolderOpen,
  Users,
  Menu,
  X,
  Lock,
  User,
  LogOut,
  GraduationCap,
  Shield,
  BookOpen,
} from 'lucide-react';

interface NavbarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  onOpenZoomModal: () => void;
  onOpenAuthModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  setCurrentView,
  onOpenZoomModal,
  onOpenAuthModal,
}) => {
  const { t, currentUser, logout, totalCohortCount } = useApp();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'home', label: t('navHome') },
    { id: 'programme', label: t('navProgramme') },
    { id: 'materiel', label: t('navMaterials') },
    { id: 'inscrits', label: `${t('navStudents')} (${totalCohortCount})` },
    { id: 'admissions', label: t('navAdmissions') },
    { id: 'contact', label: t('navContact') },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/95 backdrop-blur shadow-xl">
      {/* Top Institutional Bar */}
      <div className="bg-gradient-to-r from-amber-950/90 via-slate-950 to-amber-950/90 border-b border-amber-900/30 px-4 py-1.5 text-[11px] text-slate-300">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="font-extrabold text-amber-300 tracking-wide">
              ZRBC EUROPE
            </span>
            <span className="text-slate-600 hidden sm:inline">•</span>
            <span className="text-slate-300 hidden sm:inline">
              Siège Central : Via Trecella, 24 — 20062 Cassano D'Adda (Milano), Italie — Direction : Bishop Njila Pierick
            </span>
          </div>

          <div className="flex items-center gap-4">
            {currentUser ? (
              <div className="flex items-center gap-2">
                <span className="text-emerald-400 font-bold flex items-center gap-1 text-[11px]">
                  <User className="h-3 w-3" />
                  {currentUser.name}
                </span>
                <button
                  onClick={logout}
                  className="text-rose-400 hover:text-rose-300 font-semibold text-[10px] underline ml-1"
                >
                  Déconnexion
                </button>
              </div>
            ) : (
              <span className="text-slate-400 hidden md:inline text-[10px]">
                Promotion 2026 : {totalCohortCount} étudiants inscrits
              </span>
            )}
            <LanguageSelector compact />
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-18 items-center justify-between gap-4">
          {/* Logo Brand */}
          <div
            onClick={() => setCurrentView('home')}
            className="flex items-center gap-3.5 cursor-pointer group py-2"
          >
            <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-amber-500 via-amber-600 to-amber-700 flex items-center justify-center text-slate-950 font-black text-lg shadow-lg shadow-amber-500/25 group-hover:scale-105 transition-transform border border-amber-300/40">
              ZR
            </div>
            <div>
              <div className="text-base sm:text-lg font-black tracking-tight text-slate-100 group-hover:text-amber-300 transition-colors leading-tight">
                ZRBC EUROPE
              </div>
              <div className="text-[10px] sm:text-[11px] font-medium text-slate-400 tracking-wider">
                Zion Raju International Bible College
              </div>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id)}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                  currentView === item.id
                    ? 'text-amber-400 bg-amber-500/10 border border-amber-500/30 shadow-sm'
                    : 'text-slate-300 hover:text-slate-100 hover:bg-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Action CTAs */}
          <div className="hidden sm:flex items-center gap-2.5">
            {/* Live Zoom Button */}
            <button
              onClick={onOpenZoomModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-xs font-black shadow-md shadow-amber-500/20 transition-all transform hover:-translate-y-0.5"
            >
              <Video className="h-4 w-4" />
              <span>Direct Zoom</span>
            </button>

            {/* Portal / Account Button */}
            <button
              onClick={() => setCurrentView('espace')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition-all ${
                currentView === 'espace'
                  ? 'border-amber-500 bg-amber-500 text-slate-950'
                  : 'border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200'
              }`}
            >
              {currentUser ? (
                <>
                  <User className="h-4 w-4 text-emerald-400" />
                  <span>Mon Espace</span>
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4 text-amber-400" />
                  <span>Espace Inscrits</span>
                </>
              )}
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex sm:hidden items-center gap-2">
            <button
              onClick={onOpenZoomModal}
              className="p-2 rounded-xl bg-amber-500 text-slate-950 font-bold"
              title="Cours Zoom"
            >
              <Video className="h-5 w-5" />
            </button>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-xl border border-slate-800 bg-slate-900 text-slate-300 hover:text-slate-100"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="sm:hidden border-t border-slate-800 bg-slate-950 p-4 space-y-2 animate-fade-in">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setCurrentView(item.id);
                setIsMobileMenuOpen(false);
              }}
              className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-bold ${
                currentView === item.id
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:bg-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-3 border-t border-slate-800 space-y-2">
            <button
              onClick={() => {
                setCurrentView('espace');
                setIsMobileMenuOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-slate-700 bg-slate-900 text-slate-200 font-bold text-xs"
            >
              <Lock className="h-4 w-4 text-amber-400" />
              <span>{currentUser ? 'Mon Espace Personnel' : 'Espace Inscrits / Connexion'}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
