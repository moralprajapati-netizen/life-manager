import React, { useState } from 'react';
import {
  Receipt,
  Shield,
  Plus,
  Trash2,
  CheckCircle2,
  X,
  Paperclip,
  CalendarDays,
  Phone,
  FileText,
} from 'lucide-react';
import {
  BillRecord,
  BillType,
  BillFrequency,
  InsuranceRecord,
  InsuranceType,
  PaymentFrequency,
} from '../types';
import { Language, TRANSLATIONS } from '../utils/translations';
import { getIstDateKey } from '../utils/choghadiya';

interface BillsInsuranceViewProps {
  bills: BillRecord[];
  insurance: InsuranceRecord[];
  language: Language;
  onAddBill: (bill: Omit<BillRecord, 'id' | 'createdAt'>) => void;
  onToggleBillPaid: (bill: BillRecord) => void;
  onDeleteBill: (id: string) => void;
  onAddInsurance: (ins: Omit<InsuranceRecord, 'id' | 'createdAt'>) => void;
  onDeleteInsurance: (id: string) => void;
}

export const BillsInsuranceView: React.FC<BillsInsuranceViewProps> = ({
  bills,
  insurance,
  language,
  onAddBill,
  onToggleBillPaid,
  onDeleteBill,
  onAddInsurance,
  onDeleteInsurance,
}) => {
  const t = TRANSLATIONS[language];
  const [activeTab, setActiveTab] = useState<'bills' | 'insurance'>('bills');
  const [isAddBillOpen, setIsAddBillOpen] = useState(false);
  const [isAddInsuranceOpen, setIsAddInsuranceOpen] = useState(false);

  // Bill Form state
  const [billName, setBillName] = useState('');
  const [billType, setBillType] = useState<BillType>('electricity');
  const [billDueDate, setBillDueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [billAmount, setBillAmount] = useState('');
  const [billFrequency, setBillFrequency] = useState<BillFrequency>('monthly');
  const [billAccountNo, setBillAccountNo] = useState('');

  // Insurance Form state
  const [insType, setInsType] = useState<InsuranceType>('lic');
  const [insPolicyName, setInsPolicyName] = useState('');
  const [insCompany, setInsCompany] = useState('');
  const [insPolicyNo, setInsPolicyNo] = useState('');
  const [insPremiumAmt, setInsPremiumAmt] = useState('');
  const [insFrequency, setInsFrequency] = useState<PaymentFrequency>('yearly');
  const [insPremiumDate, setInsPremiumDate] = useState(() => getIstDateKey(new Date()));
  const [insRenewalDate, setInsRenewalDate] = useState(() => getIstDateKey(new Date()));
  const [insExpiryDate, setInsExpiryDate] = useState('');
  const [insDocUrl, setInsDocUrl] = useState('');
  const [docError, setDocError] = useState<string | null>(null);
  const [insContact, setInsContact] = useState('');
  const [insNotes, setInsNotes] = useState('');

  const billTypes: { id: BillType; gu: string; en: string }[] = [
    { id: 'electricity', gu: 'વીજળી', en: 'Electricity' },
    { id: 'gas', gu: 'ગેસ', en: 'Gas' },
    { id: 'water', gu: 'પાણી', en: 'Water' },
    { id: 'mobile', gu: 'મોબાઇલ', en: 'Mobile' },
    { id: 'broadband', gu: 'ઈન્ટરનેટ', en: 'Broadband' },
    { id: 'dth', gu: 'DTH / ટીવી', en: 'DTH' },
    { id: 'maintenance', gu: 'મેઇન્ટેનન્સ', en: 'Maintenance' },
    { id: 'rent', gu: 'ભાડું', en: 'Rent' },
    { id: 'tax', gu: 'વેરો / ટેક્સ', en: 'Tax' },
    { id: 'other', gu: 'અન્ય', en: 'Other' },
  ];

  const insuranceTypes: { id: InsuranceType; gu: string; en: string }[] = [
    { id: 'lic', gu: 'LIC', en: 'LIC' },
    { id: 'health', gu: 'હેલ્થ / મેડિક્લેમ', en: 'Health' },
    { id: 'life', gu: 'લાઇફ', en: 'Life' },
    { id: 'term', gu: 'ટર્મ પ્લાન', en: 'Term' },
    { id: 'vehicle', gu: 'વાહન વીમો', en: 'Vehicle' },
    { id: 'other', gu: 'અન્ય', en: 'Other' },
  ];

  const getBillTypeLabel = (type: BillType) => {
    const f = billTypes.find((b) => b.id === type);
    return f ? (language === 'gu' ? f.gu : f.en) : type;
  };

  const getInsTypeLabel = (type: InsuranceType) => {
    const f = insuranceTypes.find((i) => i.id === type);
    return f ? (language === 'gu' ? f.gu : f.en) : type;
  };

  const getFrequencyLabel = (freq: string) => {
    const guMap: Record<string, string> = {
      monthly: 'માસિક',
      bi_monthly: 'બે મહિને',
      quarterly: 'ત્રિમાસિક',
      half_yearly: 'અર્ધવાર્ષિક',
      yearly: 'વાર્ષિક',
      one_time: 'એક વખત',
    };
    const enMap: Record<string, string> = {
      monthly: 'Monthly',
      bi_monthly: 'Bi-Monthly',
      quarterly: 'Quarterly',
      half_yearly: 'Half-Yearly',
      yearly: 'Yearly',
      one_time: 'One-Time',
    };
    return language === 'gu' ? guMap[freq] || freq : enMap[freq] || freq;
  };

  const pendingBills = bills.filter((b) => !b.isPaid);
  const paidBills = bills.filter((b) => b.isPaid);
  const totalPendingBillAmt = pendingBills.reduce((sum, b) => sum + b.amount, 0);
  const totalAnnualPremium = insurance.reduce((sum, ins) => sum + ins.premiumAmount, 0);

  const handleBillSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!billName.trim()) return;
    onAddBill({
      billName: billName.trim(),
      billType,
      dueDate: billDueDate || new Date().toISOString().slice(0, 10),
      amount: parseFloat(billAmount) || 0,
      frequency: billFrequency,
      accountNumber: billAccountNo.trim(),
      familyMember: 'Self',
      isPaid: false,
    });
    setBillName('');
    setBillAmount('');
    setBillAccountNo('');
    setIsAddBillOpen(false);
  };

  const handleDocUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 450 * 1024) {
      setDocError(language === 'gu' ? 'ફાઇલ 450 KB થી નાની હોવી જોઈએ.' : 'File must be under 450 KB.');
      return;
    }
    setDocError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setInsDocUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleInsuranceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!insPolicyName.trim()) return;
    onAddInsurance({
      insuranceType: insType,
      policyName: insPolicyName.trim(),
      company: insCompany.trim(),
      policyNumber: insPolicyNo.trim(),
      premiumAmount: parseFloat(insPremiumAmt) || 0,
      frequency: insFrequency,
      premiumDate: insPremiumDate || new Date().toISOString().slice(0, 10),
      renewalDate: insRenewalDate || new Date().toISOString().slice(0, 10),
      expiryDate: insExpiryDate || insRenewalDate,
      familyMember: 'Self',
      documentUrl: insDocUrl || undefined,
      contactNumber: insContact.trim(),
      notes: insNotes.trim(),
    });
    setInsPolicyName('');
    setInsCompany('');
    setInsPolicyNo('');
    setInsPremiumAmt('');
    setInsDocUrl('');
    setInsNotes('');
    setIsAddInsuranceOpen(false);
  };

  return (
    <div className="space-y-4 pb-12 animate-in fade-in">
      {/* Switcher Tabs */}
      <div className="flex p-1.5 bg-stone-200/80 rounded-2xl gap-1.5">
        <button
          onClick={() => setActiveTab('bills')}
          className={`flex-1 min-h-[42px] flex items-center justify-center space-x-2 py-2 text-xs font-bold rounded-xl transition ${
            activeTab === 'bills'
              ? 'apk-btn-3d bg-gradient-to-b from-sky-500 to-blue-600 text-white'
              : 'text-stone-600 hover:bg-white/60'
          }`}
        >
          <Receipt className={`w-4 h-4 ${activeTab === 'bills' ? 'text-white' : 'text-blue-600'}`} />
          <span>{t.bills} ({pendingBills.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('insurance')}
          className={`flex-1 min-h-[42px] flex items-center justify-center space-x-2 py-2 text-xs font-bold rounded-xl transition ${
            activeTab === 'insurance'
              ? 'apk-btn-3d bg-gradient-to-b from-violet-500 to-purple-600 text-white'
              : 'text-stone-600 hover:bg-white/60'
          }`}
        >
          <Shield className={`w-4 h-4 ${activeTab === 'insurance' ? 'text-white' : 'text-purple-600'}`} />
          <span>{t.insurance} ({insurance.length})</span>
        </button>
      </div>

      {/* Top Banner */}
      {activeTab === 'bills' ? (
        <div className="bg-gradient-to-br from-slate-900 via-sky-950 to-stone-900 rounded-3xl p-5 text-white shadow-xl flex justify-between items-center gap-2">
          <div>
            <span className="text-xs font-medium text-sky-200/80">
              {language === 'gu' ? 'બાકી યુટિલિટી બિલ' : 'Pending Bills Total'}
            </span>
            <h2 className="text-3xl font-extrabold mt-0.5 tabular-nums tracking-tight drop-shadow-sm">
              ₹{totalPendingBillAmt.toLocaleString('en-IN')}
            </h2>
            <p className="text-xs text-stone-300 mt-1">
              {pendingBills.length} {language === 'gu' ? 'ચુકવવાના બાકી' : 'due'} · {paidBills.length} {language === 'gu' ? 'ચુકવાઈ ગયેલ' : 'paid'}
            </p>
          </div>
          <button
            onClick={() => setIsAddBillOpen(true)}
            className="apk-btn-3d flex items-center space-x-1.5 px-3.5 py-2.5 min-h-[44px] bg-gradient-to-b from-sky-500 to-blue-600 text-white rounded-2xl font-bold text-xs whitespace-nowrap"
          >
            <Plus className="w-4 h-4 stroke-[2.75]" />
            <span>{language === 'gu' ? 'બિલ ઉમેરો' : 'Add Bill'}</span>
          </button>
        </div>
      ) : (
        <div className="bg-gradient-to-br from-slate-900 via-purple-950 to-stone-900 rounded-3xl p-5 text-white shadow-xl flex justify-between items-center gap-2">
          <div>
            <span className="text-xs font-medium text-purple-200/80">
              {language === 'gu' ? 'કુલ વીમા પ્રીમિયમ' : 'Total Insurance Premium'}
            </span>
            <h2 className="text-3xl font-extrabold mt-0.5 tabular-nums tracking-tight drop-shadow-sm">
              ₹{totalAnnualPremium.toLocaleString('en-IN')}
            </h2>
            <p className="text-xs text-stone-300 mt-1">
              {insurance.length} {language === 'gu' ? 'સક્રિય પોલિસી' : 'active policies'}
            </p>
          </div>
          <button
            onClick={() => setIsAddInsuranceOpen(true)}
            className="apk-btn-3d flex items-center space-x-1.5 px-3.5 py-2.5 min-h-[44px] bg-gradient-to-b from-violet-500 to-purple-600 text-white rounded-2xl font-bold text-xs whitespace-nowrap"
          >
            <Plus className="w-4 h-4 stroke-[2.75]" />
            <span>{language === 'gu' ? 'પોલિસી ઉમેરો' : 'Add Policy'}</span>
          </button>
        </div>
      )}

      {/* Content for Bills */}
      {activeTab === 'bills' ? (
        <div className="space-y-4">
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider px-1">
              {language === 'gu' ? 'આગામી બાકી બિલ' : 'Upcoming Due Bills'} ({pendingBills.length})
            </h3>
            {pendingBills.length === 0 ? (
              <div className="bg-white rounded-2xl p-6 text-center text-gray-400 text-xs border border-dashed border-gray-200">
                {language === 'gu' ? 'બધા બિલ ચૂકવાઈ ગયા છે!' : 'All bills are up to date!'}
              </div>
            ) : (
              pendingBills.map((bill) => (
                <div
                  key={bill.id}
                  className="bg-white rounded-2xl p-3.5 border border-gray-100 shadow-sm flex items-center justify-between gap-2 hover:border-blue-200 transition"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <button
                      onClick={() => onToggleBillPaid(bill)}
                      className="w-6 h-6 rounded-full border-2 border-gray-300 hover:border-blue-500 flex items-center justify-center shrink-0 transition"
                      title="Mark as Paid"
                    />
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-stone-900 truncate">{bill.billName}</h4>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-stone-500 mt-0.5">
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <CalendarDays className="w-3 h-3" />
                          {bill.dueDate}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-blue-700">
                          {getBillTypeLabel(bill.billType)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{getFrequencyLabel(bill.frequency)}</span>
                      </div>
                      {bill.accountNumber && (
                        <p className="text-[11px] text-stone-400 mt-0.5">{bill.accountNumber}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-1.5 shrink-0">
                    <span className="text-base font-extrabold text-blue-700 tabular-nums">
                      ₹{bill.amount.toLocaleString('en-IN')}
                    </span>
                    <button
                      onClick={() => onDeleteBill(bill.id)}
                      className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {paidBills.length > 0 && (
            <div className="space-y-2 pt-2">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">
                {language === 'gu' ? 'ચુકવાઈ ગયેલ બિલ' : 'Paid Bills'} ({paidBills.length})
              </h3>
              {paidBills.map((bill) => (
                <div
                  key={bill.id}
                  className="bg-gray-50/70 rounded-2xl p-3 border border-gray-100 flex items-center justify-between opacity-80"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <button
                      onClick={() => onToggleBillPaid(bill)}
                      className="text-blue-600 transition shrink-0"
                    >
                      <CheckCircle2 className="w-5 h-5 fill-blue-100" />
                    </button>
                    <div className="min-w-0">
                      <h4 className="text-sm font-medium text-gray-500 line-through truncate">
                        {bill.billName}
                      </h4>
                      <p className="text-xs text-gray-400 tabular-nums">
                        {bill.dueDate} • {getBillTypeLabel(bill.billType)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 shrink-0">
                    <span className="text-xs text-gray-400 line-through tabular-nums">
                      ₹{bill.amount}
                    </span>
                    <button
                      onClick={() => onDeleteBill(bill.id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-gray-300 hover:text-red-500 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Content for Insurance */
        <div className="space-y-3">
          {insurance.map((ins) => (
            <div
              key={ins.id}
              className="bg-white rounded-3xl p-4 border border-gray-100 hover:border-purple-200 shadow-sm transition space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-purple-700">
                    {getInsTypeLabel(ins.insuranceType)}
                    {ins.company ? ` · ${ins.company}` : ''}
                  </p>
                  <h4 className="text-base font-bold text-stone-900 mt-0.5">
                    {ins.policyName}
                  </h4>
                  {ins.policyNumber && (
                    <p className="text-xs text-stone-500 font-mono">No: {ins.policyNumber}</p>
                  )}
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[11px] font-semibold text-stone-500 block">
                    {getFrequencyLabel(ins.frequency)}
                  </span>
                  <p className="text-base font-extrabold text-purple-700 tabular-nums">
                    ₹{ins.premiumAmount.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs bg-stone-50 p-3 rounded-2xl tabular-nums">
                <div>
                  <span className="text-[11px] text-stone-500 block font-medium">
                    {language === 'gu' ? 'રિન્યુઅલ તારીખ' : 'Renewal Due'}
                  </span>
                  <span className="font-bold text-rose-600 inline-flex items-center gap-1 mt-0.5">
                    <CalendarDays className="w-3.5 h-3.5" />
                    {ins.renewalDate}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-stone-500 block font-medium">
                    {language === 'gu' ? 'હેલ્પલાઇન / મેચ્યોરિટી' : 'Helpline / Expiry'}
                  </span>
                  <span className="font-bold text-stone-800 inline-flex items-center gap-1 mt-0.5">
                    {ins.contactNumber ? (
                      <>
                        <Phone className="w-3.5 h-3.5 text-stone-500" />
                        {ins.contactNumber}
                      </>
                    ) : (
                      ins.expiryDate || '-'
                    )}
                  </span>
                </div>
              </div>

              {ins.notes && (
                <p className="text-xs text-stone-600 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                  <span>{ins.notes}</span>
                </p>
              )}

              <div className="flex items-center justify-between pt-1">
                {ins.documentUrl ? (
                  <a
                    href={ins.documentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center space-x-1 text-xs font-bold text-purple-700 hover:underline"
                  >
                    <Paperclip className="w-3.5 h-3.5" />
                    <span>{language === 'gu' ? 'પોલિસી ડોક્યુમેન્ટ જુઓ' : 'View Document'}</span>
                  </a>
                ) : (
                  <span />
                )}
                <button
                  onClick={() => onDeleteInsurance(ins.id)}
                  className="text-xs text-red-500 hover:text-red-700 flex items-center space-x-1 p-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t.delete}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Bill Modal */}
      {isAddBillOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl p-5 space-y-3 max-h-[88dvh] overflow-y-auto safe-bottom">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-gray-900 text-base">
                {language === 'gu' ? 'નવું બિલ ઉમેરો' : 'Add Bill'}
              </h3>
              <button onClick={() => setIsAddBillOpen(false)} className="p-1.5">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleBillSubmit} className="space-y-3">
              <input
                type="text"
                required
                placeholder={language === 'gu' ? 'બિલનું નામ (દા.ત. Torrent Power)' : 'Biller name'}
                value={billName}
                onChange={(e) => setBillName(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={billType}
                  onChange={(e) => setBillType(e.target.value as BillType)}
                  className="w-full px-2.5 py-2 border rounded-xl text-xs bg-white font-semibold"
                >
                  {billTypes.map((bt) => (
                    <option key={bt.id} value={bt.id}>
                      {language === 'gu' ? bt.gu : bt.en}
                    </option>
                  ))}
                </select>
                <select
                  value={billFrequency}
                  onChange={(e) => setBillFrequency(e.target.value as BillFrequency)}
                  className="w-full px-2.5 py-2 border rounded-xl text-xs bg-white font-semibold"
                >
                  <option value="monthly">{language === 'gu' ? 'માસિક' : 'Monthly'}</option>
                  <option value="bi_monthly">{language === 'gu' ? 'બે મહિને' : 'Bi-Monthly'}</option>
                  <option value="quarterly">{language === 'gu' ? 'ત્રિમાસિક' : 'Quarterly'}</option>
                  <option value="yearly">{language === 'gu' ? 'વાર્ષિક' : 'Yearly'}</option>
                  <option value="one_time">{language === 'gu' ? 'એક વખત' : 'One-Time'}</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  required
                  placeholder={t.amount}
                  value={billAmount}
                  onChange={(e) => setBillAmount(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl text-sm font-bold"
                />
                <input
                  type="date"
                  required
                  value={billDueDate}
                  onChange={(e) => setBillDueDate(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
              </div>
              <input
                type="text"
                placeholder={language === 'gu' ? 'ગ્રાહક નંબર / નોંધ' : 'Consumer No. / Notes'}
                value={billAccountNo}
                onChange={(e) => setBillAccountNo(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl text-xs"
              />
              <div className="flex space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddBillOpen(false)}
                  className="flex-1 min-h-[44px] py-2 border rounded-xl text-xs font-bold"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="apk-btn-3d flex-1 min-h-[44px] py-2 bg-gradient-to-b from-sky-500 to-blue-600 text-white rounded-xl text-xs font-bold"
                >
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Insurance Modal */}
      {isAddInsuranceOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl p-5 space-y-3 max-h-[88dvh] overflow-y-auto safe-bottom">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-gray-900 text-base">
                {language === 'gu' ? 'નવો વીમો ઉમેરો' : 'Add Insurance Policy'}
              </h3>
              <button onClick={() => setIsAddInsuranceOpen(false)} className="p-1.5">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleInsuranceSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={insType}
                  onChange={(e) => setInsType(e.target.value as InsuranceType)}
                  className="w-full px-2.5 py-2 border rounded-xl text-xs bg-white font-semibold"
                >
                  {insuranceTypes.map((it) => (
                    <option key={it.id} value={it.id}>
                      {language === 'gu' ? it.gu : it.en}
                    </option>
                  ))}
                </select>
                <select
                  value={insFrequency}
                  onChange={(e) => setInsFrequency(e.target.value as PaymentFrequency)}
                  className="w-full px-2.5 py-2 border rounded-xl text-xs bg-white font-semibold"
                >
                  <option value="yearly">{language === 'gu' ? 'વાર્ષિક' : 'Yearly'}</option>
                  <option value="half_yearly">{language === 'gu' ? 'અર્ધવાર્ષિક' : 'Half-Yearly'}</option>
                  <option value="quarterly">{language === 'gu' ? 'ત્રિમાસિક' : 'Quarterly'}</option>
                  <option value="monthly">{language === 'gu' ? 'માસિક' : 'Monthly'}</option>
                </select>
              </div>
              <input
                type="text"
                required
                placeholder={language === 'gu' ? 'પોલિસી નામ (દા.ત. LIC Jeevan Labh)' : 'Policy Name'}
                value={insPolicyName}
                onChange={(e) => setInsPolicyName(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder={language === 'gu' ? 'કંપની' : 'Company'}
                  value={insCompany}
                  onChange={(e) => setInsCompany(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
                <input
                  type="text"
                  placeholder={language === 'gu' ? 'પોલિસી નં.' : 'Policy No.'}
                  value={insPolicyNo}
                  onChange={(e) => setInsPolicyNo(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
              </div>
              <input
                type="number"
                required
                placeholder={language === 'gu' ? 'પ્રીમિયમ (₹)' : 'Premium (₹)'}
                value={insPremiumAmt}
                onChange={(e) => setInsPremiumAmt(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl text-sm font-bold"
              />
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-gray-500 block mb-0.5">
                    {language === 'gu' ? 'રિન્યુઅલ તારીખ' : 'Renewal Date'}
                  </label>
                  <input
                    type="date"
                    required
                    value={insRenewalDate}
                    onChange={(e) => setInsRenewalDate(e.target.value)}
                    className="w-full px-2.5 py-2 border rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-500 block mb-0.5">
                    {language === 'gu' ? 'મેચ્યોરિટી / એક્સપાયરી' : 'Expiry Date'}
                  </label>
                  <input
                    type="date"
                    value={insExpiryDate}
                    onChange={(e) => setInsExpiryDate(e.target.value)}
                    className="w-full px-2.5 py-2 border rounded-xl text-xs"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder={language === 'gu' ? 'હેલ્પલાઇન / એજન્ટ ફોન' : 'Helpline Phone'}
                  value={insContact}
                  onChange={(e) => setInsContact(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl text-xs"
                />
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={handleDocUpload}
                  className="w-full text-[11px] text-gray-500 file:mr-2 file:py-1.5 file:px-2 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-purple-50 file:text-purple-700"
                />
              </div>
              {docError && (
                <p className="text-xs text-rose-600 font-semibold">{docError}</p>
              )}
              <input
                type="text"
                placeholder={language === 'gu' ? 'નોંધ (શાખા, સમ એશ્યોર્ડ)' : 'Notes'}
                value={insNotes}
                onChange={(e) => setInsNotes(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl text-sm"
              />
              <div className="flex space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddInsuranceOpen(false)}
                  className="flex-1 min-h-[44px] py-2 border rounded-xl text-xs font-bold"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="apk-btn-3d flex-1 min-h-[44px] py-2 bg-gradient-to-b from-violet-500 to-purple-600 text-white rounded-xl text-xs font-bold"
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
