import React, { useState } from 'react';
import {
  Cloud,
  CloudOff,
  Users,
  Plus,
  Trash2,
  RefreshCw,
  LogIn,
  LogOut,
  X,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { Language, TRANSLATIONS } from '../utils/translations';

interface FamilySyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  familyMembers: string[];
  onUpdateFamilyMembers: (members: string[]) => void;
  firebaseUser: User | null;
  isSyncing: boolean;
  syncMessage: string | null;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onPullFromCloud: () => Promise<void>;
  onPushAllToCloud: () => Promise<void>;
}

export const FamilySyncModal: React.FC<FamilySyncModalProps> = ({
  isOpen,
  onClose,
  language,
  familyMembers,
  onUpdateFamilyMembers,
  firebaseUser,
  isSyncing,
  syncMessage,
  onSignIn,
  onSignOut,
  onPullFromCloud,
  onPushAllToCloud,
}) => {
  const t = TRANSLATIONS[language];
  const [newMember, setNewMember] = useState('');

  if (!isOpen) return null;

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newMember.trim();
    if (!trimmed || familyMembers.includes(trimmed)) return;
    onUpdateFamilyMembers([...familyMembers, trimmed]);
    setNewMember('');
  };

  const handleRemoveMember = (member: string) => {
    if (familyMembers.length <= 1) return;
    onUpdateFamilyMembers(familyMembers.filter((m) => m !== member));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in">
      <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[88dvh] flex flex-col safe-bottom">
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-orange-50 to-amber-50">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-orange-600 text-white">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-gray-900 text-base">{t.cloudSync}</h2>
              <p className="text-xs text-gray-500">
                {language === 'gu'
                  ? 'Google ક્લાઉડ બેકઅપ અને સિંક'
                  : 'Google Cloud Backup & Sync'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-200/80 text-gray-500 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5 flex-1 min-h-0 overflow-y-auto">
          {/* Cloud Sync Section */}
          <div className="rounded-2xl border border-gray-200 p-4 space-y-3 bg-gray-50/70">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                {firebaseUser ? (
                  <Cloud className="w-5 h-5 text-emerald-600" />
                ) : (
                  <CloudOff className="w-5 h-5 text-gray-400" />
                )}
                <h3 className="text-sm font-bold text-gray-900">{t.cloudSync}</h3>
              </div>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  firebaseUser
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-gray-200 text-gray-600'
                }`}
              >
                {firebaseUser
                  ? language === 'gu'
                    ? 'જોડાયેલ'
                    : 'Connected'
                  : language === 'gu'
                    ? 'ઓફલાઇન મોડ'
                    : 'Local Mode'}
              </span>
            </div>

            {firebaseUser ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-gray-100">
                  <div className="flex items-center space-x-2.5 min-w-0">
                    {firebaseUser.photoURL ? (
                      <img
                        src={firebaseUser.photoURL}
                        alt={firebaseUser.displayName || 'User'}
                        className="w-8 h-8 rounded-full"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-700 font-bold flex items-center justify-center text-xs">
                        {(firebaseUser.displayName || 'U')[0]}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-gray-900 truncate">
                        {firebaseUser.displayName || 'Google User'}
                      </p>
                      <p className="text-[11px] text-gray-500 truncate">{firebaseUser.email}</p>
                    </div>
                  </div>
                  <button
                    onClick={onSignOut}
                    className="p-2 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 transition"
                    title={t.signOut}
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={onPullFromCloud}
                    disabled={isSyncing}
                    className="min-h-[42px] flex items-center justify-center space-x-1.5 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold transition"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                    <span>{language === 'gu' ? 'ક્લાઉડમાંથી લાવો' : 'Pull Cloud'}</span>
                  </button>
                  <button
                    onClick={onPushAllToCloud}
                    disabled={isSyncing}
                    className="min-h-[42px] flex items-center justify-center space-x-1.5 py-2 px-3 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white text-xs font-bold transition"
                  >
                    <Cloud className="w-3.5 h-3.5" />
                    <span>{language === 'gu' ? 'ક્લાઉડમાં સાચવો' : 'Backup All'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                <p className="text-xs text-gray-600 leading-relaxed">
                  {language === 'gu'
                    ? 'તમારા આવક-ખર્ચ, લોન, બજેટ, બિલ, વીમા અને રિમાઇન્ડરને બીજા મોબાઇલ સાથે સિંક કરવા Google વડે સાઇન-ઇન કરો.'
                    : 'Sign in with Google to sync transactions, loans, budgets, bills, insurance, and reminders across devices.'}
                </p>
                <button
                  onClick={onSignIn}
                  disabled={isSyncing}
                  className="w-full min-h-[44px] flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold shadow transition"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{t.signInGoogle}</span>
                </button>
              </div>
            )}

            {syncMessage && (
              <div className="flex items-center space-x-1.5 text-xs font-medium text-indigo-700 bg-indigo-50 px-3 py-2 rounded-xl">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{syncMessage}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
