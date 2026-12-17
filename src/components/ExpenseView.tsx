import React, { useState, useMemo, useEffect } from 'react';
import {
  Plus,
  Trash2,
  Edit2,
  Search,
  X,
  ArrowDownLeft,
  ArrowUpRight,
  Paperclip,
  Wallet,
} from 'lucide-react';
import {
  Transaction,
  ExpenseCategory,
  IncomeCategory,
  TransactionType,
  PaymentMode,
} from '../types';
import { Language, TRANSLATIONS } from '../utils/translations';
import { getIstDateKey } from '../utils/choghadiya';
import { CategoryIcon, Category3DIcon, getCategoryGradient } from './CategoryIcon';

interface ExpenseViewProps {
  expenses: Transaction[];
  language: Language;
  initialTxType?: TransactionType;
  onAddExpense: (expense: Omit<Transaction, 'id' | 'createdAt'>) => void;
  onUpdateExpense: (expense: Transaction) => void;
  onDeleteExpense: (id: string) => void;
  isAddModalOpen: boolean;
  setIsAddModalOpen: (open: boolean) => void;
}

export const ExpenseView: React.FC<ExpenseViewProps> = ({
  expenses,
  language,
  initialTxType = 'expense',
  onAddExpense,
  onUpdateExpense,
  onDeleteExpense,
  isAddModalOpen,
  setIsAddModalOpen,
}) => {
  const t = TRANSLATIONS[language];
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<'all' | TransactionType>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [editingExpense, setEditingExpense] = useState<Transaction | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  // Form states for Add / Edit (no Time field; familyMember always defaults to 'Self')
  const [txType, setTxType] = useState<TransactionType>(initialTxType);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<string>('Food');
  const [date, setDate] = useState(() => getIstDateKey(new Date()));
  const [note, setNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMode>('upi');
  const [account, setAccount] = useState('HDFC Bank');
  const [receiptUrl, setReceiptUrl] = useState('');

  useEffect(() => {
    if (isAddModalOpen && !editingExpense) {
      setTxType(initialTxType);
      setCategory(initialTxType === 'income' ? 'Salary' : 'Food');
    }
  }, [isAddModalOpen, initialTxType, editingExpense]);

  const expenseCategories: ExpenseCategory[] = [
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

  const incomeCategories: IncomeCategory[] = [
    'Salary',
    'Business',
    'Freelance',
    'Investment',
    'Interest',
    'Rent Income',
    'Bonus',
    'Gift',
    'Refund',
    'Other Income',
  ];

  const activeCategories = txType === 'income' ? incomeCategories : expenseCategories;

  const getCategoryLabel = (cat: string, type?: TransactionType) => {
    const resolvedType = type ?? txType;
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
        Investment: resolvedType === 'income' ? t.incInvestment : t.catInvestment,
        Other: t.catOther,
        Salary: t.incSalary,
        Business: t.incBusiness,
        Freelance: t.incFreelance,
        Interest: t.incInterest,
        'Rent Income': t.incRent,
        Bonus: t.incBonus,
        Gift: t.incGift,
        Refund: t.incRefund,
        'Other Income': t.incOther,
      };
      return map[cat] || cat;
    }
    return cat;
  };

  const getPaymentLabel = (mode: PaymentMode) => {
    switch (mode) {
      case 'upi': return 'UPI';
      case 'cash': return language === 'gu' ? 'રોકડ' : 'Cash';
      case 'bank': return language === 'gu' ? 'બેંક' : 'Bank';
      case 'card': return language === 'gu' ? 'કાર્ડ' : 'Card';
    }
  };

  // Distinct available months
  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    expenses.forEach((e) => set.add(e.date.slice(0, 7)));
    return Array.from(set).sort().reverse();
  }, [expenses]);

  const filteredExpenses = useMemo(() => {
    return expenses.filter((e) => {
      const matchMonth = selectedMonth === 'all' || e.date.startsWith(selectedMonth);
      const matchType = selectedType === 'all' || e.type === selectedType;
      const matchCat = selectedCategory === 'all' || e.category === selectedCategory;
      const matchSearch =
        e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (e.note && e.note.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (e.account && e.account.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchMonth && matchType && matchCat && matchSearch;
    });
  }, [expenses, selectedMonth, selectedType, selectedCategory, searchQuery]);

  const totalIncome = filteredExpenses
    .filter((e) => e.type === 'income')
    .reduce((sum, e) => sum + e.amount, 0);

  const totalExpense = filteredExpenses
    .filter((e) => e.type === 'expense')
    .reduce((sum, e) => sum + e.amount, 0);

  const netBalance = totalIncome - totalExpense;

  const openEditModal = (exp: Transaction) => {
    setEditingExpense(exp);
    setTxType(exp.type || 'expense');
    setTitle(exp.title);
    setAmount(exp.amount.toString());
    setCategory(exp.category);
    setDate(exp.date);
    setNote(exp.note || '');
    setPaymentMethod(exp.paymentMethod || 'upi');
    setAccount(exp.account || 'HDFC Bank');
    setReceiptUrl(exp.receiptUrl || '');
    setIsAddModalOpen(true);
  };

  const resetForm = (defaultType: TransactionType = 'expense') => {
    setEditingExpense(null);
    setFileError(null);
    setTxType(defaultType);
    setTitle('');
    setAmount('');
    setCategory(defaultType === 'income' ? 'Salary' : 'Food');
    setDate(getIstDateKey(new Date()));
    setNote('');
    setPaymentMethod('upi');
    setAccount('HDFC Bank');
    setReceiptUrl('');
  };

  const openNewModal = (type: TransactionType) => {
    resetForm(type);
    setIsAddModalOpen(true);
  };

  const handleReceiptChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 450 * 1024) {
      setFileError(language === 'gu' ? 'ફોટો 450 KB થી નાનો પસંદ કરો.' : 'Please choose an image smaller than 450 KB.');
      return;
    }
    setFileError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setReceiptUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (!title.trim() || isNaN(parsedAmount) || parsedAmount <= 0) return;

    const payload: Omit<Transaction, 'id' | 'createdAt'> = {
      type: txType,
      title: title.trim(),
      amount: parsedAmount,
      category,
      subcategory: title.trim(),
      date,
      note: note.trim(),
      paymentMethod,
      account: account.trim() || 'Primary',
      familyMember: 'Self',
      receiptUrl: receiptUrl || undefined,
    };

    if (editingExpense) {
      onUpdateExpense({
        ...editingExpense,
        ...payload,
      });
    } else {
      onAddExpense(payload);
    }

    setIsAddModalOpen(false);
    resetForm();
  };

  const filterCategoryList =
    selectedType === 'income'
      ? incomeCategories
      : selectedType === 'expense'
        ? expenseCategories
        : [...expenseCategories, ...incomeCategories.filter((c) => c !== 'Investment')];

  return (
    <div className="space-y-4 pb-12 animate-in fade-in">
      {/* Top Income / Expense / Balance Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-stone-900 rounded-3xl p-5 text-white shadow-xl space-y-4">
        <div className="flex justify-between items-start gap-2">
          <div>
            <span className="text-xs font-medium text-indigo-200/80">
              {t.netBalance}
            </span>
            <h2 className="text-3xl font-extrabold mt-0.5 tabular-nums tracking-tight drop-shadow-sm">
              ₹{netBalance.toLocaleString('en-IN')}
            </h2>
          </div>

          {/* Separate Expense & Income 3D Buttons */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => openNewModal('expense')}
              className="apk-btn-3d flex items-center space-x-1 px-3 py-2.5 min-h-[44px] bg-gradient-to-b from-rose-500 to-red-600 text-white rounded-2xl font-bold text-xs whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.75]" />
              <span>{t.addExpenseShort}</span>
            </button>
            <button
              onClick={() => openNewModal('income')}
              className="apk-btn-3d flex items-center space-x-1 px-3 py-2.5 min-h-[44px] bg-gradient-to-b from-emerald-500 to-teal-600 text-white rounded-2xl font-bold text-xs whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.75]" />
              <span>{t.addIncomeShort}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/10">
          <div>
            <div className="flex items-center space-x-1.5 text-xs text-emerald-400 font-medium">
              <ArrowDownLeft className="w-3.5 h-3.5" />
              <span>{t.totalIncome}</span>
            </div>
            <p className="text-lg font-bold tabular-nums mt-0.5 text-white">
              +₹{totalIncome.toLocaleString('en-IN')}
            </p>
          </div>
          <div>
            <div className="flex items-center space-x-1.5 text-xs text-rose-400 font-medium">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>{t.totalSpent}</span>
            </div>
            <p className="text-lg font-bold tabular-nums mt-0.5 text-white">
              -₹{totalExpense.toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      </div>

      {/* Type Switcher + Search & Filters */}
      <div className="bg-white rounded-2xl p-3 border border-gray-100 shadow-sm space-y-2.5">
        <div className="grid grid-cols-3 gap-1.5 bg-gray-100 p-1 rounded-xl">
          {(['all', 'expense', 'income'] as const).map((typeOpt) => (
            <button
              key={typeOpt}
              onClick={() => {
                setSelectedType(typeOpt);
                setSelectedCategory('all');
              }}
              className={`py-1.5 rounded-lg text-xs font-bold transition ${
                selectedType === typeOpt
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              {typeOpt === 'all'
                ? language === 'gu'
                  ? 'બધું'
                  : 'All'
                : typeOpt === 'income'
                  ? t.income
                  : t.expense}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            placeholder={language === 'gu' ? 'વિગત, ખાતું અથવા નોંધ શોધો...' : 'Search entries, accounts...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-gray-50 rounded-xl text-xs text-gray-800 placeholder-gray-400 border border-transparent focus:border-red-300 focus:bg-white focus:outline-none transition"
          />
        </div>

        <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="text-xs bg-gray-100 text-gray-700 py-1.5 px-2.5 rounded-xl border-none focus:ring-1 focus:ring-red-400 cursor-pointer font-medium"
          >
            <option value="all">{language === 'gu' ? 'તમામ મહિના' : 'All Months'}</option>
            {availableMonths.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <button
            onClick={() => setSelectedCategory('all')}
            className={`text-xs px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition ${
              selectedCategory === 'all'
                ? 'bg-stone-900 text-white'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            {language === 'gu' ? 'બધી કેટેગરી' : 'All'}
          </button>
          {filterCategoryList.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`text-xs px-2.5 py-1.5 rounded-xl font-medium whitespace-nowrap transition flex items-center space-x-1.5 ${
                selectedCategory === cat
                  ? 'bg-stone-900 text-white'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              <CategoryIcon category={cat} className="w-3.5 h-3.5 shrink-0" />
              <span>{getCategoryLabel(cat)}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Transactions List */}
      <div className="space-y-2">
        {filteredExpenses.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 text-center border border-dashed border-gray-200 space-y-3">
            <p className="text-gray-400 text-sm font-medium">{t.noExpenses}</p>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => openNewModal('expense')}
                className="inline-flex items-center space-x-1 text-xs text-red-600 font-bold hover:underline"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.addExpense}</span>
              </button>
              <button
                onClick={() => openNewModal('income')}
                className="inline-flex items-center space-x-1 text-xs text-emerald-600 font-bold hover:underline"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.addIncome}</span>
              </button>
            </div>
          </div>
        ) : (
          filteredExpenses.map((exp) => {
            const isIncome = exp.type === 'income';
            return (
              <div
                key={exp.id}
                className="apk-tile-3d bg-white rounded-2xl p-3.5 border border-stone-200/70 hover:border-orange-200 transition flex items-center justify-between gap-2 group"
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <Category3DIcon category={exp.category} isIncome={isIncome} />
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-stone-900 leading-tight truncate">
                      {exp.title}
                    </h4>
                    <div className="flex flex-wrap items-center gap-1.5 mt-0.5 text-xs text-stone-500">
                      <span className="font-medium text-stone-600">
                        {getCategoryLabel(exp.category, exp.type)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{exp.date}</span>
                      {exp.paymentMethod && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-stone-600">
                            {getPaymentLabel(exp.paymentMethod)}
                          </span>
                        </>
                      )}
                    </div>
                    {(exp.note || exp.account) && (
                      <p className="text-[11px] text-stone-400 mt-0.5 line-clamp-1">
                        {exp.account ? `${exp.account}${exp.note ? ' · ' : ''}` : ''}
                        {exp.note}
                      </p>
                    )}
                    {exp.receiptUrl && (
                      <a
                        href={exp.receiptUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center space-x-1 text-[10px] text-indigo-600 font-semibold mt-0.5 hover:underline"
                      >
                        <Paperclip className="w-3 h-3" />
                        <span>{language === 'gu' ? 'રસીદ જુઓ' : 'View Receipt'}</span>
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-1.5 shrink-0">
                  <span
                    className={`text-sm sm:text-base font-extrabold tracking-tight tabular-nums ${
                      isIncome ? 'text-emerald-600' : 'text-gray-900'
                    }`}
                  >
                    {isIncome ? '+' : '-'}₹{exp.amount.toLocaleString('en-IN')}
                  </span>
                  <div className="flex items-center space-x-0.5">
                    <button
                      onClick={() => openEditModal(exp)}
                      className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition"
                      title={t.edit}
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    {confirmDeleteId === exp.id ? (
                      <button
                        onClick={() => {
                          onDeleteExpense(exp.id);
                          setConfirmDeleteId(null);
                        }}
                        onBlur={() => setConfirmDeleteId(null)}
                        className="px-2 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold hover:bg-rose-700 transition"
                      >
                        {language === 'gu' ? 'કાઢો' : 'Confirm'}
                      </button>
                    ) : (
                      <button
                        onClick={() => setConfirmDeleteId(exp.id)}
                        className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600 transition"
                        title={t.delete}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add / Edit Transaction Modal (No Time field, Self default, rich categories) */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[88dvh] flex flex-col safe-bottom">
            <div
              className={`px-5 py-4 border-b border-stone-100 flex items-center justify-between ${
                txType === 'income' ? 'bg-emerald-50/70' : 'bg-rose-50/60'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                    txType === 'income' ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                  }`}
                >
                  <Wallet className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-stone-900 text-base">
                  {editingExpense
                    ? t.editExpense
                    : txType === 'income'
                      ? t.addIncome
                      : t.addExpense}
                </h3>
              </div>
              <button
                onClick={() => {
                  setIsAddModalOpen(false);
                  resetForm();
                }}
                className="p-2 rounded-full hover:bg-gray-200/80 text-gray-500 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
              <div className="p-5 space-y-3.5 overflow-y-auto flex-1">
                {/* Income / Expense Switcher */}
                <div className="grid grid-cols-2 gap-2 bg-gray-100 p-1 rounded-2xl">
                  <button
                    type="button"
                    onClick={() => {
                      setTxType('expense');
                      setCategory('Food');
                    }}
                    className={`py-2 rounded-xl text-xs font-bold transition ${
                      txType === 'expense'
                        ? 'bg-red-600 text-white shadow'
                        : 'text-gray-600'
                    }`}
                  >
                    {t.expense}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTxType('income');
                      setCategory('Salary');
                    }}
                    className={`py-2 rounded-xl text-xs font-bold transition ${
                      txType === 'income'
                        ? 'bg-emerald-600 text-white shadow'
                        : 'text-gray-600'
                    }`}
                  >
                    {t.income}
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">
                    {t.title} *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={
                      txType === 'income'
                        ? language === 'gu'
                          ? 'દા.ત. માસિક પગાર, બોનસ, વ્યાજ'
                          : 'e.g. Monthly Salary, Freelance'
                        : language === 'gu'
                          ? 'દા.ત. ડી-માર્ટ કરિયાણું, પેટ્રોલ, શાકભાજી'
                          : 'e.g. D-Mart Grocery, Petrol'
                    }
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-red-400 focus:outline-none"
                  />
                </div>

                {/* Amount & Date only (No Time field) */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">
                      {t.amount} *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      placeholder="500"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm font-bold text-gray-900 focus:ring-2 focus:ring-red-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">
                      {t.date}
                    </label>
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-red-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">
                    {t.category}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-44 overflow-y-auto pr-0.5">
                    {activeCategories.map((cat) => {
                      const active = category === cat;
                      const grad = getCategoryGradient(cat, txType === 'income');
                      return (
                        <button
                          type="button"
                          key={cat}
                          onClick={() => setCategory(cat)}
                          className={`flex items-center space-x-1.5 p-2 rounded-xl text-xs font-medium border text-left transition ${
                            active
                              ? txType === 'income'
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold shadow-sm'
                                : 'border-orange-500 bg-orange-50 text-orange-900 font-bold shadow-sm'
                              : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          <span className={`w-6 h-6 rounded-lg bg-gradient-to-br ${grad} apk-icon-3d text-white flex items-center justify-center shrink-0`}>
                            <CategoryIcon category={cat} className="w-3.5 h-3.5" />
                          </span>
                          <span className="truncate">{getCategoryLabel(cat)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">
                    {t.paymentMethod}
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(['upi', 'cash', 'bank', 'card'] as const).map((method) => (
                      <button
                        type="button"
                        key={method}
                        onClick={() => setPaymentMethod(method)}
                        className={`py-2 px-2 rounded-xl text-xs font-semibold text-center border transition ${
                          paymentMethod === method
                            ? 'border-gray-900 bg-gray-900 text-white'
                            : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        {getPaymentLabel(method)}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">
                    {t.account}
                  </label>
                  <input
                    type="text"
                    placeholder="HDFC, SBI, Cash, GPay"
                    value={account}
                    onChange={(e) => setAccount(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-red-400 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">
                      {t.note}
                    </label>
                    <input
                      type="text"
                      placeholder={language === 'gu' ? 'કોના માટે / વિગત લખો...' : 'Person / Notes...'}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">
                      {t.receipt}
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleReceiptChange}
                      className="w-full text-[11px] text-gray-500 file:mr-2 file:py-1.5 file:px-2 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-gray-100 file:text-gray-700"
                    />
                  </div>
                </div>
                {fileError && (
                  <p className="text-xs text-rose-600 font-semibold">{fileError}</p>
                )}
              </div>

              {/* Sticky Modal Footer */}
              <div className="flex items-center space-x-2 px-5 py-3 border-t border-stone-100 bg-white shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddModalOpen(false);
                    resetForm();
                  }}
                  className="flex-1 min-h-[44px] py-2.5 rounded-xl border border-gray-200 text-gray-600 text-xs font-bold hover:bg-gray-50 transition"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className={`apk-btn-3d flex-1 min-h-[44px] py-2.5 rounded-xl text-white text-xs font-bold ${
                    txType === 'income'
                      ? 'bg-gradient-to-b from-emerald-500 to-teal-600'
                      : 'bg-gradient-to-b from-rose-500 to-red-600'
                  }`}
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
