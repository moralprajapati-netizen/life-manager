import React, { useState, useEffect } from 'react';
import {
  ShoppingBasket,
  Bell,
  BellPlus,
  Sunrise,
  MoonStar,
  CheckCircle2,
  ArrowUpRight,
  ArrowDownLeft,
  Landmark,
  ChevronRight,
  Clock,
  TrendingDown,
  TrendingUp,
  Plus,
  CalendarDays,
  Compass,
  Receipt,
  HeartPulse,
  CheckSquare,
  BarChart3,
  Wallet,
  Calculator,
} from 'lucide-react';
import {
  Transaction,
  LoanRecord,
  GroceryItem,
  ShoppingItem,
  Reminder,
  ReminderType,
  GujaratiDateInfo,
} from '../types';
import { Language, TRANSLATIONS } from '../utils/translations';
import { getCurrentChoghadiya, getIstDateKey, INDIAN_CITIES } from '../utils/choghadiya';
import { NavTab } from './BottomNav';
import { Reminder3DIcon } from './CategoryIcon';

interface DashboardViewProps {
  expenses: Transaction[];
  loans: LoanRecord[];
  groceries: GroceryItem[];
  shopping: ShoppingItem[];
  reminders: Reminder[];
  gujaratiDate: GujaratiDateInfo;
  language: Language;
  selectedCityId: string;
  onNavigate: (tab: NavTab) => void;
  onToggleReminder: (reminder: Reminder) => void;
  onToggleGrocery: (item: GroceryItem) => void;
  onOpenAddTransaction: (type: 'expense' | 'income') => void;
  onOpenAddReminder: () => void;
  onOpenAddGrocery: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  expenses,
  loans,
  groceries,
  shopping,
  reminders,
  gujaratiDate,
  language,
  selectedCityId,
  onNavigate,
  onToggleReminder,
  onToggleGrocery,
  onOpenAddTransaction,
  onOpenAddReminder,
  onOpenAddGrocery,
}) => {
  const t = TRANSLATIONS[language];
  const city = INDIAN_CITIES.find((c) => c.id === selectedCityId) || INDIAN_CITIES[0];

  const [choghadiyaState, setChoghadiyaState] = useState(() => getCurrentChoghadiya(city));

  useEffect(() => {
    setChoghadiyaState(getCurrentChoghadiya(city));
    const timer = setInterval(() => {
      setChoghadiyaState(getCurrentChoghadiya(city));
    }, 10000);
    return () => clearInterval(timer);
  }, [city]);

  const currentMonth = getIstDateKey(new Date()).slice(0, 7);
  const monthlyTx = expenses.filter((e) => e.date.startsWith(currentMonth));
  const totalMonthlySpend = monthlyTx
    .filter((e) => e.type !== 'income')
    .reduce((sum, e) => sum + e.amount, 0);
  const totalMonthlyIncome = monthlyTx
    .filter((e) => e.type === 'income')
    .reduce((sum, e) => sum + e.amount, 0);
  const netMonthlyBalance = totalMonthlyIncome - totalMonthlySpend;

  const activeLoans = loans.filter((l) => l.outstandingAmount > 0 && l.paidInstallments < l.totalInstallments);
  const monthlyEmiTotal = activeLoans.reduce((sum, l) => sum + l.emiAmount, 0);

  const pendingReminders = reminders.filter((r) => !r.isCompleted);
  const pendingGroceries = groceries.filter((g) => !g.isBought);
  const pendingShopping = shopping.filter((s) => !s.isBought);

  const getReminderTypeLabel = (type: ReminderType) => {
    if (language === 'gu') {
      const map: Record<ReminderType, string> = {
        general: 'સામાન્ય',
        bill: 'બિલ',
        medicine: 'દવા',
        insurance: 'વીમો',
        service: 'સર્વિસ',
        document: 'ડોક્યુમેન્ટ',
        birthday: 'જન્મદિવસ',
        investment: 'રોકાણ',
        personal: 'વ્યક્તિગત',
      };
      return map[type] || type;
    }
    const enMap: Record<ReminderType, string> = {
      general: 'General',
      bill: 'Bill',
      medicine: 'Medicine',
      insurance: 'Insurance',
      service: 'Service',
      document: 'Document',
      birthday: 'Birthday',
      investment: 'Investment',
      personal: 'Personal',
    };
    return enMap[type] || type;
  };

  const qualityAccent =
    {
      Best: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      Good: 'text-blue-700 bg-blue-50 border-blue-200',
      Gain: 'text-amber-700 bg-amber-50 border-amber-200',
      Neutral: 'text-stone-700 bg-stone-100 border-stone-200',
      Bad: 'text-rose-700 bg-rose-50 border-rose-200',
    }[choghadiyaState.currentSlot.quality] || 'text-stone-700 bg-stone-100 border-stone-200';

  const serviceShortcuts: {
    tab: NavTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    grad: string;
  }[] = [
    { tab: 'calculator', label: language === 'gu' ? 'કેલ્ક્યુલેટર' : 'Calculator', icon: Calculator, grad: 'from-teal-500 to-cyan-600' },
    { tab: 'calendar', label: language === 'gu' ? 'પંચાંગ' : 'Panchang', icon: CalendarDays, grad: 'from-orange-400 to-rose-500' },
    { tab: 'choghadiya', label: language === 'gu' ? 'ચોઘડિયા' : 'Choghadiya', icon: Compass, grad: 'from-amber-400 to-orange-600' },
    { tab: 'loans', label: language === 'gu' ? 'લોન EMI' : 'Loans', icon: Landmark, grad: 'from-indigo-500 to-violet-600' },
    { tab: 'bills', label: language === 'gu' ? 'બિલ-વીમો' : 'Bills', icon: Receipt, grad: 'from-cyan-500 to-blue-600' },
    { tab: 'medical', label: language === 'gu' ? 'દવાઓ' : 'Medical', icon: HeartPulse, grad: 'from-emerald-400 to-teal-600' },
    { tab: 'notes', label: language === 'gu' ? 'નોંધ' : 'Notes', icon: CheckSquare, grad: 'from-violet-500 to-purple-600' },
    { tab: 'reports', label: language === 'gu' ? 'અહેવાલ' : 'Reports', icon: BarChart3, grad: 'from-pink-500 to-fuchsia-600' },
    { tab: 'expenses', label: language === 'gu' ? 'હિસાબ' : 'Ledger', icon: Wallet, grad: 'from-sky-500 to-indigo-600' },
  ];

  return (
    <div className="space-y-4 pb-8">
      {/* 1. Primary Hero Financial Overview */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-stone-900 rounded-3xl p-5 text-white shadow-xl">
        <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-orange-500/20 blur-2xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-44 h-44 rounded-full bg-indigo-500/20 blur-2xl pointer-events-none" />

        <div className="relative flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-indigo-200/80">
              {t.netBalance} ({language === 'gu' ? 'આ મહિનો' : 'This Month'})
            </p>
            <h2 className="text-3xl font-extrabold tracking-tight tabular-nums mt-1">
              ₹{netMonthlyBalance.toLocaleString('en-IN')}
            </h2>
          </div>
          <button
            onClick={() => onNavigate('reports')}
            className="flex items-center space-x-1 text-xs font-bold text-white px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/15 transition active:scale-95 whitespace-nowrap"
          >
            <span>{language === 'gu' ? 'અહેવાલ' : 'Reports'}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Income vs Expense Metrics */}
        <div className="relative grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-white/15">
          <button
            onClick={() => onNavigate('expenses')}
            className="text-left group"
          >
            <div className="flex items-center space-x-1.5 text-xs text-emerald-300 font-semibold">
              <ArrowDownLeft className="w-3.5 h-3.5" />
              <span>{t.monthlyIncome}</span>
            </div>
            <p className="text-lg font-extrabold text-white tabular-nums mt-0.5 group-hover:text-emerald-300 transition">
              +₹{totalMonthlyIncome.toLocaleString('en-IN')}
            </p>
          </button>

          <button
            onClick={() => onNavigate('expenses')}
            className="text-left group"
          >
            <div className="flex items-center space-x-1.5 text-xs text-rose-300 font-semibold">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>{t.monthlyExpense}</span>
            </div>
            <p className="text-lg font-extrabold text-white tabular-nums mt-0.5 group-hover:text-rose-300 transition">
              -₹{totalMonthlySpend.toLocaleString('en-IN')}
            </p>
          </button>
        </div>

        {/* 3D Tactile Expense & Income Push Buttons */}
        <div className="relative grid grid-cols-2 gap-3 mt-4">
          <button
            onClick={() => onOpenAddTransaction('expense')}
            className="min-h-[46px] flex items-center justify-center space-x-1.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-rose-500 to-red-600 apk-btn-3d text-white text-xs font-extrabold"
          >
            <Plus className="w-4 h-4 stroke-[2.6]" />
            <span>{t.addExpenseShort}</span>
          </button>
          <button
            onClick={() => onOpenAddTransaction('income')}
            className="min-h-[46px] flex items-center justify-center space-x-1.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 apk-btn-3d text-white text-xs font-extrabold"
          >
            <Plus className="w-4 h-4 stroke-[2.6]" />
            <span>{t.addIncomeShort}</span>
          </button>
        </div>
      </section>

      {/* 2. 3D Colorful Quick Actions Strip */}
      <section className="grid grid-cols-2 min-[420px]:grid-cols-4 gap-2.5">
        <button
          onClick={() => onOpenAddTransaction('expense')}
          className="bg-white border border-stone-200/90 apk-tile-3d rounded-2xl p-2.5 min-h-[84px] flex flex-col items-center justify-center gap-2"
        >
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 apk-icon-3d text-white flex items-center justify-center">
            <TrendingDown className="w-5 h-5 stroke-[2.2] drop-shadow-sm" />
          </div>
          <span className="text-[11px] font-bold text-stone-800 whitespace-nowrap">
            {language === 'gu' ? 'ખર્ચ' : 'Expense'}
          </span>
        </button>

        <button
          onClick={() => onOpenAddTransaction('income')}
          className="bg-white border border-stone-200/90 apk-tile-3d rounded-2xl p-2.5 min-h-[84px] flex flex-col items-center justify-center gap-2"
        >
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 apk-icon-3d text-white flex items-center justify-center">
            <TrendingUp className="w-5 h-5 stroke-[2.2] drop-shadow-sm" />
          </div>
          <span className="text-[11px] font-bold text-stone-800 whitespace-nowrap">
            {language === 'gu' ? 'આવક' : 'Income'}
          </span>
        </button>

        <button
          onClick={onOpenAddGrocery}
          className="bg-white border border-stone-200/90 apk-tile-3d rounded-2xl p-2.5 min-h-[84px] flex flex-col items-center justify-center gap-2"
        >
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-600 apk-icon-3d text-white flex items-center justify-center">
            <ShoppingBasket className="w-5 h-5 stroke-[2.2] drop-shadow-sm" />
          </div>
          <span className="text-[11px] font-bold text-stone-800 whitespace-nowrap">
            {t.grocery}
          </span>
        </button>

        <button
          onClick={onOpenAddReminder}
          className="bg-white border border-stone-200/90 apk-tile-3d rounded-2xl p-2.5 min-h-[84px] flex flex-col items-center justify-center gap-2"
        >
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 apk-icon-3d text-white flex items-center justify-center">
            <BellPlus className="w-5 h-5 stroke-[2.2] drop-shadow-sm" />
          </div>
          <span className="text-[11px] font-bold text-stone-800 whitespace-nowrap">
            {t.reminders}
          </span>
        </button>
      </section>

      {/* 3. Panchang & Live Choghadiya 3D Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Panchang Card */}
        <button
          onClick={() => onNavigate('calendar')}
          className="text-left bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50/70 border border-orange-200 apk-tile-3d rounded-3xl p-4 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center space-x-2.5 text-xs font-bold text-orange-800">
              <span className="w-9 h-9 rounded-2xl bg-gradient-to-br from-orange-400 to-amber-600 apk-icon-3d text-white flex items-center justify-center">
                <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4 drop-shadow-sm" aria-hidden="true">
                  <path
                    d="M12 3v2m0 14v2M3 12h2m14 0h2M6.2 6.2l1.4 1.4m8.8 8.8l1.4 1.4M17.8 6.2l-1.4 1.4m-8.8 8.8l-1.4 1.4"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
                </svg>
              </span>
              <span>{t.todayAuspicious}</span>
            </div>
            <span className="text-xs font-bold text-orange-700 flex items-center bg-white/80 px-2.5 py-1 rounded-xl border border-orange-200/70">
              {language === 'gu' ? 'પંચાંગ' : 'Calendar'}
              <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
            </span>
          </div>

          <div className="mt-3">
            <h3 className="text-lg font-extrabold text-stone-900 leading-snug">
              {language === 'gu'
                ? `${gujaratiDate.gujaratiMonth} ${gujaratiDate.paksha} ${gujaratiDate.tithi}`
                : `${gujaratiDate.gujaratiMonthEn} ${gujaratiDate.pakshaEn} ${gujaratiDate.tithiEn}`}
            </h3>
            <p className="text-xs text-stone-600 font-medium mt-1">
              {gujaratiDate.festivals[0]
                ? gujaratiDate.festivals[0]
                : language === 'gu'
                  ? `નક્ષત્ર: ${gujaratiDate.nakshatra} · વિ.સં. ${gujaratiDate.vikramSamvat}`
                  : `Nakshatra: ${gujaratiDate.nakshatraEn || gujaratiDate.nakshatra} · VS ${gujaratiDate.vikramSamvat}`}
            </p>
          </div>
        </button>

        {/* Live Choghadiya Card */}
        <button
          onClick={() => onNavigate('choghadiya')}
          className="text-left bg-white border border-stone-200/90 apk-tile-3d rounded-3xl p-4 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center space-x-2.5 text-xs font-bold text-stone-700">
              {choghadiyaState.isDay ? (
                <span className="w-9 h-9 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 apk-icon-3d text-white flex items-center justify-center">
                  <Sunrise className="w-4 h-4 stroke-[2.1] drop-shadow-sm" />
                </span>
              ) : (
                <span className="w-9 h-9 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 apk-icon-3d text-white flex items-center justify-center">
                  <MoonStar className="w-4 h-4 stroke-[2.1] drop-shadow-sm" />
                </span>
              )}
              <span>
                {choghadiyaState.isDay
                  ? language === 'gu'
                    ? 'દિવસનું ચોઘડિયું'
                    : 'Day Choghadiya'
                  : language === 'gu'
                    ? 'રાત્રિનું ચોઘડિયું'
                    : 'Night Choghadiya'}
              </span>
            </div>
            <span className="flex items-center text-xs font-extrabold text-orange-700 tabular-nums bg-orange-50 px-2.5 py-1 rounded-xl border border-orange-200/70">
              <Clock className="w-3.5 h-3.5 mr-1 text-orange-500" />
              {choghadiyaState.remainingMinutes} {t.minutesRemaining}
            </span>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-extrabold text-stone-900 leading-snug">
                {language === 'gu'
                  ? `${choghadiyaState.currentSlot.nameGujarati} ચોઘડિયું`
                  : `${choghadiyaState.currentSlot.name} (${choghadiyaState.currentSlot.nameGujarati})`}
              </h3>
              <p className="text-xs text-stone-500 font-medium tabular-nums mt-0.5">
                {choghadiyaState.currentSlot.startTime} – {choghadiyaState.currentSlot.endTime}
              </p>
            </div>
            <span className={`text-[11px] font-extrabold px-2.5 py-1 rounded-xl border whitespace-nowrap ${qualityAccent}`}>
              {language === 'gu'
                ? choghadiyaState.currentSlot.qualityGujarati.split('/')[0].trim()
                : choghadiyaState.currentSlot.quality}
            </span>
          </div>

          <div className="w-full bg-stone-100 rounded-full h-2 mt-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-amber-400 to-orange-600 h-2 rounded-full transition-all duration-700"
              style={{ width: `${choghadiyaState.progressPercent}%` }}
            />
          </div>
        </button>
      </section>

      {/* 4. 3D Android App Launcher Services Grid */}
      <section className="bg-white rounded-3xl p-4 border border-stone-200/80 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
            {language === 'gu' ? 'તમામ સેવાઓ' : 'All Services'}
          </h3>
        </div>
        <div className="grid grid-cols-3 min-[420px]:grid-cols-4 gap-2">
          {serviceShortcuts.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.tab}
                onClick={() => onNavigate(item.tab)}
                className="flex flex-col items-center justify-center gap-1.5 py-2 px-1 rounded-2xl hover:bg-stone-50 active:scale-95 transition"
              >
                <div
                  className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${item.grad} apk-icon-3d text-white flex items-center justify-center`}
                >
                  <Icon className="w-5 h-5 stroke-[2.1] drop-shadow-sm" />
                </div>
                <span className="text-[11px] font-bold text-stone-700 truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 5. Secondary Module Overview 3D Cards */}
      <section className="grid grid-cols-3 gap-2.5">
        <button
          onClick={() => onNavigate('loans')}
          className="text-left bg-white p-3.5 rounded-2xl border border-stone-200/90 apk-tile-3d"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 apk-icon-3d text-white flex items-center justify-center mb-2.5">
            <Landmark className="w-4 h-4 stroke-[2.1] drop-shadow-sm" />
          </div>
          <p className="text-[11px] font-semibold text-stone-500 truncate">{t.activeLoans}</p>
          <h4 className="text-sm sm:text-base font-extrabold text-stone-900 tabular-nums mt-0.5">
            ₹{monthlyEmiTotal.toLocaleString('en-IN')}
          </h4>
          <p className="text-[11px] text-indigo-600 font-semibold mt-0.5 tabular-nums">
            {activeLoans.length} {language === 'gu' ? 'ચાલુ લોન' : 'active'}
          </p>
        </button>

        <button
          onClick={() => onNavigate('reminders')}
          className="text-left bg-white p-3.5 rounded-2xl border border-stone-200/90 apk-tile-3d"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 apk-icon-3d text-white flex items-center justify-center mb-2.5">
            <Bell className="w-4 h-4 stroke-[2.1] drop-shadow-sm" />
          </div>
          <p className="text-[11px] font-semibold text-stone-500 truncate">{t.pendingReminders}</p>
          <h4 className="text-sm sm:text-base font-extrabold text-stone-900 tabular-nums mt-0.5">
            {pendingReminders.length}
          </h4>
          <p className="text-[11px] text-rose-600 font-semibold mt-0.5">
            {language === 'gu' ? 'બાકી કાર્યો' : 'pending'}
          </p>
        </button>

        <button
          onClick={() => onNavigate('grocery')}
          className="text-left bg-white p-3.5 rounded-2xl border border-stone-200/90 apk-tile-3d"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 apk-icon-3d text-white flex items-center justify-center mb-2.5">
            <ShoppingBasket className="w-4 h-4 stroke-[2.1] drop-shadow-sm" />
          </div>
          <p className="text-[11px] font-semibold text-stone-500 truncate">{t.grocery}</p>
          <h4 className="text-sm sm:text-base font-extrabold text-stone-900 tabular-nums mt-0.5">
            {pendingGroceries.length + pendingShopping.length}
          </h4>
          <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">
            {language === 'gu' ? 'ખરીદી બાકી' : 'to buy'}
          </p>
        </button>
      </section>

      {/* 6. Reminders & Groceries Split */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Upcoming Reminders */}
        <div className="bg-white rounded-3xl p-4 border border-stone-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-stone-900 text-sm flex items-center space-x-2">
              <Bell className="w-4 h-4 text-rose-500 stroke-[2.2]" />
              <span>{language === 'gu' ? 'આગામી રિમાઇન્ડર' : 'Upcoming Reminders'}</span>
            </h3>
            <button
              onClick={() => onNavigate('reminders')}
              className="text-xs font-bold text-orange-600 hover:text-orange-700"
            >
              {t.viewAll} ({pendingReminders.length})
            </button>
          </div>

          {pendingReminders.length === 0 ? (
            <div className="text-center py-6 text-stone-400 text-xs">
              <CheckCircle2 className="w-7 h-7 mx-auto text-emerald-500 mb-1.5 stroke-[1.7]" />
              <p>{language === 'gu' ? 'બધા કાર્યો પૂર્ણ થઈ ગયા છે!' : 'All caught up! No pending reminders.'}</p>
            </div>
          ) : (
            <div className="divide-y divide-stone-100">
              {pendingReminders.slice(0, 3).map((rem) => (
                <div key={rem.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2.5">
                  <div className="flex items-center space-x-3 min-w-0">
                    <button
                      onClick={() => onToggleReminder(rem)}
                      className="w-5 h-5 rounded-full border-2 border-stone-300 hover:border-orange-500 flex items-center justify-center shrink-0 transition"
                      aria-label={language === 'gu' ? 'પૂર્ણ કરો' : 'Complete'}
                    />
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-stone-800 truncate">{rem.title}</h4>
                      <p className="text-xs text-stone-500 tabular-nums flex items-center gap-1.5 mt-0.5">
                        <span>{rem.date}</span>
                        <span aria-hidden="true">·</span>
                        <span>{getReminderTypeLabel(rem.type)}</span>
                      </p>
                    </div>
                  </div>
                  <Reminder3DIcon type={rem.type} size="sm" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Grocery Snapshot */}
        <div className="bg-white rounded-3xl p-4 border border-stone-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-stone-900 text-sm flex items-center space-x-2">
              <ShoppingBasket className="w-4 h-4 text-emerald-600 stroke-[2.2]" />
              <span>{language === 'gu' ? 'કરિયાણું ખરીદવાનું બાકી' : 'Groceries To Buy'}</span>
            </h3>
            <button
              onClick={() => onNavigate('grocery')}
              className="text-xs font-bold text-emerald-600 hover:text-emerald-700"
            >
              {t.viewAll} ({pendingGroceries.length})
            </button>
          </div>

          {pendingGroceries.length === 0 ? (
            <div className="text-center py-6 text-stone-400 text-xs">
              <CheckCircle2 className="w-7 h-7 mx-auto text-emerald-500 mb-1.5 stroke-[1.7]" />
              <p>{language === 'gu' ? 'કરિયાણાની બધી વસ્તુ ખરીદાઈ ગઈ છે.' : 'All groceries bought!'}</p>
            </div>
          ) : (
            <div className="divide-y divide-stone-100">
              {pendingGroceries.slice(0, 3).map((item) => (
                <div key={item.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2">
                  <label className="flex items-center space-x-3 min-w-0 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.isBought}
                      onChange={() => onToggleGrocery(item)}
                      className="w-4 h-4 text-emerald-600 rounded border-stone-300 focus:ring-emerald-500 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-stone-800 truncate">{item.name}</p>
                      <p className="text-xs text-stone-400 truncate">{item.quantity}</p>
                    </div>
                  </label>
                  <span className="text-xs font-extrabold text-stone-700 tabular-nums shrink-0">
                    ₹{item.estimatedPrice}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
