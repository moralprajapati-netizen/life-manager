/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, Component, ErrorInfo, ReactNode } from 'react';
import { Header } from './components/Header';
import { BottomNav, NavTab } from './components/BottomNav';
import { SideNav } from './components/SideNav';
import { QuickModuleBar } from './components/QuickModuleBar';
import { MoreMenuModal } from './components/MoreMenuModal';
import { DashboardView } from './components/DashboardView';
import { ExpenseView } from './components/ExpenseView';
import { LoansView } from './components/LoansView';
import { GroceryShoppingView } from './components/GroceryShoppingView';
import { ReminderView } from './components/ReminderView';
import { ChoghadiyaView } from './components/ChoghadiyaView';
import { GujaratiCalendarView } from './components/GujaratiCalendarView';
import { BillsInsuranceView } from './components/BillsInsuranceView';
import { MedicalView } from './components/MedicalView';
import { NotesTasksView } from './components/NotesTasksView';
import { ReportsView } from './components/ReportsView';
import { AndroidStudioCodeModal } from './components/AndroidStudioCodeModal';
import { FamilySyncModal } from './components/FamilySyncModal';
import { SettingsModal } from './components/SettingsModal';
import { AutoUpdateBanner, OfflineIndicator } from './components/PWAInstallButton';

import { StorageService } from './utils/storage';
import { getGujaratiDateInfo } from './utils/gujaratiCalendar';
import { getIstDateKey, INDIAN_CITIES } from './utils/choghadiya';
import { Language } from './utils/translations';
import { playTempleBellChime } from './utils/audio';
import {
  auth,
  isFirebaseConfigured,
  onAuthStateChanged,
  signInWithGoogle,
  signOutUser,
  testConnection,
  CloudSyncService,
  type User,
} from './utils/firebase';
import {
  Transaction,
  LoanRecord,
  BudgetRecord,
  GroceryItem,
  ShoppingItem,
  Reminder,
  InsuranceRecord,
  MedicalRecord,
  BillRecord,
  NoteTask,
} from './types';

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; message: string }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('App ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-stone-50 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-3xl p-6 shadow-xl border border-red-100 text-center space-y-3">
            <h2 className="text-lg font-bold text-gray-900">કંઈક ભૂલ આવી છે</h2>
            <p className="text-xs text-gray-500 break-words">{this.state.message}</p>
            <button
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="px-4 py-2.5 bg-orange-600 text-white rounded-xl text-xs font-bold shadow"
            >
              ફરી પ્રયાસ કરો
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  // Unified Data states
  const [expenses, setExpenses] = useState<Transaction[]>(() => StorageService.getTransactions());
  const [loans, setLoans] = useState<LoanRecord[]>(() => StorageService.getLoans());
  const [budgets, setBudgets] = useState<BudgetRecord[]>(() => StorageService.getBudgets());
  const [familyMembers, setFamilyMembers] = useState<string[]>(() => StorageService.getFamilyMembers());
  const [groceries, setGroceries] = useState<GroceryItem[]>(() => StorageService.getGroceries());
  const [shopping, setShopping] = useState<ShoppingItem[]>(() => StorageService.getShopping());
  const [reminders, setReminders] = useState<Reminder[]>(() => StorageService.getReminders());
  const [insurance, setInsurance] = useState<InsuranceRecord[]>(() => StorageService.getInsurance());
  const [medicalList, setMedicalList] = useState<MedicalRecord[]>(() => StorageService.getMedical());
  const [bills, setBills] = useState<BillRecord[]>(() => StorageService.getBills());
  const [notes, setNotes] = useState<NoteTask[]>(() => StorageService.getNotes());

  // Preferences & Navigation
  const [selectedCityId, setSelectedCityId] = useState<string>(() => StorageService.getCityId());
  const [language, setLanguage] = useState<Language>(() => StorageService.getLanguage());
  const [currentTab, setCurrentTab] = useState<NavTab>('dashboard');
  const [isPhoneFrame, setIsPhoneFrame] = useState<boolean>(false);
  const mainScrollRef = useRef<HTMLElement | null>(null);

  // Firebase Auth & Sync state (optional cloud sync; localStorage works offline first)
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  // Modals
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [isAndroidCodeModalOpen, setIsAndroidCodeModalOpen] = useState(false);
  const [isFamilySyncModalOpen, setIsFamilySyncModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isAddExpenseModalOpen, setIsAddExpenseModalOpen] = useState(false);
  const [addTxType, setAddTxType] = useState<'expense' | 'income'>('expense');
  const [isAddReminderModalOpen, setIsAddReminderModalOpen] = useState(false);
  const [isAddGroceryModalOpen, setIsAddGroceryModalOpen] = useState(false);

  const selectedCity = INDIAN_CITIES.find((c) => c.id === selectedCityId) || INDIAN_CITIES[0];

  // Today's Gujarati Date (IST, synced to selected city sunrise)
  const [gujaratiDate, setGujaratiDate] = useState(() => getGujaratiDateInfo(new Date(), selectedCity));

  useEffect(() => {
    setGujaratiDate(getGujaratiDateInfo(new Date(), selectedCity));
    const timer = setInterval(() => {
      setGujaratiDate(getGujaratiDateInfo(new Date(), selectedCity));
    }, 60000);
    return () => clearInterval(timer);
  }, [selectedCity]);

  // Smoothly scroll to top whenever user switches tabs
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    mainScrollRef.current?.scrollTo({ top: 0 });
  }, [currentTab]);

  useEffect(() => {
    if (!auth) return;
    testConnection();
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
    });
    return () => unsub();
  }, []);

  const syncSafe = async (fn: () => Promise<void>) => {
    if (!firebaseUser) return;
    try {
      await fn();
    } catch (err) {
      console.error('Cloud sync write error:', err);
    }
  };

  // Cloud Sync Actions
  const handleSignInGoogle = async () => {
    if (!isFirebaseConfigured) {
      setSyncMessage(
        language === 'gu'
          ? 'ક્લાઉડ સિંક માટે Firebase કન્ફિગ ફાઇલ (firebase-applet-config.json) જરૂરી છે. હાલ એપ ઓફલાઇન મોડમાં સુરક્ષિત ચાલે છે.'
          : 'Cloud sync requires firebase-applet-config.json. App is safely running in local offline mode.'
      );
      return;
    }
    try {
      setIsSyncing(true);
      const user = await signInWithGoogle();
      setFirebaseUser(user);
      await CloudSyncService.saveUserProfile(user, language, familyMembers);
      setSyncMessage(language === 'gu' ? 'Google એકાઉન્ટ સફળતાપૂર્વક જોડાયું!' : 'Signed in with Google!');
    } catch (err) {
      setSyncMessage(err instanceof Error ? err.message : 'Sign-in cancelled');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSignOutGoogle = async () => {
    await signOutUser();
    setFirebaseUser(null);
    setSyncMessage(language === 'gu' ? 'સાઇન-આઉટ થયું (લોકલ મોડ)' : 'Signed out (Local mode)');
  };

  const handlePullFromCloud = async () => {
    if (!firebaseUser) return;
    try {
      setIsSyncing(true);
      const data = await CloudSyncService.pullAllFromCloud(firebaseUser.uid);
      if (data.profileExists) {
        // An existing cloud profile is authoritative, including empty collections.
        // This prevents deleted demo records from being restored from stale local storage.
        setExpenses(data.transactions);
        StorageService.saveTransactions(data.transactions);
        setLoans(data.loans);
        StorageService.saveLoans(data.loans);
        setInsurance(data.insurances);
        StorageService.saveInsurance(data.insurances);
        setBills(data.bills);
        StorageService.saveBills(data.bills);
        setReminders(data.reminders);
        StorageService.saveReminders(data.reminders);
        setBudgets(data.budgets);
        StorageService.saveBudgets(data.budgets);
        if (data.familyMembers !== undefined) {
          setFamilyMembers(data.familyMembers);
          StorageService.saveFamilyMembers(data.familyMembers);
        }
      }
      setSyncMessage(language === 'gu' ? 'ક્લાઉડમાંથી ડેટા અપડેટ થયો!' : 'Synced from cloud!');
    } catch (err) {
      setSyncMessage(err instanceof Error ? err.message : 'Cloud pull failed');
    } finally {
      setIsSyncing(false);
    }
  };

  const handlePushAllToCloud = async () => {
    if (!firebaseUser) return;
    try {
      setIsSyncing(true);
      await CloudSyncService.saveUserProfile(firebaseUser, language, familyMembers);
      await Promise.all([
        ...expenses.map((tx) => CloudSyncService.saveTransaction(firebaseUser.uid, tx)),
        ...loans.map((loan) => CloudSyncService.saveLoan(firebaseUser.uid, loan)),
        ...insurance.map((ins) => CloudSyncService.saveInsurance(firebaseUser.uid, ins)),
        ...bills.map((b) => CloudSyncService.saveBill(firebaseUser.uid, b)),
        ...reminders.map((r) => CloudSyncService.saveReminder(firebaseUser.uid, r)),
        ...budgets.map((bud) => CloudSyncService.saveBudget(firebaseUser.uid, bud)),
      ]);
      setSyncMessage(language === 'gu' ? 'બધો ડેટા ક્લાઉડમાં સુરક્ષિત થયો!' : 'All data backed up to cloud!');
    } catch (err) {
      setSyncMessage(err instanceof Error ? err.message : 'Cloud backup failed');
    } finally {
      setIsSyncing(false);
    }
  };

  // Handlers for City, Language & Family
  const handleSelectCity = (id: string) => {
    setSelectedCityId(id);
    StorageService.saveCityId(id);
  };

  const handleToggleLanguage = () => {
    const nextLang = language === 'gu' ? 'en' : 'gu';
    setLanguage(nextLang);
    StorageService.saveLanguage(nextLang);
    if (firebaseUser) {
      syncSafe(() => CloudSyncService.saveUserProfile(firebaseUser, nextLang, familyMembers));
    }
  };

  const handleUpdateFamilyMembers = (members: string[]) => {
    setFamilyMembers(members);
    StorageService.saveFamilyMembers(members);
    if (firebaseUser) {
      syncSafe(() => CloudSyncService.saveUserProfile(firebaseUser, language, members));
    }
  };

  const handleResetData = () => {
    StorageService.resetAllData();
    setExpenses(StorageService.getTransactions());
    setLoans(StorageService.getLoans());
    setBudgets(StorageService.getBudgets());
    setFamilyMembers(StorageService.getFamilyMembers());
    setGroceries(StorageService.getGroceries());
    setShopping(StorageService.getShopping());
    setReminders(StorageService.getReminders());
    setInsurance(StorageService.getInsurance());
    setMedicalList(StorageService.getMedical());
    setBills(StorageService.getBills());
    setNotes(StorageService.getNotes());
    playTempleBellChime();
  };


  const handleRemoveSampleData = async () => {
    StorageService.removeSampleData();
    const remainingFamily = StorageService.getFamilyMembers();
    setExpenses(StorageService.getTransactions());
    setLoans(StorageService.getLoans());
    setBudgets(StorageService.getBudgets());
    setFamilyMembers(remainingFamily);
    setGroceries(StorageService.getGroceries());
    setShopping(StorageService.getShopping());
    setReminders(StorageService.getReminders());
    setInsurance(StorageService.getInsurance());
    setMedicalList(StorageService.getMedical());
    setBills(StorageService.getBills());
    setNotes(StorageService.getNotes());
    if (firebaseUser) {
      try {
        setIsSyncing(true);
        await CloudSyncService.deleteSampleData(firebaseUser.uid, remainingFamily);
        setSyncMessage(language === 'gu' ? 'ડેમો ડેટા લોકલ અને ક્લાઉડ બંનેમાંથી દૂર થયો.' : 'Demo data removed from this device and cloud.');
      } catch (err) {
        setSyncMessage(err instanceof Error ? err.message : 'Cloud demo-data removal failed');
      } finally {
        setIsSyncing(false);
      }
    }
  };

  // Transaction Handlers (Income & Expense)
  const handleAddExpense = (expData: Omit<Transaction, 'id' | 'createdAt'>) => {
    const newExp: Transaction = {
      ...expData,
      id: 'tx_' + Date.now(),
      createdAt: Date.now(),
    };
    const updated = [newExp, ...expenses];
    setExpenses(updated);
    StorageService.saveTransactions(updated);
    if (firebaseUser) syncSafe(() => CloudSyncService.saveTransaction(firebaseUser.uid, newExp));
  };

  const handleUpdateExpense = (updatedExp: Transaction) => {
    const updated = expenses.map((e) => (e.id === updatedExp.id ? updatedExp : e));
    setExpenses(updated);
    StorageService.saveTransactions(updated);
    if (firebaseUser) syncSafe(() => CloudSyncService.saveTransaction(firebaseUser.uid, updatedExp));
  };

  const handleDeleteExpense = (id: string) => {
    const updated = expenses.filter((e) => e.id !== id);
    setExpenses(updated);
    StorageService.saveTransactions(updated);
    if (firebaseUser) syncSafe(() => CloudSyncService.deleteTransaction(firebaseUser.uid, id));
  };

  // Loan Handlers
  const handleAddLoan = (loanData: Omit<LoanRecord, 'id' | 'createdAt'>) => {
    const newLoan: LoanRecord = {
      ...loanData,
      id: 'loan_' + Date.now(),
      createdAt: Date.now(),
    };
    const updated = [newLoan, ...loans];
    setLoans(updated);
    StorageService.saveLoans(updated);
    if (firebaseUser) syncSafe(() => CloudSyncService.saveLoan(firebaseUser.uid, newLoan));
  };

  const handleUpdateLoan = (updatedLoan: LoanRecord) => {
    const updated = loans.map((l) => (l.id === updatedLoan.id ? updatedLoan : l));
    setLoans(updated);
    StorageService.saveLoans(updated);
    if (firebaseUser) syncSafe(() => CloudSyncService.saveLoan(firebaseUser.uid, updatedLoan));
  };

  const handleDeleteLoan = (id: string) => {
    const updated = loans.filter((l) => l.id !== id);
    setLoans(updated);
    StorageService.saveLoans(updated);
    if (firebaseUser) syncSafe(() => CloudSyncService.deleteLoan(firebaseUser.uid, id));
  };

  const handlePayEmi = (loan: LoanRecord) => {
    const nextPaid = Math.min(loan.totalInstallments, loan.paidInstallments + 1);
    const nextOutstanding = Math.max(0, loan.outstandingAmount - loan.emiAmount);
    const updatedLoan: LoanRecord = {
      ...loan,
      paidInstallments: nextPaid,
      outstandingAmount: nextOutstanding,
    };
    handleUpdateLoan(updatedLoan);

    // Log EMI expense transaction automatically
    handleAddExpense({
      type: 'expense',
      title: `${loan.lender} EMI (#${nextPaid}/${loan.totalInstallments})`,
      category: 'EMI',
      amount: loan.emiAmount,
      date: getIstDateKey(new Date()),
      time: new Date().toTimeString().slice(0, 5),
      paymentMethod: 'bank',
      account: loan.accountRef || loan.lender,
      familyMember: loan.familyMember || familyMembers[0] || 'Self',
      note: language === 'gu' ? 'લોન EMI ચુકવણી' : 'Loan EMI payment',
    });
    playTempleBellChime();
  };

  // Budget Handlers
  const handleSaveBudget = (budData: Omit<BudgetRecord, 'id' | 'createdAt'> & { id?: string }) => {
    const existing = budgets.find((b) => b.id === budData.id || b.category === budData.category);
    const saved: BudgetRecord = existing
      ? { ...existing, monthlyLimit: budData.monthlyLimit }
      : {
          id: 'bud_' + Date.now(),
          category: budData.category,
          monthlyLimit: budData.monthlyLimit,
          createdAt: Date.now(),
        };
    const updated = existing
      ? budgets.map((b) => (b.id === saved.id ? saved : b))
      : [saved, ...budgets];
    setBudgets(updated);
    StorageService.saveBudgets(updated);
    if (firebaseUser) syncSafe(() => CloudSyncService.saveBudget(firebaseUser.uid, saved));
  };

  const handleDeleteBudget = (id: string) => {
    const updated = budgets.filter((b) => b.id !== id);
    setBudgets(updated);
    StorageService.saveBudgets(updated);
    if (firebaseUser) syncSafe(() => CloudSyncService.deleteBudget(firebaseUser.uid, id));
  };

  // Grocery Handlers
  const handleAddGrocery = (itemData: Omit<GroceryItem, 'id' | 'createdAt'>) => {
    const newItem: GroceryItem = {
      ...itemData,
      id: 'groc_' + Date.now(),
      createdAt: Date.now(),
    };
    const updated = [newItem, ...groceries];
    setGroceries(updated);
    StorageService.saveGroceries(updated);
  };

  const handleToggleGroceryBought = (item: GroceryItem) => {
    const updated = groceries.map((g) => (g.id === item.id ? { ...g, isBought: !g.isBought } : g));
    setGroceries(updated);
    StorageService.saveGroceries(updated);
  };

  const handleDeleteGrocery = (id: string) => {
    const updated = groceries.filter((g) => g.id !== id);
    setGroceries(updated);
    StorageService.saveGroceries(updated);
  };

  // Shopping Handlers
  const handleAddShopping = (itemData: Omit<ShoppingItem, 'id' | 'createdAt'>) => {
    const newItem: ShoppingItem = {
      ...itemData,
      id: 'shop_' + Date.now(),
      createdAt: Date.now(),
    };
    const updated = [newItem, ...shopping];
    setShopping(updated);
    StorageService.saveShopping(updated);
  };

  const handleToggleShoppingBought = (item: ShoppingItem) => {
    const updated = shopping.map((s) => (s.id === item.id ? { ...s, isBought: !s.isBought } : s));
    setShopping(updated);
    StorageService.saveShopping(updated);
  };

  const handleDeleteShopping = (id: string) => {
    const updated = shopping.filter((s) => s.id !== id);
    setShopping(updated);
    StorageService.saveShopping(updated);
  };

  // Reminder Handlers
  const handleAddReminder = (remData: Omit<Reminder, 'id' | 'createdAt'>) => {
    const newRem: Reminder = {
      ...remData,
      id: 'rem_' + Date.now(),
      createdAt: Date.now(),
    };
    const updated = [newRem, ...reminders];
    setReminders(updated);
    StorageService.saveReminders(updated);
    if (firebaseUser) syncSafe(() => CloudSyncService.saveReminder(firebaseUser.uid, newRem));
  };

  const handleToggleReminder = (rem: Reminder) => {
    const nextRem = { ...rem, isCompleted: !rem.isCompleted };
    const updated = reminders.map((r) => (r.id === rem.id ? nextRem : r));
    setReminders(updated);
    StorageService.saveReminders(updated);
    if (firebaseUser) syncSafe(() => CloudSyncService.saveReminder(firebaseUser.uid, nextRem));
  };

  const handleDeleteReminder = (id: string) => {
    const updated = reminders.filter((r) => r.id !== id);
    setReminders(updated);
    StorageService.saveReminders(updated);
    if (firebaseUser) syncSafe(() => CloudSyncService.deleteReminder(firebaseUser.uid, id));
  };

  // Bill Handlers
  const handleAddBill = (billData: Omit<BillRecord, 'id' | 'createdAt'>) => {
    const newBill: BillRecord = {
      ...billData,
      id: 'bill_' + Date.now(),
      createdAt: Date.now(),
    };
    const updated = [newBill, ...bills];
    setBills(updated);
    StorageService.saveBills(updated);
    if (firebaseUser) syncSafe(() => CloudSyncService.saveBill(firebaseUser.uid, newBill));
  };

  const handleToggleBillPaid = (bill: BillRecord) => {
    const nextPaid = !bill.isPaid;
    const nextBill: BillRecord = {
      ...bill,
      isPaid: nextPaid,
      paidDate: nextPaid ? getIstDateKey(new Date()) : '',
    };
    const updated = bills.map((b) => (b.id === bill.id ? nextBill : b));
    setBills(updated);
    StorageService.saveBills(updated);
    if (firebaseUser) syncSafe(() => CloudSyncService.saveBill(firebaseUser.uid, nextBill));
  };

  const handleDeleteBill = (id: string) => {
    const updated = bills.filter((b) => b.id !== id);
    setBills(updated);
    StorageService.saveBills(updated);
    if (firebaseUser) syncSafe(() => CloudSyncService.deleteBill(firebaseUser.uid, id));
  };

  // Insurance Handlers
  const handleAddInsurance = (insData: Omit<InsuranceRecord, 'id' | 'createdAt'>) => {
    const newIns: InsuranceRecord = {
      ...insData,
      id: 'ins_' + Date.now(),
      createdAt: Date.now(),
    };
    const updated = [newIns, ...insurance];
    setInsurance(updated);
    StorageService.saveInsurance(updated);
    if (firebaseUser) syncSafe(() => CloudSyncService.saveInsurance(firebaseUser.uid, newIns));
  };

  const handleDeleteInsurance = (id: string) => {
    const updated = insurance.filter((i) => i.id !== id);
    setInsurance(updated);
    StorageService.saveInsurance(updated);
    if (firebaseUser) syncSafe(() => CloudSyncService.deleteInsurance(firebaseUser.uid, id));
  };

  // Medical Handlers
  const handleAddMedical = (medData: Omit<MedicalRecord, 'id' | 'createdAt'>) => {
    const newMed: MedicalRecord = {
      ...medData,
      id: 'med_' + Date.now(),
      createdAt: Date.now(),
    };
    const updated = [newMed, ...medicalList];
    setMedicalList(updated);
    StorageService.saveMedical(updated);
  };

  const handleToggleMedicalActive = (med: MedicalRecord) => {
    const updated = medicalList.map((m) => (m.id === med.id ? { ...m, isActive: !m.isActive } : m));
    setMedicalList(updated);
    StorageService.saveMedical(updated);
  };

  const handleDeleteMedical = (id: string) => {
    const updated = medicalList.filter((m) => m.id !== id);
    setMedicalList(updated);
    StorageService.saveMedical(updated);
  };

  // Notes Handlers
  const handleAddNote = (noteData: Omit<NoteTask, 'id' | 'createdAt'>) => {
    const newNote: NoteTask = {
      ...noteData,
      id: 'note_' + Date.now(),
      createdAt: Date.now(),
    };
    const updated = [newNote, ...notes];
    setNotes(updated);
    StorageService.saveNotes(updated);
  };

  const handleToggleNote = (note: NoteTask) => {
    const updated = notes.map((n) => (n.id === note.id ? { ...n, isDone: !n.isDone } : n));
    setNotes(updated);
    StorageService.saveNotes(updated);
  };

  const handleDeleteNote = (id: string) => {
    const updated = notes.filter((n) => n.id !== id);
    setNotes(updated);
    StorageService.saveNotes(updated);
  };

  const pendingRemindersCount = reminders.filter((r) => !r.isCompleted).length;
  const pendingGroceriesCount = groceries.filter((g) => !g.isBought).length;

  return (
    <ErrorBoundary>
      <div className="min-h-[100dvh] w-full overflow-x-clip bg-stone-100 flex flex-col items-center justify-start text-stone-900">
        {/* Main Container - Full Responsive App Shell or Constrained Mobile Preview */}
        <div
          className={`w-full flex flex-col transition-all duration-300 ${
            isPhoneFrame
              ? 'max-w-[430px] h-[100dvh] sm:h-[820px] sm:max-h-[calc(100dvh-2rem)] sm:my-4 sm:rounded-[40px] sm:shadow-2xl sm:border-[8px] sm:border-stone-800 sm:ring-1 sm:ring-stone-700/50 overflow-hidden bg-stone-50'
              : 'max-w-6xl h-[100dvh] md:h-auto md:min-h-[100dvh] overflow-hidden bg-stone-50 md:border-x md:border-stone-200/80 md:shadow-sm'
          }`}
        >
          {/* Single Sticky Top Stack: Header + Quick Module Bar (prevents overlap on any screen size) */}
          <div className="sticky top-0 z-40 w-full shrink-0">
            <Header
              gujaratiDate={gujaratiDate}
              language={language}
              onToggleLanguage={handleToggleLanguage}
              isPhoneFrame={isPhoneFrame}
              onTogglePhoneFrame={() => setIsPhoneFrame(!isPhoneFrame)}
              selectedCityId={selectedCityId}
              onSelectCityId={handleSelectCity}
              onOpenAndroidCode={() => setIsAndroidCodeModalOpen(true)}
              onOpenFamilySync={() => setIsFamilySyncModalOpen(true)}
              isCloudConnected={Boolean(firebaseUser)}
              onPlayChime={playTempleBellChime}
            />

            <QuickModuleBar
              currentTab={currentTab}
              onSelectTab={setCurrentTab}
              language={language}
              isPhoneFrame={isPhoneFrame}
            />
          </div>

          {/* Workspace Body: Desktop Left Sidebar + Scrollable Content */}
          <div className={`flex-1 flex min-h-0 w-full overflow-hidden ${isPhoneFrame ? 'flex-col' : 'flex-col md:flex-row'}`}>
            {!isPhoneFrame && (
              <SideNav
                currentTab={currentTab}
                onSelectTab={setCurrentTab}
                language={language}
                pendingRemindersCount={pendingRemindersCount}
                pendingGroceriesCount={pendingGroceriesCount}
                isCloudConnected={Boolean(firebaseUser)}
                onOpenFamilySync={() => setIsFamilySyncModalOpen(true)}
                onOpenAndroidCode={() => setIsAndroidCodeModalOpen(true)}
              />
            )}

            <main
              ref={mainScrollRef}
              className={`flex-1 min-h-0 min-w-0 w-full px-3 sm:px-6 pt-3 sm:pt-4 ${
                isPhoneFrame ? 'overflow-y-auto overscroll-contain pb-8' : 'overflow-y-auto overscroll-contain pb-24 md:pb-8'
              }`}
            >
              {currentTab === 'dashboard' && (
                <DashboardView
                  expenses={expenses}
                  loans={loans}
                  groceries={groceries}
                  shopping={shopping}
                  reminders={reminders}
                  gujaratiDate={gujaratiDate}
                  language={language}
                  selectedCityId={selectedCityId}
                  onNavigate={setCurrentTab}
                  onToggleReminder={handleToggleReminder}
                  onToggleGrocery={handleToggleGroceryBought}
                  onOpenAddTransaction={(type) => {
                    setAddTxType(type);
                    setCurrentTab('expenses');
                    setIsAddExpenseModalOpen(true);
                  }}
                  onOpenAddReminder={() => {
                    setCurrentTab('reminders');
                    setIsAddReminderModalOpen(true);
                  }}
                  onOpenAddGrocery={() => {
                    setCurrentTab('grocery');
                    setIsAddGroceryModalOpen(true);
                  }}
                />
              )}

              {currentTab === 'expenses' && (
                <ExpenseView
                  expenses={expenses}
                  language={language}
                  initialTxType={addTxType}
                  onAddExpense={handleAddExpense}
                  onUpdateExpense={handleUpdateExpense}
                  onDeleteExpense={handleDeleteExpense}
                  isAddModalOpen={isAddExpenseModalOpen}
                  setIsAddModalOpen={setIsAddExpenseModalOpen}
                />
              )}

              {currentTab === 'loans' && (
                <LoansView
                  loans={loans}
                  language={language}
                  onAddLoan={handleAddLoan}
                  onUpdateLoan={handleUpdateLoan}
                  onDeleteLoan={handleDeleteLoan}
                  onPayEmi={handlePayEmi}
                />
              )}

              {currentTab === 'grocery' && (
                <GroceryShoppingView
                  groceries={groceries}
                  shopping={shopping}
                  language={language}
                  onAddGrocery={handleAddGrocery}
                  onToggleGroceryBought={handleToggleGroceryBought}
                  onDeleteGrocery={handleDeleteGrocery}
                  onAddShopping={handleAddShopping}
                  onToggleShoppingBought={handleToggleShoppingBought}
                  onDeleteShopping={handleDeleteShopping}
                  isAddModalOpen={isAddGroceryModalOpen}
                  setIsAddModalOpen={setIsAddGroceryModalOpen}
                />
              )}

              {currentTab === 'reminders' && (
                <ReminderView
                  reminders={reminders}
                  language={language}
                  onAddReminder={handleAddReminder}
                  onToggleReminder={handleToggleReminder}
                  onDeleteReminder={handleDeleteReminder}
                  onPlayChime={playTempleBellChime}
                  isAddModalOpen={isAddReminderModalOpen}
                  setIsAddModalOpen={setIsAddReminderModalOpen}
                />
              )}

              {currentTab === 'choghadiya' && (
                <ChoghadiyaView
                  language={language}
                  selectedCityId={selectedCityId}
                  onSelectCityId={handleSelectCity}
                />
              )}

              {currentTab === 'calendar' && (
                <GujaratiCalendarView language={language} selectedCityId={selectedCityId} />
              )}

              {currentTab === 'bills' && (
                <BillsInsuranceView
                  bills={bills}
                  insurance={insurance}
                  language={language}
                  onAddBill={handleAddBill}
                  onToggleBillPaid={handleToggleBillPaid}
                  onDeleteBill={handleDeleteBill}
                  onAddInsurance={handleAddInsurance}
                  onDeleteInsurance={handleDeleteInsurance}
                />
              )}

              {currentTab === 'medical' && (
                <MedicalView
                  medicalList={medicalList}
                  language={language}
                  onAddMedical={handleAddMedical}
                  onToggleActive={handleToggleMedicalActive}
                  onDeleteMedical={handleDeleteMedical}
                />
              )}

              {currentTab === 'notes' && (
                <NotesTasksView
                  notes={notes}
                  language={language}
                  onAddNote={handleAddNote}
                  onToggleNote={handleToggleNote}
                  onDeleteNote={handleDeleteNote}
                />
              )}

              {currentTab === 'reports' && (
                <ReportsView
                  expenses={expenses}
                  loans={loans}
                  budgets={budgets}
                  reminders={reminders}
                  bills={bills}
                  insurance={insurance}
                  language={language}
                  onSaveBudget={handleSaveBudget}
                  onDeleteBudget={handleDeleteBudget}
                />
              )}
            </main>
          </div>

          {/* Mobile Bottom Navigation */}
          <BottomNav
            currentTab={currentTab}
            onSelectTab={setCurrentTab}
            language={language}
            onOpenMoreMenu={() => setIsMoreMenuOpen(true)}
            pendingRemindersCount={pendingRemindersCount}
            pendingGroceriesCount={pendingGroceriesCount}
            isPhoneFrame={isPhoneFrame}
          />
        </div>

        {/* More Services Modal */}
        <MoreMenuModal
          isOpen={isMoreMenuOpen}
          onClose={() => setIsMoreMenuOpen(false)}
          onSelectTab={setCurrentTab}
          language={language}
          isCloudConnected={Boolean(firebaseUser)}
          onOpenFamilySync={() => setIsFamilySyncModalOpen(true)}
          onResetData={handleResetData}
          onRemoveSampleData={handleRemoveSampleData}
          onOpenAndroidCode={() => setIsAndroidCodeModalOpen(true)}
          onOpenSettings={() => setIsSettingsModalOpen(true)}
        />

        <SettingsModal
          isOpen={isSettingsModalOpen}
          onClose={() => setIsSettingsModalOpen(false)}
          language={language}
          onToggleLanguage={handleToggleLanguage}
          selectedCityId={selectedCityId}
          onSelectCityId={handleSelectCity}
          user={firebaseUser}
          onOpenCloudSync={() => setIsFamilySyncModalOpen(true)}
        />

        {/* Family & Cloud Sync Modal */}
        <FamilySyncModal
          isOpen={isFamilySyncModalOpen}
          onClose={() => setIsFamilySyncModalOpen(false)}
          language={language}
          familyMembers={familyMembers}
          onUpdateFamilyMembers={handleUpdateFamilyMembers}
          firebaseUser={firebaseUser}
          isSyncing={isSyncing}
          syncMessage={syncMessage}
          onSignIn={handleSignInGoogle}
          onSignOut={handleSignOutGoogle}
          onPullFromCloud={handlePullFromCloud}
          onPushAllToCloud={handlePushAllToCloud}
        />

        {/* Android Studio Project Code Modal */}
        <AndroidStudioCodeModal
          isOpen={isAndroidCodeModalOpen}
          onClose={() => setIsAndroidCodeModalOpen(false)}
          language={language}
        />

        {/* PWA Offline & Auto-Update Indicators */}
        <AutoUpdateBanner language={language} />
        <OfflineIndicator language={language} />
      </div>
    </ErrorBoundary>
  );
}
