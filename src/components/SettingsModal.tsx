import React from 'react';
import { UserRound, Mail, Globe2, MapPin, Cloud, X, ShieldCheck } from 'lucide-react';
import { Language } from '../utils/translations';
import { INDIAN_CITIES } from '../utils/choghadiya';
import type { User } from '../utils/firebase';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onToggleLanguage: () => void;
  selectedCityId: string;
  onSelectCityId: (id: string) => void;
  user: User | null;
  onOpenCloudSync: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen, onClose, language, onToggleLanguage, selectedCityId, onSelectCityId, user, onOpenCloudSync,
}) => {
  if (!isOpen) return null;
  const gu = language === 'gu';
  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4">
      <section className="w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-stone-50 shadow-2xl safe-bottom">
        <header className="sticky top-0 z-10 flex items-center justify-between bg-stone-900 px-5 py-4 text-white">
          <div><h2 className="text-lg font-extrabold">{gu ? 'પ્રોફાઇલ અને સેટિંગ્સ' : 'Profile & Settings'}</h2><p className="text-xs text-stone-300">{gu ? 'તમારી એપ અને એકાઉન્ટ પસંદગીઓ' : 'Manage your account and app preferences'}</p></div>
          <button onClick={onClose} aria-label="Close settings" className="rounded-full p-2 hover:bg-white/10"><X className="h-5 w-5"/></button>
        </header>
        <div className="space-y-4 p-4">
          <section className="rounded-2xl border border-stone-200 bg-white p-4">
            <div className="mb-3 flex items-center gap-2"><UserRound className="h-5 w-5 text-orange-600"/><h3 className="font-bold text-stone-900">{gu ? 'પ્રોફાઇલ' : 'Profile'}</h3></div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-700"><UserRound className="h-6 w-6"/></div>
              <div className="min-w-0 flex-1"><p className="truncate font-bold text-stone-900">{user?.displayName || (gu ? 'લોકલ પ્રોફાઇલ' : 'Local profile')}</p><p className="truncate text-xs text-stone-500">{user?.email || (gu ? 'Google એકાઉન્ટ જોડાયેલું નથી' : 'No Google account connected')}</p></div>
              {user && <ShieldCheck className="h-5 w-5 text-emerald-600"/>}
            </div>
            {!user && <button onClick={() => { onClose(); onOpenCloudSync(); }} className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 text-sm font-bold text-white"><Cloud className="h-4 w-4"/>{gu ? 'Google એકાઉન્ટ / બેકઅપ જોડો' : 'Connect Google account / backup'}</button>}
            {user && <p className="mt-3 flex items-center gap-2 text-xs text-emerald-700"><Mail className="h-4 w-4"/>{gu ? 'Google એકાઉન્ટ જોડાયેલું છે' : 'Google account connected'}</p>}
          </section>
          <section className="rounded-2xl border border-stone-200 bg-white p-4">
            <div className="mb-3 flex items-center gap-2"><Globe2 className="h-5 w-5 text-violet-600"/><h3 className="font-bold text-stone-900">{gu ? 'એપની પસંદગીઓ' : 'App Preferences'}</h3></div>
            <div className="flex items-center justify-between gap-3 border-b border-stone-100 py-3"><div><p className="text-sm font-semibold text-stone-800">{gu ? 'ભાષા' : 'Language'}</p><p className="text-xs text-stone-500">{gu ? 'ગુજરાતી / English' : 'Gujarati / English'}</p></div><button onClick={onToggleLanguage} className="min-h-10 rounded-xl bg-violet-600 px-4 text-sm font-bold text-white">{gu ? 'ગુજરાતી' : 'English'} · {gu ? 'EN' : 'ગુજ'}</button></div>
            <div className="flex items-center justify-between gap-3 py-3"><div><p className="text-sm font-semibold text-stone-800">{gu ? 'શહેર અને પંચાંગ' : 'City & Panchang'}</p><p className="text-xs text-stone-500">{gu ? 'સ્થાનિક સમય અને ચોઘડિયા માટે' : 'For local timings and Choghadiya'}</p></div><div className="flex items-center gap-1 rounded-xl border border-stone-200 bg-stone-50 px-2"><MapPin className="h-4 w-4 text-rose-500"/><select aria-label={gu ? 'શહેર પસંદ કરો' : 'Select city'} value={selectedCityId} onChange={e => onSelectCityId(e.target.value)} className="min-h-10 max-w-36 bg-transparent text-sm font-semibold text-stone-800 outline-none">{INDIAN_CITIES.map(city => <option key={city.id} value={city.id}>{gu ? city.nameGujarati : city.name}</option>)}</select></div></div>
          </section>
          <section className="rounded-2xl border border-stone-200 bg-white p-4"><h3 className="font-bold text-stone-900">{gu ? 'ડેટા અને સુરક્ષા' : 'Data & Security'}</h3><p className="mt-1 text-xs leading-relaxed text-stone-600">{gu ? 'તમારો ડેટા આ ડિવાઇસમાં સાચવાય છે. Google ક્લાઉડ સિંક ચાલુ હોય ત્યારે બેકઅપ કરી શકો છો.' : 'Your data is stored on this device. You can back it up when Google Cloud Sync is connected.'}</p><button onClick={() => { onClose(); onOpenCloudSync(); }} className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 text-sm font-bold text-emerald-800"><Cloud className="h-4 w-4"/>{gu ? 'ક્લાઉડ બેકઅપ અને સિંક' : 'Cloud backup & sync'}</button></section>
          <p className="px-1 text-center text-[11px] text-stone-500">{gu ? 'તમારી પસંદગીઓ આ ડિવાઇસમાં સાચવવામાં આવે છે.' : 'Your preferences are saved on this device.'}</p>
        </div>
      </section>
    </div>
  );
};
