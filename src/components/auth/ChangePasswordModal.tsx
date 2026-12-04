import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  KeyRound,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  X,
  Eye,
  EyeOff,
} from 'lucide-react';

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  isFirstLogin?: boolean;
}

export const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({
  isOpen,
  onClose,
  isFirstLogin = false,
}) => {
  const { currentUser, changePassword } = useApp();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setShowPassword(false);
      setErrorMsg(null);
      setSuccessMsg(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const roleLabel =
    currentUser?.role === 'country_coordinator'
      ? `Coordonateur National (${currentUser.countryId || 'Pays'})`
      : currentUser?.role === 'general_secretariat' || currentUser?.role === 'european_director'
      ? 'Secrétariat Général / Direction'
      : 'Étudiant Inscrit';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (newPassword.length < 6) {
      setErrorMsg('Le nouveau mot de passe doit comporter au moins 6 caractères.');
      return;
    }

    if (newPassword.toLowerCase() === 'password') {
      setErrorMsg('Veuillez choisir un mot de passe différent du mot de passe temporaire initial.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('Les mots de passe saisis ne correspondent pas.');
      return;
    }

    setIsLoading(true);
    try {
      const ok = await changePassword(newPassword, !isFirstLogin ? currentPassword : undefined);
      if (ok) {
        setSuccessMsg('Votre mot de passe personnel a été enregistré avec succès !');
        setTimeout(() => {
          onClose();
        }, 1200);
      } else {
        setErrorMsg('Échec de la modification du mot de passe. Veuillez vérifier le mot de passe actuel.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Une erreur est survenue.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-md rounded-2xl border border-amber-500/40 bg-slate-900 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 bg-gradient-to-r from-amber-950/80 via-slate-900 to-slate-900 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold tracking-widest text-amber-400 bg-amber-950 px-2 py-0.5 rounded border border-amber-800">
                  {isFirstLogin ? '1ère Connexion Obligatoire' : 'Sécurité du Compte'}
                </span>
              </div>
              <h2 className="text-base font-black text-slate-100 mt-0.5">
                {isFirstLogin ? 'Personnalisez votre mot de passe' : 'Modifier le mot de passe'}
              </h2>
            </div>
          </div>

          {!isFirstLogin && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Account Info Badge */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 flex items-center justify-between gap-3">
            <div>
              <div className="text-[10px] uppercase font-mono text-slate-400">Identifiant (UserID)</div>
              <div className="text-sm font-mono font-bold text-amber-300">
                {currentUser?.username || currentUser?.id}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] text-slate-400">{roleLabel}</div>
              <div className="text-xs font-semibold text-slate-200">{currentUser?.name}</div>
            </div>
          </div>

          {isFirstLogin && (
            <p className="text-xs text-amber-200/90 leading-relaxed bg-amber-950/30 border border-amber-900/50 p-3 rounded-lg">
              Pour protéger les données personnelles (RGPD), vous devez remplacer votre mot de passe temporaire par un mot de passe personnel d&apos;au moins 6 caractères dès votre première connexion.
            </p>
          )}

          {errorMsg && (
            <div className="p-3 rounded-lg border border-rose-800 bg-rose-950/60 text-rose-200 text-xs flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-lg border border-emerald-800 bg-emerald-950/60 text-emerald-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {!isFirstLogin && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Mot de passe actuel
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Entrez votre mot de passe actuel"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-amber-500 focus:outline-none"
                  required
                />
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-300">
                  Nouveau mot de passe personnel (min. 6 caractères)
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-[11px] text-slate-400 hover:text-slate-200 flex items-center gap-1"
                >
                  {showPassword ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                  {showPassword ? 'Masquer' : 'Afficher'}
                </button>
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 6 caractères"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-amber-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Confirmer le nouveau mot de passe
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirmez votre nouveau mot de passe"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-amber-500 focus:outline-none"
                required
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full rounded-lg bg-amber-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors shadow-md shadow-amber-500/20 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <ShieldCheck className="h-4 w-4" />
                {isLoading ? 'Enregistrement...' : 'Enregistrer mon nouveau mot de passe'}
              </button>
            </div>
          </form>
        </div>

        <div className="p-3.5 border-t border-slate-800 bg-slate-950 text-center text-[11px] text-slate-500">
          Chiffrement sécurisé • Authentification centralisée ZRBC Europe
        </div>
      </div>
    </div>
  );
};
