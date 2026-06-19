/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { getUsers, saveCurrentUser } from '../utils/storage';
import { ShieldCheck, UserCheck, Key, RefreshCw, Layers } from 'lucide-react';

interface AuthScreensProps {
  onLoginSuccess: (user: User) => void;
  isDark: boolean;
}

export const AuthScreens: React.FC<AuthScreensProps> = ({ onLoginSuccess, isDark }) => {
  const [view, setView] = useState<'login' | 'register' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('Sales Executive');
  
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    const users = getUsers();
    const matched = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!matched) {
      setErrorMsg('No user registered with this email address.');
      return;
    }

    if (matched.password && matched.password !== password) {
      setErrorMsg('Incorrect password. Please try again.');
      return;
    }

    // Success
    saveCurrentUser(matched);
    onLoginSuccess(matched);
  };

  const handleQuickLogin = (emailStr: string, passwordStr: string) => {
    setEmail(emailStr);
    setPassword(passwordStr);
    
    // Auto submit to make testing fast and comfortable!
    const users = getUsers();
    const matched = users.find(u => u.email.toLowerCase() === emailStr.toLowerCase());
    if (matched) {
      saveCurrentUser(matched);
      onLoginSuccess(matched);
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    if (!name || !email || !password) {
      setErrorMsg('All fields are required.');
      return;
    }

    const users = getUsers();
    const exists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      setErrorMsg('Email already in use.');
      return;
    }

    const newUser: User = {
      id: 'usr-' + Date.now(),
      name,
      email,
      role,
      password,
      avatarUrl: name.toLowerCase().includes('sarah')
        ? 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80'
        : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'
    };

    users.push(newUser);
    localStorage.setItem('apex_crm_users', JSON.stringify(users));

    setInfoMsg(`Registration successful for ${name}! Please sign in now.`);
    setView('login');
    // Clear registration parameters
    setName('');
    setEmail('');
    setPassword('');
  };

  const handleForgot = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    if (!email) {
      setErrorMsg('Please input your email.');
      return;
    }

    setInfoMsg('Simulated password reset email dispatched! Check your mock inbox.');
    setEmail('');
    setTimeout(() => {
      setView('login');
    }, 2500);
  };

  return (
    <div 
      id="auth-screen-layout" 
      className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 px-4 transition-colors"
    >
      <div className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl p-8 overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-indigo-600"></div>

        {/* Brand logo header */}
        <div className="flex flex-col items-center mb-6 text-center">
          <div className="h-12 w-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-lg mb-3">
            <Layers className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">Apex CRM Suite</h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Enterprise Customer Lifecycle & Sales Hub</p>
        </div>

        {/* Feedback alerts */}
        {errorMsg && (
          <div id="auth-error-alert" className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 text-xs border border-red-200 dark:border-red-900/60 transition-all font-medium">
            {errorMsg}
          </div>
        )}
        {infoMsg && (
          <div id="auth-info-alert" className="mb-4 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 text-xs border border-emerald-200 dark:border-emerald-900/60 transition-all font-medium">
            {infoMsg}
          </div>
        )}

        {/* VIEW 1: LOGIN */}
        {view === 'login' && (
          <form id="login-form" onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Email address</label>
              <input
                type="email"
                required
                className="w-full text-sm px-3 py-2 rounded-lg border bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-950 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-600"
                placeholder="you@company.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">Password</label>
                <button
                  type="button"
                  onClick={() => setView('forgot')}
                  className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <input
                type="password"
                required
                className="w-full text-sm px-3 py-2 rounded-lg border bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-950 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-600"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium text-sm transition-all focus:ring-2 focus:ring-indigo-500 hover:shadow-md cursor-pointer"
            >
              Sign In to Account
            </button>

            {/* Quick Login Section */}
            <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-2.5 text-center">
                Quick Single-Click Demo Access
              </span>
              <div className="grid grid-cols-2 gap-2" id="quick-login-grid">
                <button
                  type="button"
                  onClick={() => handleQuickLogin('admin@crm.com', 'admin123')}
                  className="p-2.5 border rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 border-zinc-250 dark:border-zinc-700 text-left transition-all hover:scale-[1.02] cursor-pointer"
                >
                  <div className="flex items-center gap-1 text-xs font-bold text-zinc-800 dark:text-zinc-100">
                    <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                    <span>John (Admin)</span>
                  </div>
                  <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">Full access & stats</p>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('sales@crm.com', 'sales123')}
                  className="p-2.5 border rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 border-zinc-250 dark:border-zinc-700 text-left transition-all hover:scale-[1.02] cursor-pointer"
                >
                  <div className="flex items-center gap-1 text-xs font-bold text-zinc-800 dark:text-zinc-100">
                    <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Sarah (Sales)</span>
                  </div>
                  <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">Exec deals & notes</p>
                </button>
              </div>
            </div>

            <div className="text-center pt-2">
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                New to Apex CRM?{' '}
                <button
                  type="button"
                  onClick={() => setView('register')}
                  className="font-semibold text-indigo-600 hover:underline cursor-pointer"
                >
                  Create an account
                </button>
              </span>
            </div>
          </form>
        )}

        {/* VIEW 2: REGISTER */}
        {view === 'register' && (
          <form id="register-form" onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1 font-sans">Full Name</label>
              <input
                type="text"
                required
                className="w-full text-sm px-3 py-2 rounded-lg border bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-950 dark:text-white focus:outline-hidden"
                placeholder="eg. David Miller"
                value={name}
                onChange={e => setName(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Email address</label>
              <input
                type="email"
                required
                className="w-full text-sm px-3 py-2 rounded-lg border bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-950 dark:text-white focus:outline-hidden"
                placeholder="you@company.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Password</label>
              <input
                type="password"
                required
                className="w-full text-sm px-3 py-2 rounded-lg border bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-950 dark:text-white focus:outline-hidden"
                placeholder="Minimum 6 characters"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Assign User Role</label>
              <select
                className="w-full text-sm px-3 py-2 rounded-lg border bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-100 dark:text-white focus:outline-hidden"
                value={role}
                onChange={e => setRole(e.target.value as UserRole)}
              >
                <option value="Admin">Admin (Full System Controls)</option>
                <option value="Sales Executive">Sales Executive (Deals & Tasks)</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium text-sm transition-all cursor-pointer"
            >
              Configure Account
            </button>

            <div className="text-center pt-2">
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                Already registered?{' '}
                <button
                  type="button"
                  onClick={() => setView('login')}
                  className="font-semibold text-indigo-600 hover:underline cursor-pointer"
                >
                  Sign in
                </button>
              </span>
            </div>
          </form>
        )}

        {/* VIEW 3: FORGOT PASSWORD */}
        {view === 'forgot' && (
          <form id="forgot-form" onSubmit={handleForgot} className="space-y-4">
            <h2 className="text-sm font-semibold text-zinc-850 dark:text-zinc-200 mb-2 flex items-center gap-1.5">
              <Key className="w-4 h-4 text-indigo-600" />
              Reset My Credentials
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed mb-4">
              Enter your corporate email address. If an account is connected, we will simulate dispatching credentials keys to restore access.
            </p>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Email address</label>
              <input
                type="email"
                required
                className="w-full text-sm px-3 py-2 rounded-lg border bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-950 dark:text-white focus:outline-hidden"
                placeholder="registered@company.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Simulate Dispatch Link</span>
            </button>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => setView('login')}
                className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
              >
                Back to Sign in
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
