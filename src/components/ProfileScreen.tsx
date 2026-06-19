/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { User } from '../types';
import { getUsers } from '../utils/storage';
import { Shield, ShieldAlert, Award, Star, Mail, LogOut, RefreshCw, KeyRound } from 'lucide-react';

interface ProfileScreenProps {
  currentUser: User | null;
  onLogout: () => void;
  onSwitchUser: (user: User) => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  currentUser,
  onLogout,
  onSwitchUser
}) => {
  const allUsers = getUsers();

  if (!currentUser) return null;

  return (
    <div className="space-y-6" id="profile-module-page">
      {/* Upper text */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-2xl font-sans">Active User Session</h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Manage corporate login parameters and hot-swap credential roles for system testing.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="profile-container-grid">
        {/* Left Column: Active User Profile Card */}
        <div className="p-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xs flex flex-col justify-between col-span-1">
          <div className="space-y-5">
            <div className="flex flex-col items-center text-center">
              <img
                src={currentUser.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'}
                alt={currentUser.name}
                referrerPolicy="no-referrer"
                className="w-20 h-20 rounded-full border-4 border-indigo-50 dark:border-indigo-950/80 object-cover shadow-lg"
              />
              <h3 className="font-bold text-zinc-905 dark:text-white mt-4 text-lg">{currentUser.name}</h3>
              <p className="text-xs text-indigo-650 dark:text-indigo-400 font-semibold mt-1 flex items-center gap-1 justify-center">
                {currentUser.role === 'Admin' ? (
                  <>
                    <Shield className="w-3.5 h-3.5 fill-current" />
                    <span>System Administrator</span>
                  </>
                ) : (
                  <>
                    <Award className="w-3.5 h-3.5" />
                    <span>Sales Executive</span>
                  </>
                )}
              </p>
            </div>

            <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 space-y-3.5 text-xs">
              <div className="flex items-center gap-2 text-zinc-650 dark:text-zinc-300">
                <Mail className="w-4 h-4 text-zinc-400" />
                <span>{currentUser.email}</span>
              </div>
              <div className="flex items-center gap-2 text-zinc-650 dark:text-zinc-300">
                <KeyRound className="w-4 h-4 text-zinc-400" />
                <span>Account Access: Verified</span>
              </div>
            </div>
          </div>

          <div className="pt-6 mt-4 border-t border-zinc-100 dark:border-zinc-805">
            <button
              onClick={onLogout}
              className="w-full py-2 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-900/30 text-rose-600 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Discard Session</span>
            </button>
          </div>
        </div>

        {/* Right Columns: Registered Users / Mock Swapping panel */}
        <div className="p-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xs col-span-2 space-y-4">
          <div>
            <h3 className="font-bold text-zinc-950 dark:text-white text-base">Hot-Swap Testing Environment Panel</h3>
            <p className="text-xs text-zinc-500 mt-1">
              Apex CRM provides role testing triggers. Click on any teammate profile below to instantly hot-swap active login context to check specific view safeguards!
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" id="switching-profiles-grid">
            {allUsers.map(user => {
              const isActive = user.id === currentUser.id;
              return (
                <div
                  key={user.id}
                  id={`swap-card-${user.id}`}
                  onClick={() => !isActive && onSwitchUser(user)}
                  className={`p-4 border rounded-xl flex items-center justify-between transition-all ${
                    isActive
                      ? 'border-indigo-600 bg-indigo-50/20 dark:bg-indigo-950/10 cursor-default'
                      : 'border-zinc-150 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-700 cursor-pointer hover:scale-[1.01]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={user.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'}
                      alt={user.name}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full object-cover shrink-0"
                    />
                    <div>
                      <h4 className="font-bold text-zinc-900 dark:text-white text-xs sm:text-sm">{user.name}</h4>
                      <span className="block text-[10px] text-zinc-400">{user.email}</span>
                      <span className={`inline-block mt-1 text-[9px] font-bold ${
                        user.role === 'Admin' ? 'text-indigo-600 dark:text-indigo-400' : 'text-emerald-600 dark:text-emerald-450'
                      }`}>
                        {user.role}
                      </span>
                    </div>
                  </div>

                  <div>
                    {isActive ? (
                      <span className="text-[10px] bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400 font-bold px-2 py-0.5 rounded-full">
                        ACTIVE Current
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="p-1 px-1.5 bg-zinc-100 hover:bg-indigo-50 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-zinc-700 hover:text-indigo-600 dark:text-zinc-350 text-[10px] font-bold rounded flex items-center gap-1 transition-all"
                      >
                        <RefreshCw className="w-3 h-3 animate-spin duration-3000" />
                        <span>Swap to</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Guidelines notes */}
          <div className="p-4 rounded-xl bg-amber-50/50 dark:bg-amber-950/10 border border-amber-250 text-xs font-sans text-amber-900 dark:text-amber-400 flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <strong className="font-bold">Role Verification Details:</strong>
              <p className="leading-relaxed text-[11px] text-zinc-500 dark:text-amber-300/80">
                - **As Systems Administrator**: You have privileges to destroy folders or lead cards, edit records, and inspect global sales revenue metrics.
              </p>
              <p className="leading-relaxed text-[11px] text-zinc-500 dark:text-amber-300/80">
                - **As Sales Executive**: You manage incoming leads, configure pipelines, take customer meeting notes, and finish checklists. Destructive deletions are hidden to safeguard directory persistence.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
