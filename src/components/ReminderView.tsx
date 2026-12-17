import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Volume2,
  X,
  CalendarDays,
  Clock,
  BellRing,
} from 'lucide-react';
import { Reminder, ReminderType } from '../types';
import { Language, TRANSLATIONS } from '../utils/translations';
import { ReminderTypeIcon, Reminder3DIcon, getReminderTypeGradient } from './CategoryIcon';

interface ReminderViewProps {
  reminders: Reminder[];
  language: Language;
  onAddReminder: (reminder: Omit<Reminder, 'id' | 'createdAt'>) => void;
  onToggleReminder: (reminder: Reminder) => void;
  onDeleteReminder: (id: string) => void;
  onPlayChime: () => void;
  isAddModalOpen: boolean;
  setIsAddModalOpen: (open: boolean) => void;
}

export const ReminderView: React.FC<ReminderViewProps> = ({
  reminders,
  language,
  onAddReminder,
  onToggleReminder,
  onDeleteReminder,
  onPlayChime,
  isAddModalOpen,
  setIsAddModalOpen,
}) => {
  const t = TRANSLATIONS[language];
  const [filterType, setFilterType] = useState<string>('all');

  // Form states
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState('09:00');
  const [type, setType] = useState<ReminderType>('general');
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [notes, setNotes] = useState('');

  const reminderTypes: ReminderType[] = [
    'general',
    'bill',
    'medicine',
    'insurance',
    'service',
    'document',
    'birthday',
    'investment',
    'personal',
  ];

  const getTypeLabel = (tType: ReminderType) => {
    if (language === 'gu') {
      const map: Record<ReminderType, string> = {
        general: 'સામાન્ય કાર્ય',
        bill: 'બિલ ચુકવણી',
        medicine: 'દવાનો સમય',
        insurance: 'વીમા પ્રીમિયમ',
        service: 'સર્વિસ / વાહન',
        document: 'ડોક્યુમેન્ટ / PUC',
        birthday: 'જન્મદિવસ / વર્ષગાંઠ',
        investment: 'રોકાણ / SIP',
        personal: 'વ્યક્તિગત',
      };
      return map[tType] || tType;
    }
    const enMap: Record<ReminderType, string> = {
      general: 'General',
      bill: 'Bill Payment',
      medicine: 'Medicine',
      insurance: 'Insurance',
      service: 'Service',
      document: 'Document',
      birthday: 'Birthday',
      investment: 'Investment',
      personal: 'Personal',
    };
    return enMap[tType] || tType;
  };

  const getPriorityBadge = (p: Reminder['priority']) => {
    if (p === 'high') {
      return (
        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-100 text-red-700">
          {language === 'gu' ? 'તાત્કાલિક' : 'High'}
        </span>
      );
    }
    if (p === 'low') {
      return (
        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-gray-100 text-gray-600">
          {language === 'gu' ? 'સામાન્ય' : 'Low'}
        </span>
      );
    }
    return (
      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
        {language === 'gu' ? 'મધ્યમ' : 'Medium'}
      </span>
    );
  };

  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const currentTimeStr = now.toTimeString().slice(0, 5);

  const isOverdue = (rem: Reminder) => {
    if (rem.isCompleted) return false;
    if (rem.date < todayStr) return true;
    if (rem.date === todayStr && rem.time < currentTimeStr) return true;
    return false;
  };

  const overdueList = reminders.filter((r) => isOverdue(r) && (filterType === 'all' || r.type === filterType));
  const upcomingList = reminders.filter((r) => !r.isCompleted && !isOverdue(r) && (filterType === 'all' || r.type === filterType));
  const completedList = reminders.filter((r) => r.isCompleted && (filterType === 'all' || r.type === filterType));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onAddReminder({
      title: title.trim(),
      date,
      time,
      type,
      priority,
      familyMember: 'Self',
      notes: notes.trim(),
      isCompleted: false,
    });

    onPlayChime();

    setTitle('');
    setNotes('');
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-4 pb-12 animate-in fade-in">
      {/* Top Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-orange-950 to-stone-900 rounded-3xl p-5 text-white shadow-xl flex justify-between items-start gap-2">
        <div>
          <span className="text-xs font-medium text-amber-200/80">
            {language === 'gu' ? 'રિમાઇન્ડર અને એલાર્મ' : 'Reminders & Tasks'}
          </span>
          <h2 className="text-3xl font-extrabold mt-0.5 tabular-nums tracking-tight drop-shadow-sm">
            {overdueList.length + upcomingList.length} {language === 'gu' ? 'બાકી' : 'Pending'}
          </h2>
          <p className="text-xs text-stone-300 mt-1 flex items-center flex-wrap gap-1.5">
            {overdueList.length > 0 && (
              <span className="text-rose-400 font-semibold">
                {overdueList.length} {t.overdue} ·
              </span>
            )}
            <span>{upcomingList.length} {t.upcoming}</span>
            <span aria-hidden="true">·</span>
            <span>{completedList.length} {t.completed}</span>
          </p>
        </div>
        <div className="flex items-center space-x-2 shrink-0">
          <button
            onClick={onPlayChime}
            className="apk-btn-3d p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-2xl bg-gradient-to-b from-amber-400 to-orange-500 text-white"
            title={t.testSound}
          >
            <Volume2 className="w-4 h-4 stroke-[2.2]" />
          </button>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="apk-btn-3d flex items-center space-x-1 px-3.5 py-2.5 min-h-[44px] bg-gradient-to-b from-orange-500 to-amber-600 text-white rounded-2xl font-bold text-xs whitespace-nowrap"
          >
            <Plus className="w-4 h-4 stroke-[2.75]" />
            <span>{t.addReminder}</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 scrollbar-none bg-white p-2 rounded-2xl border border-stone-200/80">
        <button
          onClick={() => setFilterType('all')}
          className={`text-xs px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition ${
            filterType === 'all'
              ? 'bg-stone-900 text-white'
              : 'text-stone-600 hover:bg-stone-100'
          }`}
        >
          {language === 'gu' ? 'બધા' : 'All'} ({reminders.length})
        </button>
        {reminderTypes.map((rType) => (
          <button
            key={rType}
            onClick={() => setFilterType(rType)}
            className={`text-xs px-2.5 py-1.5 rounded-xl font-medium whitespace-nowrap transition flex items-center space-x-1.5 ${
              filterType === rType
                ? 'bg-stone-900 text-white font-semibold'
                : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            <ReminderTypeIcon type={rType} className="w-3.5 h-3.5 shrink-0" />
            <span>{getTypeLabel(rType)}</span>
          </button>
        ))}
      </div>

      {/* Overdue Section */}
      {overdueList.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center space-x-1.5 text-xs font-bold text-red-600 px-1">
            <AlertTriangle className="w-4 h-4" />
            <span>{t.overdue} ({overdueList.length})</span>
          </div>
          {overdueList.map((rem) => (
            <div
              key={rem.id}
              className="bg-red-50/90 border border-red-200 rounded-2xl p-3.5 flex items-center justify-between gap-2 shadow-sm"
            >
              <div className="flex items-center space-x-3 min-w-0">
                <button
                  onClick={() => onToggleReminder(rem)}
                  className="w-6 h-6 rounded-full border-2 border-red-400 hover:border-red-600 flex items-center justify-center shrink-0 transition"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h4 className="text-sm font-bold text-red-950 truncate">{rem.title}</h4>
                    {getPriorityBadge(rem.priority)}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-red-700 mt-0.5 tabular-nums">
                    <span className="inline-flex items-center gap-1"><CalendarDays className="w-3 h-3" />{rem.date}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" />{rem.time}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold">{getTypeLabel(rem.type)}</span>
                  </div>
                  {rem.notes && <p className="text-[11px] text-red-600 mt-0.5">{rem.notes}</p>}
                </div>
              </div>
              <button
                onClick={() => onDeleteReminder(rem.id)}
                className="p-2 rounded-lg hover:bg-red-100 text-red-400 hover:text-red-700 transition shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Upcoming Section */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider px-1">
          {t.upcoming} ({upcomingList.length})
        </h3>
        {upcomingList.length === 0 && overdueList.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 text-center border border-dashed border-gray-200">
            <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-500 mb-2" />
            <p className="text-gray-500 text-sm font-medium">
              {language === 'gu' ? 'કોઈ પેન્ડિંગ રિમાઇન્ડર નથી!' : 'No pending reminders! Enjoy your day.'}
            </p>
          </div>
        ) : (
          upcomingList.map((rem) => (
            <div
              key={rem.id}
              className="apk-tile-3d bg-white rounded-2xl p-3.5 border border-stone-200/70 hover:border-orange-200 flex items-center justify-between gap-2 transition group"
            >
              <div className="flex items-center space-x-3 min-w-0">
                <button
                  onClick={() => onToggleReminder(rem)}
                  className="w-6 h-6 rounded-full border-2 border-stone-300 hover:border-orange-500 flex items-center justify-center shrink-0 transition"
                />
                <Reminder3DIcon type={rem.type} size="sm" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h4 className="text-sm font-bold text-stone-900 truncate">{rem.title}</h4>
                    {getPriorityBadge(rem.priority)}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-stone-500 mt-0.5 tabular-nums">
                    <span className="inline-flex items-center gap-1 font-medium"><CalendarDays className="w-3 h-3" />{rem.date}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-orange-600"><Clock className="w-3 h-3" />{rem.time}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-stone-600">{getTypeLabel(rem.type)}</span>
                  </div>
                  {rem.notes && <p className="text-[11px] text-stone-400 mt-0.5">{rem.notes}</p>}
                </div>
              </div>
              <button
                onClick={() => onDeleteReminder(rem.id)}
                className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Completed Section */}
      {completedList.length > 0 && (
        <div className="space-y-2 pt-2">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">
            {t.completed} ({completedList.length})
          </h3>
          {completedList.map((rem) => (
            <div
              key={rem.id}
              className="bg-gray-50/70 rounded-2xl p-3 border border-gray-100 flex items-center justify-between opacity-75"
            >
              <div className="flex items-center space-x-3 min-w-0">
                <button
                  onClick={() => onToggleReminder(rem)}
                  className="text-emerald-600 transition shrink-0"
                >
                  <CheckCircle2 className="w-5 h-5 fill-emerald-100" />
                </button>
                <div className="min-w-0">
                  <h4 className="text-sm font-medium text-gray-500 line-through truncate">
                    {rem.title}
                  </h4>
                  <p className="text-xs text-gray-400 tabular-nums">
                    {rem.date} • {rem.time} ({getTypeLabel(rem.type)})
                  </p>
                </div>
              </div>
              <button
                onClick={() => onDeleteReminder(rem.id)}
                className="p-1.5 rounded-lg hover:bg-red-50 text-gray-300 hover:text-red-500 transition shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add Reminder Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[88dvh] flex flex-col safe-bottom">
            <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between bg-amber-50/70">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-xl bg-orange-600 text-white flex items-center justify-center">
                  <BellRing className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-stone-900 text-base">{t.addReminder}</h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-2 rounded-full hover:bg-gray-200/80 text-gray-500 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-3.5 flex-1 min-h-0 overflow-y-auto">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">
                  {t.title} *
                </label>
                <input
                  type="text"
                  required
                  placeholder={language === 'gu' ? 'દા.ત. અદાણી ગેસ બિલ, બીપી દવા, સર્વિસ' : 'e.g. Gas Bill, Medicine, Car Service'}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-amber-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">{t.date}</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">{t.time}</label>
                  <input
                    type="time"
                    required
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">{t.type}</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {reminderTypes.map((rType) => (
                    <button
                      type="button"
                      key={rType}
                      onClick={() => setType(rType)}
                      className={`flex items-center space-x-1.5 p-2 rounded-xl text-xs font-medium border text-left transition ${
                        type === rType
                          ? 'border-amber-500 bg-amber-50 text-amber-900 font-bold shadow-sm'
                          : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <span className={`w-6 h-6 rounded-lg bg-gradient-to-br ${getReminderTypeGradient(rType)} apk-icon-3d text-white flex items-center justify-center shrink-0`}>
                        <ReminderTypeIcon type={rType} className="w-3.5 h-3.5" />
                      </span>
                      <span className="truncate">{getTypeLabel(rType)}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">{t.priority}</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as 'high' | 'medium' | 'low')}
                  className="w-full px-2.5 py-2 border border-gray-200 rounded-xl text-xs bg-white font-semibold"
                >
                  <option value="high">{language === 'gu' ? 'તાત્કાલિક (High)' : 'High'}</option>
                  <option value="medium">{language === 'gu' ? 'મધ્યમ (Medium)' : 'Medium'}</option>
                  <option value="low">{language === 'gu' ? 'સામાન્ય (Low)' : 'Low'}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">{t.note}</label>
                <input
                  type="text"
                  placeholder={language === 'gu' ? 'વધારાની વિગત...' : 'Instructions...'}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-amber-400 focus:outline-none"
                />
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 min-h-[44px] py-2.5 rounded-xl border border-gray-200 text-gray-600 text-xs font-bold hover:bg-gray-50 transition"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="apk-btn-3d flex-1 min-h-[44px] py-2.5 rounded-xl bg-gradient-to-b from-orange-500 to-amber-600 text-white text-xs font-bold"
                >
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
