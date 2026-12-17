import React, { useState } from 'react';
import {
  Landmark,
  Plus,
  Trash2,
  CheckCircle2,
  X,
  Edit2,
  Home,
  Car,
  Bike,
  CreditCard,
  Building2,
  Coins,
  FileText,
} from 'lucide-react';
import { LoanRecord, LoanType } from '../types';
import { Language, TRANSLATIONS } from '../utils/translations';

interface LoansViewProps {
  loans: LoanRecord[];
  language: Language;
  onAddLoan: (loan: Omit<LoanRecord, 'id' | 'createdAt'>) => void;
  onUpdateLoan: (loan: LoanRecord) => void;
  onDeleteLoan: (id: string) => void;
  onPayEmi: (loan: LoanRecord) => void;
}

export const LoansView: React.FC<LoansViewProps> = ({
  loans,
  language,
  onAddLoan,
  onUpdateLoan,
  onDeleteLoan,
  onPayEmi,
}) => {
  const t = TRANSLATIONS[language];
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLoan, setEditingLoan] = useState<LoanRecord | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [loanType, setLoanType] = useState<LoanType>('home');
  const [lender, setLender] = useState('');
  const [accountRef, setAccountRef] = useState('');
  const [originalAmount, setOriginalAmount] = useState('');
  const [outstandingAmount, setOutstandingAmount] = useState('');
  const [interestRate, setInterestRate] = useState('8.5');
  const [emiAmount, setEmiAmount] = useState('');
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [dueDay, setDueDay] = useState('5');
  const [totalInstallments, setTotalInstallments] = useState('60');
  const [paidInstallments, setPaidInstallments] = useState('0');
  const [notes, setNotes] = useState('');

  const loanTypeOptions: {
    id: LoanType;
    gu: string;
    en: string;
    Icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'home', gu: 'હોમ લોન', en: 'Home', Icon: Home },
    { id: 'car', gu: 'કાર લોન', en: 'Car', Icon: Car },
    { id: 'bike', gu: 'બાઇક લોન', en: 'Bike', Icon: Bike },
    { id: 'personal', gu: 'પર્સનલ લોન', en: 'Personal', Icon: CreditCard },
    { id: 'business', gu: 'બિઝનેસ લોન', en: 'Business', Icon: Building2 },
    { id: 'gold', gu: 'ગોલ્ડ લોન', en: 'Gold', Icon: Coins },
    { id: 'other', gu: 'અન્ય લોન', en: 'Other', Icon: FileText },
  ];

  const getLoanLabel = (type: LoanType) => {
    const found = loanTypeOptions.find((o) => o.id === type);
    if (!found) return type;
    return language === 'gu' ? found.gu : found.en;
  };

  const getLoanGradient = (type: LoanType) => {
    switch (type) {
      case 'home': return 'from-indigo-500 to-blue-700';
      case 'car': return 'from-sky-400 to-blue-600';
      case 'bike': return 'from-orange-400 to-rose-600';
      case 'personal': return 'from-violet-500 to-purple-700';
      case 'business': return 'from-teal-500 to-emerald-700';
      case 'gold': return 'from-amber-400 to-orange-500';
      default: return 'from-slate-500 to-stone-700';
    }
  };

  const renderLoanIcon = (type: LoanType, className = 'w-5 h-5') => {
    const found = loanTypeOptions.find((o) => o.id === type);
    const Icon = found?.Icon || Landmark;
    return <Icon className={className} />;
  };

  const totalOutstanding = loans.reduce((sum, l) => sum + l.outstandingAmount, 0);
  const totalMonthlyEmi = loans
    .filter((l) => l.outstandingAmount > 0 && l.paidInstallments < l.totalInstallments)
    .reduce((sum, l) => sum + l.emiAmount, 0);

  const resetForm = () => {
    setEditingLoan(null);
    setLoanType('home');
    setLender('');
    setAccountRef('');
    setOriginalAmount('');
    setOutstandingAmount('');
    setInterestRate('8.5');
    setEmiAmount('');
    setStartDate(new Date().toISOString().slice(0, 10));
    setDueDay('5');
    setTotalInstallments('60');
    setPaidInstallments('0');
    setNotes('');
  };

  const openEdit = (loan: LoanRecord) => {
    setEditingLoan(loan);
    setLoanType(loan.loanType);
    setLender(loan.lender);
    setAccountRef(loan.accountRef || '');
    setOriginalAmount(String(loan.originalAmount));
    setOutstandingAmount(String(loan.outstandingAmount));
    setInterestRate(String(loan.interestRate));
    setEmiAmount(String(loan.emiAmount));
    setStartDate(loan.startDate || new Date().toISOString().slice(0, 10));
    setDueDay(String(loan.dueDay || 5));
    setTotalInstallments(String(loan.totalInstallments || 12));
    setPaidInstallments(String(loan.paidInstallments || 0));
    setNotes(loan.notes || '');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lender.trim()) return;

    const orig = parseFloat(originalAmount) || 0;
    const outst = outstandingAmount === '' ? orig : parseFloat(outstandingAmount) || 0;

    const payload: Omit<LoanRecord, 'id' | 'createdAt'> = {
      loanType,
      lender: lender.trim(),
      accountRef: accountRef.trim(),
      originalAmount: orig,
      outstandingAmount: outst,
      interestRate: parseFloat(interestRate) || 0,
      emiAmount: parseFloat(emiAmount) || 0,
      startDate,
      dueDay: Math.min(31, Math.max(1, parseInt(dueDay, 10) || 5)),
      totalInstallments: Math.max(1, parseInt(totalInstallments, 10) || 12),
      paidInstallments: Math.max(0, parseInt(paidInstallments, 10) || 0),
      familyMember: 'Self',
      notes: notes.trim(),
    };

    if (editingLoan) {
      onUpdateLoan({ ...editingLoan, ...payload });
    } else {
      onAddLoan(payload);
    }

    setIsModalOpen(false);
    resetForm();
  };

  return (
    <div className="space-y-4 pb-12 animate-in fade-in">
      {/* Top Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-stone-900 rounded-3xl p-5 text-white shadow-xl">
        <div className="flex justify-between items-start gap-3">
          <div>
            <span className="text-xs font-medium text-indigo-200/80">
              {language === 'gu' ? 'કુલ બાકી લોન અને EMI' : 'Total Outstanding Loans'}
            </span>
            <h2 className="text-3xl font-extrabold mt-0.5 tabular-nums tracking-tight drop-shadow-sm">
              ₹{totalOutstanding.toLocaleString('en-IN')}
            </h2>
            <p className="text-xs text-stone-300 mt-1 tabular-nums">
              {language === 'gu' ? 'માસિક કુલ EMI:' : 'Monthly EMI:'}{' '}
              <strong className="text-white">₹{totalMonthlyEmi.toLocaleString('en-IN')}</strong> ·{' '}
              {loans.length} {language === 'gu' ? 'લોન' : 'loans'}
            </p>
          </div>
          <button
            onClick={() => {
              resetForm();
              setIsModalOpen(true);
            }}
            className="apk-btn-3d flex items-center space-x-1.5 px-3.5 py-2.5 min-h-[44px] bg-gradient-to-b from-indigo-500 to-blue-600 text-white rounded-2xl font-bold text-xs whitespace-nowrap"
          >
            <Plus className="w-4 h-4 stroke-[2.75]" />
            <span>{t.addLoan}</span>
          </button>
        </div>
      </div>

      {/* Loans List */}
      <div className="space-y-3">
        {loans.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 text-center border border-dashed border-gray-200">
            <Landmark className="w-8 h-8 mx-auto text-indigo-400 mb-2" />
            <p className="text-gray-500 text-sm font-medium">
              {language === 'gu' ? 'કોઈ લોન કે EMI નોંધાયેલ નથી.' : 'No loans or EMIs tracked yet.'}
            </p>
          </div>
        ) : (
          loans.map((loan) => {
            const pct =
              loan.totalInstallments > 0
                ? Math.min(100, Math.round((loan.paidInstallments / loan.totalInstallments) * 100))
                : 0;
            const isClosed = loan.outstandingAmount <= 0 || loan.paidInstallments >= loan.totalInstallments;

            return (
              <div
                key={loan.id}
                className={`bg-white rounded-3xl p-4 border shadow-sm transition space-y-3 ${
                  isClosed ? 'border-emerald-200 bg-emerald-50/30' : 'border-gray-100 hover:border-indigo-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start space-x-3">
                    <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${getLoanGradient(loan.loanType)} apk-icon-3d text-white flex items-center justify-center shrink-0`}>
                      {renderLoanIcon(loan.loanType, 'w-5 h-5 stroke-[2.1]')}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-indigo-700">
                        {getLoanLabel(loan.loanType)}
                      </p>
                      <h4 className="text-base font-bold text-stone-900 mt-0.5 leading-tight">
                        {loan.lender}
                      </h4>
                      {loan.accountRef && (
                        <p className="text-[11px] text-stone-400 font-mono">A/C: {loan.accountRef}</p>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-[11px] font-medium text-stone-400 block">
                      {t.outstanding}
                    </span>
                    <span className="text-base font-extrabold text-indigo-900 tabular-nums">
                      ₹{loan.outstandingAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div>
                  <div className="flex justify-between text-[11px] font-semibold text-stone-600 mb-1 tabular-nums">
                    <span>
                      {t.installments}: {loan.paidInstallments} / {loan.totalInstallments} ({pct}%)
                    </span>
                    <span className="text-indigo-700 font-bold">
                      EMI: ₹{loan.emiAmount.toLocaleString('en-IN')}
                      {language === 'gu' ? '/મહિનો' : '/mo'}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isClosed ? 'bg-emerald-500' : 'bg-indigo-600'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {/* Metadata Grid */}
                <div className="grid grid-cols-3 gap-2 text-[11px] bg-gray-50 p-2.5 rounded-2xl tabular-nums">
                  <div>
                    <span className="text-gray-400 block">{t.interestRate}</span>
                    <span className="font-bold text-gray-800">{loan.interestRate}% p.a.</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block">{t.dueDay}</span>
                    <span className="font-bold text-gray-800">
                      {language === 'gu' ? `દર મહિનાની ${loan.dueDay} તારીખ` : `${loan.dueDay}th Monthly`}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400 block">{language === 'gu' ? 'મૂળ રકમ' : 'Principal'}</span>
                    <span className="font-bold text-gray-800">₹{loan.originalAmount.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {loan.notes && (
                  <p className="text-xs text-stone-500 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                    <span>{loan.notes}</span>
                  </p>
                )}

                {/* Action Row */}
                <div className="flex items-center justify-between pt-1 gap-2">
                  {!isClosed ? (
                    <button
                      onClick={() => onPayEmi(loan)}
                      className="apk-btn-3d flex-1 min-h-[42px] flex items-center justify-center space-x-1.5 py-2 px-3 rounded-xl bg-gradient-to-b from-indigo-500 to-blue-600 text-white text-xs font-bold"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {t.payEmi} (₹{loan.emiAmount.toLocaleString('en-IN')})
                      </span>
                    </button>
                  ) : (
                    <div className="flex-1 py-2 px-3 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center justify-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{language === 'gu' ? 'લોન પૂર્ણ થયેલ છે' : 'Loan Paid Off'}</span>
                    </div>
                  )}
                  <button
                    onClick={() => openEdit(loan)}
                    className="p-2.5 min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 transition"
                    title={t.edit}
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  {confirmDeleteId === loan.id ? (
                    <button
                      onClick={() => {
                        onDeleteLoan(loan.id);
                        setConfirmDeleteId(null);
                      }}
                      onBlur={() => setConfirmDeleteId(null)}
                      className="px-3 min-h-[42px] flex items-center justify-center rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition"
                    >
                      {language === 'gu' ? 'કાઢો' : 'Confirm'}
                    </button>
                  ) : (
                    <button
                      onClick={() => setConfirmDeleteId(loan.id)}
                      className="p-2.5 min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl bg-red-50 hover:bg-red-100 text-red-600 transition"
                      title={t.delete}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add / Edit Loan Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[88dvh] flex flex-col safe-bottom">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-indigo-50">
              <div className="flex items-center space-x-2">
                <Landmark className="w-5 h-5 text-indigo-700" />
                <h3 className="font-bold text-gray-900 text-base">
                  {editingLoan ? (language === 'gu' ? 'લોન સુધારો' : 'Edit Loan') : t.addLoan}
                </h3>
              </div>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  resetForm();
                }}
                className="p-2 rounded-full hover:bg-gray-200/80 text-gray-500 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-3 flex-1 min-h-0 overflow-y-auto">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">
                  {language === 'gu' ? 'લોનનો પ્રકાર' : 'Loan Type'}
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {loanTypeOptions.map((opt) => {
                    const OptIcon = opt.Icon;
                    return (
                      <button
                        type="button"
                        key={opt.id}
                        onClick={() => setLoanType(opt.id)}
                        className={`py-2 px-2 rounded-xl text-xs font-semibold border transition flex items-center justify-center gap-1.5 ${
                          loanType === opt.id
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                            : 'border-stone-200 text-stone-700'
                        }`}
                      >
                        <OptIcon className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{language === 'gu' ? opt.gu : opt.en}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">{t.lender} *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. SBI, HDFC Bank"
                    value={lender}
                    onChange={(e) => setLender(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">
                    {language === 'gu' ? 'લોન એકાઉન્ટ નં.' : 'Account Ref'}
                  </label>
                  <input
                    type="text"
                    placeholder="HL-102938"
                    value={accountRef}
                    onChange={(e) => setAccountRef(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">
                    {language === 'gu' ? 'કુલ લોન રકમ (₹)' : 'Original Amount (₹)'} *
                  </label>
                  <input
                    type="number"
                    required
                    value={originalAmount}
                    onChange={(e) => setOriginalAmount(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">
                    {t.outstanding} (₹)
                  </label>
                  <input
                    type="number"
                    placeholder={originalAmount || '0'}
                    value={outstandingAmount}
                    onChange={(e) => setOutstandingAmount(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">{t.monthlyEmi} *</label>
                  <input
                    type="number"
                    required
                    value={emiAmount}
                    onChange={(e) => setEmiAmount(e.target.value)}
                    className="w-full px-2.5 py-2 border border-gray-200 rounded-xl text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">{t.interestRate}</label>
                  <input
                    type="number"
                    step="0.1"
                    value={interestRate}
                    onChange={(e) => setInterestRate(e.target.value)}
                    className="w-full px-2.5 py-2 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">{t.dueDay} (1-31)</label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={dueDay}
                    onChange={(e) => setDueDay(e.target.value)}
                    className="w-full px-2.5 py-2 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">
                    {language === 'gu' ? 'કુલ હપ્તા' : 'Total EMIs'}
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={totalInstallments}
                    onChange={(e) => setTotalInstallments(e.target.value)}
                    className="w-full px-2.5 py-2 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">
                    {language === 'gu' ? 'ભરાયેલ હપ્તા' : 'Paid EMIs'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={paidInstallments}
                    onChange={(e) => setPaidInstallments(e.target.value)}
                    className="w-full px-2.5 py-2 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">{t.note}</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={language === 'gu' ? 'વધારાની વિગત...' : 'Optional notes...'}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm"
                />
              </div>

              <div className="flex space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    resetForm();
                  }}
                  className="flex-1 min-h-[44px] py-2.5 rounded-xl border border-gray-200 text-gray-600 text-xs font-bold"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="apk-btn-3d flex-1 min-h-[44px] py-2.5 rounded-xl bg-gradient-to-b from-indigo-500 to-blue-600 text-white text-xs font-bold"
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
