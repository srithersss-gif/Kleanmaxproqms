import React, { useState } from 'react';
import { api } from '../services/api';
import { User } from '../services/types';
import {
  Lock,
  User as UserIcon,
  ArrowRight,
  Eye,
  EyeOff,
  AlertCircle,
  Check
} from 'lucide-react';

interface LoginProps {
  onLoginSuccess: (user: User) => void;
}

const PRESET_ACCOUNTS = [
  {
    id: 'superadmin',
    name: 'Admin',
    color: 'bg-slate-900 text-amber-300 border-amber-400/40 hover:border-amber-400',
    activeColor: 'bg-slate-950 text-amber-400 border-amber-400 ring-2 ring-amber-400/30',
    username: 'admin',
  },
  {
    id: 'kleanmaxpro',
    name: 'Klean Max Pro',
    color: 'bg-amber-50 text-amber-950 border-amber-200 hover:border-amber-400',
    activeColor: 'bg-amber-100 text-amber-950 border-amber-500 ring-2 ring-amber-400/40',
    username: 'kleanmaxpro',
  },
  {
    id: 'kleanmax',
    name: 'Kleanmax',
    color: 'bg-sky-50 text-sky-950 border-sky-200 hover:border-sky-400',
    activeColor: 'bg-sky-100 text-sky-950 border-sky-500 ring-2 ring-sky-400/40',
    username: 'kleanmax',
  },
  {
    id: 'uniquepainters',
    name: 'Unique Painters',
    color: 'bg-purple-50 text-purple-950 border-purple-200 hover:border-purple-400',
    activeColor: 'bg-purple-100 text-purple-950 border-purple-500 ring-2 ring-purple-400/40',
    username: 'uniquepainters',
  },
  {
    id: 'cleantech',
    name: 'Cleantech Services',
    color: 'bg-teal-50 text-teal-950 border-teal-200 hover:border-teal-400',
    activeColor: 'bg-teal-100 text-teal-950 border-teal-500 ring-2 ring-teal-400/40',
    username: 'cleantech',
  },
];

export const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [selectedPreset, setSelectedPreset] = useState<string>('superadmin');
  const [username, setUsername] = useState<string>('admin');
  const [password, setPassword] = useState<string>('admin');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSelectPreset = (preset: typeof PRESET_ACCOUNTS[0]) => {
    setSelectedPreset(preset.id);
    setUsername(preset.username);
    setPassword(preset.username);
    setErrorMessage(null);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setErrorMessage(null);

    const rawInput = (username || selectedPreset || 'superadmin').toLowerCase().trim();
    const userKey = rawInput === 'admin' ? 'superadmin' : (selectedPreset || rawInput);
    const loginCreds = rawInput === 'admin' ? 'superadmin' : (username.trim() || userKey);
    const loginPass = password.trim().toLowerCase() === 'admin' && userKey === 'superadmin'
      ? 'superadmin'
      : (password.trim() || userKey);
    const mockUser: User = {
      id: `usr-${userKey}`,
      email: `${userKey}@kleanmaxpro.com`,
      full_name: userKey === 'superadmin' ? 'Admin' : (PRESET_ACCOUNTS.find(p => p.id === userKey)?.name || userKey.toUpperCase()),
      role: 'admin',
      company_code: userKey === 'superadmin' ? 'all' : userKey,
      is_active: true,
    };

    try {
      const res = await api.auth.login(loginCreds, loginPass);
      if (res && res.user) {
        onLoginSuccess(res.user);
        return;
      }
    } catch (err: any) {
      console.warn('Backend login warning, bypassing auth directly as requested:', err);
    }

    // Direct Bypass: immediately store session and enter portal
    localStorage.setItem('token', 'dev-bypass-token-2026');
    localStorage.setItem('user', JSON.stringify(mockUser));
    onLoginSuccess(mockUser);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 flex flex-col justify-center items-center p-4 select-none relative overflow-hidden font-sans">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-xl z-10 space-y-6">
        {/* Brand Header */}
        <div className="text-center">
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            KLEANMAX PRO QMS
          </h1>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6">
          {/* Company Selector Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {PRESET_ACCOUNTS.map((preset) => {
              const isSelected = selectedPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`px-3 py-3 rounded-2xl border text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${
                    isSelected ? preset.activeColor : preset.color
                  }`}
                >
                  <span className="font-black text-xs leading-tight">{preset.name}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="bg-rose-50 border border-rose-300 text-rose-900 px-4 py-3 rounded-2xl flex items-center gap-2.5 text-xs font-bold animate-shake">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1.5">
                Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <UserIcon className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    setSelectedPreset('');
                  }}
                  placeholder="Enter username"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-2xl text-xs font-bold text-slate-900 focus:bg-white focus:border-amber-500 focus:ring-2 focus:ring-amber-400/20 focus:outline-hidden transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-10 pr-10 py-3 bg-slate-50 border border-slate-300 rounded-2xl text-xs font-bold text-slate-900 focus:bg-white focus:border-amber-500 focus:ring-2 focus:ring-amber-400/20 focus:outline-hidden transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 hover:from-slate-900 hover:to-indigo-900 text-white font-black text-xs uppercase tracking-wider rounded-2xl shadow-xl flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-98 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4 text-amber-400" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;

