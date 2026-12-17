import React, { useState } from 'react';
import {
  PieChart,
  Award,
  Plus,
  Trash2,
  Target,
  ArrowDownLeft,
  ArrowUpRight,
} from 'lucide-react';
import {
  Transaction,
  Reminder,
  BillRecord,
  InsuranceRecord,
  LoanRecord,
  BudgetRecord,
  ExpenseCategory,
} from '../types';
import { Language, TRANSLATIONS } from '../utils/translations';
import { Category3DIcon } from './CategoryIcon';

interface ReportsViewProps {
  expenses: Transaction[];
  loans: LoanRecord[];
  budgets: BudgetRecord[];
  reminders: Reminder[];
  bills: BillRecord[];
  insurance: InsuranceRecord[];
  language: Language;
  onSaveBudget: (budget: Omit<BudgetRecord, 'id' | 'createdAt'> & { id?: string }) => void;
  onDeleteBudget: (id: string) => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  expenses,
  loans,
  budgets,
  reminders,
  bills,
  insurance,
  language,
  onSaveBudget,
  onDeleteBudget,
}) => {
  const t = TRANSLATIONS[language];
  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const [budgetCat, setBudgetCat] = useState<ExpenseCategory>('Food');
  const [budgetLimit, setBudgetLimit] = useState('');

  const currentMonth = new Date().toISOString().slice(0, 7);

  // Separate Income and Expense
  const expenseTx = expenses.filter((e) => e.type !== 'income');
  const incomeTx = expenses.filter((e) => e.type === 'income');

  const totalIncome = incomeTx.reduce((sum, e) => sum + e.amount, 0);
  const totalExpense = expenseTx.reduce((sum, e) => sum + e.amount, 0);
  const netSavings = totalIncome - totalExpense;

  // Group current-month expenses by category for Budgets
  const monthlyCategoryTotals: Record<string, number> = {};
  expenseTx
    .filter((e) => e.date.startsWith(currentMonth))
    .forEach((e) => {
      monthlyCategoryTotals[e.category] = (monthlyCategoryTotals[e.category] || 0) + e.amount;
    });

  // Group all expenses by category for Breakdown
  const categoryTotals: Record<string, number> = {};
  expenseTx.forEach((e) => {
    categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
  });

  const sortedCategories = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
  const topCategory = sortedCategories[0] || ['None', 0];

  const completedReminders = reminders.filter((r) => r.isCompleted).length;
  const reminderCompletionRate =
    reminders.length > 0 ? Math.round((completedReminders / reminders.length) * 100) : 100;

  const totalPendingBills = bills
    .filter((b) => !b.isPaid)
    .reduce((sum, b) => sum + b.amount, 0);

  const totalAnnualInsurance = insurance.reduce((sum, i) => sum + i.premiumAmount, 0);
  const totalMonthlyEmi = loans
    .filter((l) => l.outstandingAmount > 0 && l.paidInstallments < l.totalInstallments)
    .reduce((sum, l) => sum + l.emiAmount, 0);

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'Food': return 'bg-orange-500';
      case 'Grocery': return 'bg-lime-600';
      case 'Travel': return 'bg-blue-500';
      case 'Shopping': return 'bg-purple-500';
      case 'Bills': return 'bg-red-500';
      case 'Rent': return 'bg-amber-600';
      case 'Medical': return 'bg-emerald-500';
      case 'Education': return 'bg-cyan-500';
      case 'EMI': return 'bg-indigo-600';
      case 'Insurance': return 'bg-violet-500';
      case 'Entertainment': return 'bg-pink-500';
      case 'Personal Care': return 'bg-rose-400';
      case 'Vehicle': return 'bg-slate-600';
      case 'Family & Gifts': return 'bg-fuchsia-500';
      case 'Investment': return 'bg-teal-600';
      default: return 'bg-gray-500';
    }
  };

  const budgetCategories: ExpenseCategory[] = [
    'Food',
    'Grocery',
    'Travel',
    'Shopping',
    'Bills',
    'Rent',
    'Medical',
    'Education',
    'EMI',
    'Insurance',
    'Entertainment',
    'Personal Care',
    'Vehicle',
    'Family & Gifts',
    'Investment',
    'Other',
  ];

  const getCategoryLabel = (cat: string) => {
    if (language === 'gu') {
      const map: Record<string, string> = {
        Food: t.catFood,
        Grocery: t.catGrocery,
        Travel: t.catTravel,
        Shopping: t.catShopping,
        Bills: t.catBills,
        Rent: t.catRent,
        Medical: t.catMedical,
        Education: t.catEducation,
        EMI: t.catEMI,
        Insurance: t.catInsurance,
        Entertainment: t.catEntertainment,
        'Personal Care': t.catPersonalCare,
        Vehicle: t.catVehicle,
        'Family & Gifts': t.catFamilyGifts,
        Investment: t.catInvestment,
        Other: t.catOther,
      };
      return map[cat] || cat;
    }
    return cat;
  };

  const handleBudgetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const limitNum = parseFloat(budgetLimit);
    if (isNaN(limitNum) || limitNum <= 0) return;
    const existing = budgets.find((b) => b.category === budgetCat);
    onSaveBudget({
      id: existing?.id,
      category: budgetCat,
      monthlyLimit: limitNum,
    });
    setBudgetLimit('');
    setShowBudgetForm(false);
  };

  return (
    <div className="space-y-4 pb-12 animate-in fade-in">
      {/* Top Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-amber-950 to-stone-900 rounded-3xl p-5 text-white shadow-xl space-y-4">
        <div>
          <span className="text-xs font-medium text-amber-200/80">
            {language === 'gu' ? 'માસિક આવક, ખર્ચ અને બચત અહેવાલ' : 'Income, Expense & Budget Report'}
          </span>
          <h2 className="text-3xl font-extrabold tabular-nums tracking-tight mt-0.5 drop-shadow-sm">
            ₹{netSavings.toLocaleString('en-IN')}
          </h2>
          <p className="text-xs text-stone-300 mt-1">
            {sortedCategories.length > 0
              ? language === 'gu'
                ? `સૌથી વધુ ખર્ચ: ${getCategoryLabel(topCategory[0])} (₹${topCategory[1].toLocaleString('en-IN')})`
                : `Top spending: ${topCategory[0]} (₹${topCategory[1].toLocaleString('en-IN')})`
              : language === 'gu'
                ? 'હજી સુધી કોઈ ખર્ચ નોંધાયેલ નથી'
                : 'No expenses recorded yet'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/10">
          <div>
            <div className="flex items-center space-x-1.5 text-xs text-emerald-400 font-medium">
              <ArrowDownLeft className="w-3.5 h-3.5" />
              <span>{t.totalIncome}</span>
            </div>
            <p className="text-lg font-bold tabular-nums text-white mt-0.5">
              +₹{totalIncome.toLocaleString('en-IN')}
            </p>
          </div>
          <div>
            <div className="flex items-center space-x-1.5 text-xs text-rose-400 font-medium">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>{t.totalSpent}</span>
            </div>
            <p className="text-lg font-bold tabular-nums text-white mt-0.5">
              -₹{totalExpense.toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      </div>

      {/* Monthly Category Budgets */}
      <div className="bg-white rounded-3xl p-4 border border-gray-100 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-gray-600 uppercase tracking-wider flex items-center space-x-1.5">
            <Target className="w-4 h-4 text-orange-600" />
            <span>{t.monthlyBudgets}</span>
          </h3>
          <button
            onClick={() => setShowBudgetForm(!showBudgetForm)}
            className="apk-btn-3d flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-gradient-to-b from-amber-500 to-orange-600 text-white text-xs font-bold"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.setBudget}</span>
          </button>
        </div>

        {showBudgetForm && (
          <form onSubmit={handleBudgetSubmit} className="bg-orange-50/70 p-3 rounded-2xl space-y-2 border border-orange-200">
            <div className="grid grid-cols-2 gap-2">
              <select
                value={budgetCat}
                onChange={(e) => setBudgetCat(e.target.value as ExpenseCategory)}
                className="px-2.5 py-2 rounded-xl border border-orange-200 bg-white text-xs font-bold"
              >
                {budgetCategories.map((c) => (
                  <option key={c} value={c}>
                    {getCategoryLabel(c)}
                  </option>
                ))}
              </select>
              <input
                type="number"
                required
                placeholder={t.monthlyLimit}
                value={budgetLimit}
                onChange={(e) => setBudgetLimit(e.target.value)}
                className="px-2.5 py-2 rounded-xl border border-orange-200 bg-white text-xs font-bold"
              />
            </div>
            <div className="flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setShowBudgetForm(false)}
                className="px-3 py-1.5 rounded-xl text-xs font-bold text-gray-600"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-xl bg-orange-600 text-white text-xs font-bold shadow"
              >
                {t.save}
              </button>
            </div>
          </form>
        )}

        <div className="space-y-3">
          {budgets.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-3">
              {language === 'gu' ? 'કોઈ માસિક બજેટ સેટ કરેલ નથી.' : 'No monthly budgets configured.'}
            </p>
          ) : (
            budgets.map((bud) => {
              const spent = monthlyCategoryTotals[bud.category] || 0;
              const pct = bud.monthlyLimit > 0 ? Math.min(100, Math.round((spent / bud.monthlyLimit) * 100)) : 0;
              const isOver = spent > bud.monthlyLimit;
              const isWarn = !isOver && pct >= 80;

              return (
                <div key={bud.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="font-bold text-gray-800">{getCategoryLabel(bud.category)}</span>
                    <div className="flex items-center space-x-2">
                      <span className={isOver ? 'text-rose-600 font-extrabold' : 'text-gray-600 font-semibold'}>
                        ₹{spent.toLocaleString('en-IN')} / ₹{bud.monthlyLimit.toLocaleString('en-IN')} ({pct}%)
                      </span>
                      <button
                        onClick={() => onDeleteBudget(bud.id)}
                        className="text-gray-300 hover:text-red-500 p-0.5 transition"
                        title={t.delete}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isOver ? 'bg-rose-500' : isWarn ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Category Spending Breakdown */}
      <div className="bg-white rounded-3xl p-4 border border-gray-100 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center space-x-1.5">
            <PieChart className="w-4 h-4 text-orange-600" />
            <span>{language === 'gu' ? 'કેટેગરી મુજબ ખર્ચ વિશ્લેષણ' : 'Spending By Category'}</span>
          </h3>
          <span className="text-xs font-bold text-gray-700">
            {sortedCategories.length} {language === 'gu' ? 'કેટેગરી' : 'categories'}
          </span>
        </div>

        <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden flex">
          {sortedCategories.map(([cat, amt]) => {
            const pct = totalExpense > 0 ? (amt / totalExpense) * 100 : 0;
            return (
              <div
                key={cat}
                style={{ width: `${pct}%` }}
                className={`${getCategoryColor(cat)} h-full transition-all duration-500`}
                title={`${getCategoryLabel(cat)}: ₹${amt} (${Math.round(pct)}%)`}
              />
            );
          })}
        </div>

        <div className="space-y-2.5 pt-1">
          {sortedCategories.map(([cat, amt]) => {
            const pct = totalExpense > 0 ? Math.round((amt / totalExpense) * 100) : 0;
            return (
              <div key={cat} className="flex items-center justify-between text-xs tabular-nums">
                <div className="flex items-center space-x-2.5">
                  <Category3DIcon category={cat} size="sm" />
                  <span className="font-semibold text-stone-800">{getCategoryLabel(cat)}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="text-stone-400">{pct}%</span>
                  <span className="font-bold text-stone-900 w-20 text-right">
                    ₹{amt.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Annual Liabilities & EMI Overview */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="bg-white rounded-2xl p-3.5 border border-gray-100 shadow-sm space-y-1">
          <span className="text-[10px] font-semibold text-gray-500 uppercase block">
            {language === 'gu' ? 'માસિક EMI' : 'Monthly EMI'}
          </span>
          <h4 className="text-sm font-extrabold text-indigo-700 tabular-nums">
            ₹{totalMonthlyEmi.toLocaleString('en-IN')}
          </h4>
        </div>

        <div className="bg-white rounded-2xl p-3.5 border border-gray-100 shadow-sm space-y-1">
          <span className="text-[10px] font-semibold text-gray-500 uppercase block">
            {language === 'gu' ? 'બાકી બિલ' : 'Due Bills'}
          </span>
          <h4 className="text-sm font-extrabold text-blue-700 tabular-nums">
            ₹{totalPendingBills.toLocaleString('en-IN')}
          </h4>
        </div>

        <div className="bg-white rounded-2xl p-3.5 border border-gray-100 shadow-sm space-y-1">
          <span className="text-[10px] font-semibold text-gray-500 uppercase block">
            {language === 'gu' ? 'વાર્ષિક વીમો' : 'Insurance'}
          </span>
          <h4 className="text-sm font-extrabold text-purple-700 tabular-nums">
            ₹{totalAnnualInsurance.toLocaleString('en-IN')}
          </h4>
        </div>
      </div>

      {/* Family Score */}
      <div className="bg-white rounded-3xl p-4 border border-gray-100 shadow-sm flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-600 apk-icon-3d text-white flex items-center justify-center shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-gray-900">
              {language === 'gu' ? 'કૌટુંબિક શિસ્ત સ્કોર' : 'Family Life Score'}
            </h4>
            <p className="text-xs text-gray-500">
              {language === 'gu' ? 'રિમાઇન્ડર અને બિલ સમયસરતા' : 'Tasks & bills completion rate'}
            </p>
          </div>
        </div>
        <div className="text-right tabular-nums">
          <span className="text-xl font-extrabold text-emerald-600">{reminderCompletionRate}%</span>
        </div>
      </div>
    </div>
  );
};
