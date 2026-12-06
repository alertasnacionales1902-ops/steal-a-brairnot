import React, { useState, useEffect, useRef } from 'react';
import { soundManager } from './AudioEffects';
import { BrainrotType } from './BrainrotEntity';

export interface SavedAccountData {
  username: string;
  password: string;
  money: number;
  brainrots: { type: BrainrotType; accumulatedCash?: number }[];
  isAdmin?: boolean;
  createdAt?: number;
  lastLogin?: number;
}

interface AccountModalProps {
  isOpen: boolean;
  onSubmit: (accountData: {
    username: string;
    money: number;
    brainrots: { type: BrainrotType; accumulatedCash?: number }[];
    isAdmin: boolean;
    isAdminSkin: boolean;
  }) => void;
}

const STORAGE_ACCOUNTS_KEY = 'brainrot_game_accounts_v1';
const STORAGE_CURRENT_USER_KEY = 'brainrot_current_active_user';

export const getSavedAccounts = (): Record<string, SavedAccountData> => {
  try {
    const raw = localStorage.getItem(STORAGE_ACCOUNTS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

export const saveUserProgress = (
  username: string,
  money: number,
  brainrots: { type: BrainrotType; accumulatedCash?: number }[]
) => {
  if (!username) return;
  try {
    const accounts = getSavedAccounts();
    const existing = accounts[username.toLowerCase()] || {
      username,
      password: '',
      money: 100,
      brainrots: [],
      createdAt: Date.now(),
    };

    existing.money = money;
    existing.brainrots = brainrots;
    existing.lastLogin = Date.now();

    accounts[username.toLowerCase()] = existing;
    localStorage.setItem(STORAGE_ACCOUNTS_KEY, JSON.stringify(accounts));
    localStorage.setItem(STORAGE_CURRENT_USER_KEY, username);
  } catch (err) {
    console.error('Error saving user progress:', err);
  }
};

export const AccountCreationModal: React.FC<AccountModalProps> = ({ isOpen, onSubmit }) => {
  const [mode, setMode] = useState<'register' | 'login'>('register');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const isAdminCandidate = username.trim().toLowerCase() === 'xdeder3';

  const handleRegisterOrLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const cleanUsername = username.trim();
    if (!cleanUsername) {
      setError('¡Por favor ingresa un nombre de usuario!');
      return;
    }

    if (cleanUsername.length < 3) {
      setError('El nombre debe tener al menos 3 caracteres.');
      return;
    }

    // Special Admin Account Handler: "Xdeder3"
    // "pero si pones al crear la cuenta: "Xdeder3"
    // atomaticamente,te pida una contraseña (QUE ES bestbrainrotforever)
    // y te meta al juego con la skin de admin."
    if (cleanUsername.toLowerCase() === 'xdeder3') {
      if (!password) {
        setError('👑 Cuenta de Admin Xdeder3 detectada. Ingresa la contraseña obligatoria.');
        return;
      }
      if (password !== 'bestbrainrotforever' && password !== 'bestbrainrotforever26') {
        soundManager.playClick();
        setError('❌ Contraseña incorrecta para el Administrador Xdeder3.');
        return;
      }

      // Admin verification successful!
      soundManager.playRareSpawnChime();
      setSuccessMsg('👑 ¡Bienvenido, Creador / Admin Xdeder3! Skin de Admin activada.');

      // Load or initialize admin account
      const accounts = getSavedAccounts();
      const adminData = accounts['xdeder3'] || {
        username: 'Xdeder3',
        password,
        money: 5000,
        brainrots: [],
        isAdmin: true,
        createdAt: Date.now(),
      };

      saveUserProgress('Xdeder3', adminData.money, adminData.brainrots);

      setTimeout(() => {
        onSubmit({
          username: 'Xdeder3',
          money: adminData.money,
          brainrots: adminData.brainrots,
          isAdmin: true,
          isAdminSkin: true,
        });
      }, 700);
      return;
    }

    // Regular Account logic
    if (!password) {
      setError('¡Por favor ingresa una contraseña para guardar tu progreso!');
      return;
    }

    if (mode === 'register') {
      if (password.length < 4) {
        setError('La contraseña debe tener al menos 4 caracteres.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Las contraseñas no coinciden.');
        return;
      }

      const accounts = getSavedAccounts();
      if (accounts[cleanUsername.toLowerCase()]) {
        setError('¡Esta cuenta ya existe! Ve a "Iniciar Sesión" con tu contraseña.');
        return;
      }

      // Create new account
      const newAcc: SavedAccountData = {
        username: cleanUsername,
        password,
        money: 100, // 100 € initial money
        brainrots: [],
        isAdmin: false,
        createdAt: Date.now(),
        lastLogin: Date.now(),
      };
      accounts[cleanUsername.toLowerCase()] = newAcc;
      localStorage.setItem(STORAGE_ACCOUNTS_KEY, JSON.stringify(accounts));
      localStorage.setItem(STORAGE_CURRENT_USER_KEY, cleanUsername);

      soundManager.playCoin();
      setSuccessMsg(`¡Cuenta "${cleanUsername}" creada con éxito! Progreso guardado.`);
      setTimeout(() => {
        onSubmit({
          username: cleanUsername,
          money: newAcc.money,
          brainrots: newAcc.brainrots,
          isAdmin: false,
          isAdminSkin: false,
        });
      }, 600);
    } else {
      // Login mode
      const accounts = getSavedAccounts();
      const userKey = cleanUsername.toLowerCase();
      const existing = accounts[userKey];

      if (!existing) {
        setError('No se encontró ninguna cuenta con este nombre. ¡Crea una nueva en "Crear Cuenta"!');
        return;
      }

      if (existing.password !== password) {
        soundManager.playClick();
        setError('❌ Contraseña incorrecta.');
        return;
      }

      soundManager.playCoin();
      setSuccessMsg(`¡Bienvenido de nuevo, ${existing.username}!`);
      existing.lastLogin = Date.now();
      accounts[userKey] = existing;
      localStorage.setItem(STORAGE_ACCOUNTS_KEY, JSON.stringify(accounts));
      localStorage.setItem(STORAGE_CURRENT_USER_KEY, existing.username);

      setTimeout(() => {
        onSubmit({
          username: existing.username,
          money: existing.money,
          brainrots: existing.brainrots,
          isAdmin: !!existing.isAdmin,
          isAdminSkin: !!existing.isAdmin,
        });
      }, 600);
    }
  };

  return (
    <div
      id="account-creation-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 backdrop-blur-[4px] p-3 sm:p-4 animate-in fade-in duration-300 select-none overflow-hidden"
    >
      {/* Subtle vignette so the live 3D map corner view behind the modal stands out */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at center, rgba(15,23,42,0.12) 0%, rgba(2,6,23,0.65) 100%)',
        }}
      />

      {/* Main Authentication Card */}
      <div
        id="account-creation-card"
        className="relative z-10 w-full max-w-md bg-slate-950/90 border-4 border-slate-800/90 shadow-[0_0_60px_rgba(0,0,0,0.85)] rounded-3xl p-6 sm:p-7 text-white flex flex-col items-center backdrop-blur-xl"
      >
        {/* Roblox Square Logo icon with tilt */}
        <div className="relative -mt-12 mb-3">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-rose-600 to-rose-700 border-4 border-white shadow-2xl flex items-center justify-center transform -rotate-12 hover:rotate-0 transition-transform">
            <div className="w-6 h-6 rounded-md bg-white transform rotate-12" />
          </div>
        </div>

        {/* Title */}
        <h2 className="text-2xl sm:text-3xl font-black text-center tracking-tight text-white uppercase drop-shadow-md">
          {mode === 'register' ? 'Crear Cuenta' : 'Iniciar Sesión'}
        </h2>
        <p className="text-xs text-slate-300 text-center mb-4 mt-0.5 max-w-xs">
          Guarda todo tu progreso (dinero, brainrots y nivel) en tu navegador.
        </p>

        {/* Mode Switch Tabs */}
        <div className="flex w-full bg-slate-900 border border-slate-800 rounded-xl p-1 mb-4">
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              setMode('register');
              setError('');
              setSuccessMsg('');
            }}
            className={`flex-1 py-2 text-xs font-black uppercase rounded-lg transition-all ${
              mode === 'register'
                ? 'bg-rose-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Crear Cuenta
          </button>
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              setMode('login');
              setError('');
              setSuccessMsg('');
            }}
            className={`flex-1 py-2 text-xs font-black uppercase rounded-lg transition-all ${
              mode === 'login'
                ? 'bg-rose-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Iniciar Sesión
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleRegisterOrLogin} className="w-full flex flex-col gap-3">
          {/* Username */}
          <div>
            <label className="block text-[11px] font-black uppercase tracking-wider text-slate-300 mb-1">
              Nombre de Usuario (Roblox):
            </label>
            <input
              type="text"
              autoFocus
              maxLength={18}
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (error) setError('');
              }}
              placeholder="Ej: SkibidiGamer, Xdeder3..."
              className={`w-full px-4 py-3 bg-slate-900/90 border-2 rounded-xl text-white font-bold text-sm outline-none transition-all ${
                isAdminCandidate
                  ? 'border-amber-400 ring-2 ring-amber-400/40 bg-amber-950/30'
                  : 'border-slate-700 focus:border-rose-500'
              }`}
            />
          </div>

          {/* Admin Banner if Xdeder3 typed */}
          {isAdminCandidate && (
            <div className="p-2.5 rounded-xl bg-amber-500/20 border border-amber-400/50 flex items-center gap-2.5 text-xs text-amber-300 animate-in fade-in duration-200">
              <span className="text-xl">👑</span>
              <div>
                <p className="font-black">¡Cuenta de Admin Detectada!</p>
                <p className="text-[10px] text-amber-200/90">
                  Ingresa tu contraseña para entrar con tu skin exclusiva de Admin.
                </p>
              </div>
            </div>
          )}

          {/* Password */}
          <div>
            <label className="block text-[11px] font-black uppercase tracking-wider text-slate-300 mb-1">
              {isAdminCandidate ? 'Contraseña de Administrador:' : 'Contraseña:'}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError('');
              }}
              placeholder={
                isAdminCandidate
                  ? 'Introduce la contraseña de Admin...'
                  : 'Contraseña para guardar tu progreso...'
              }
              className="w-full px-4 py-3 bg-slate-900/90 border-2 border-slate-700 focus:border-rose-500 rounded-xl text-white font-bold text-sm outline-none transition-all"
            />
          </div>

          {/* Confirm Password (only in register mode for normal users) */}
          {mode === 'register' && !isAdminCandidate && (
            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-slate-300 mb-1">
                Confirmar Contraseña:
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Repite tu contraseña..."
                className="w-full px-4 py-3 bg-slate-900/90 border-2 border-slate-700 focus:border-rose-500 rounded-xl text-white font-bold text-sm outline-none transition-all"
              />
            </div>
          )}

          {/* Feedback messages */}
          {error && (
            <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-bold animate-in shake">
              {error}
            </div>
          )}
          {successMsg && (
            <div className="p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
              {successMsg}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className={`w-full mt-2 py-3.5 px-6 rounded-xl font-black text-sm uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] ${
              isAdminCandidate
                ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-amber-500/30'
                : 'bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white shadow-rose-600/30'
            }`}
          >
            <span>
              {isAdminCandidate
                ? '👑 ENTRAR COMO ADMIN'
                : mode === 'register'
                ? 'CREAR CUENTA Y ENTRAR'
                : 'INICIAR SESIÓN Y JUGAR'}
            </span>
            <span>▶</span>
          </button>
        </form>

        {/* Small footer tip */}
        <p className="text-[10px] text-slate-400 mt-3 text-center">
          Todo tu dinero y brainrots se guardan localmente para tus próximas partidas.
        </p>
      </div>
    </div>
  );
};
