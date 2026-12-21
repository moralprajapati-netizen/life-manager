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
  PaymentMode,
} from '../types';

const STORAGE_KEYS = {
  LEGACY_EXPENSES: 'lifemanager_expenses_v1',
  TRANSACTIONS: 'lifemanager_transactions_v1',
  LOANS: 'lifemanager_loans_v1',
  BUDGETS: 'lifemanager_budgets_v1',
  FAMILY_MEMBERS: 'lifemanager_family_v1',
  GROCERIES: 'lifemanager_groceries_v1',
  SHOPPING: 'lifemanager_shopping_v1',
  REMINDERS: 'lifemanager_reminders_v1',
  INSURANCE: 'lifemanager_insurance_v1',
  MEDICAL: 'lifemanager_medical_v1',
  BILLS: 'lifemanager_bills_v1',
  NOTES: 'lifemanager_notes_v1',
  SETTINGS_CITY: 'lifemanager_city_v1',
  SETTINGS_LANG: 'lifemanager_lang_v1',
};

const currentMonthPrefix = new Date().toISOString().slice(0, 7);

const SEED_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx_inc_1',
    type: 'income',
    title: 'માસિક પગાર (Salary)',
    category: 'Salary',
    amount: 68000,
    date: `${currentMonthPrefix}-01`,
    time: '10:30',
    paymentMethod: 'bank',
    account: 'HDFC Bank',
    familyMember: 'પ્રેમભાઈ',
    note: 'ઓક્ટોબર/માસિક પગાર જમા',
    createdAt: Date.now() - 400000000,
  },
  {
    id: 'tx_inc_2',
    type: 'income',
    title: 'દુકાન / કન્સલ્ટિંગ આવક',
    category: 'Business',
    amount: 14500,
    date: `${currentMonthPrefix}-08`,
    time: '18:00',
    paymentMethod: 'upi',
    account: 'SBI UPI',
    familyMember: 'મીનાબેન',
    note: 'ઓનલાઈન પેમેન્ટ જમા',
    createdAt: Date.now() - 250000000,
  },
  {
    id: 'tx_exp_1',
    type: 'expense',
    title: 'ડી-માર્ટ કરિયાણું અને રાશન',
    category: 'Food',
    amount: 3450,
    date: `${currentMonthPrefix}-05`,
    time: '19:15',
    paymentMethod: 'upi',
    account: 'HDFC UPI',
    familyMember: 'મીનાબેન',
    note: 'મહિનાનું કરિયાણું & ઘી',
    createdAt: Date.now() - 200000000,
  },
  {
    id: 'tx_exp_2',
    type: 'expense',
    title: 'ટોરેન્ટ પાવર લાઇટ બિલ',
    category: 'Bills',
    amount: 1820,
    date: `${currentMonthPrefix}-06`,
    time: '11:20',
    paymentMethod: 'bank',
    account: 'SBI NetBanking',
    familyMember: 'પ્રેમભાઈ',
    note: 'ઓનલાઇન બિલ ચુકવ્યું',
    createdAt: Date.now() - 180000000,
  },
  {
    id: 'tx_exp_3',
    type: 'expense',
    title: 'ડૉ. પટેલ ક્લિનિક & દવાઓ',
    category: 'Medical',
    amount: 650,
    date: `${currentMonthPrefix}-09`,
    time: '17:45',
    paymentMethod: 'cash',
    account: 'Wallet Cash',
    familyMember: 'પ્રેમભાઈ',
    note: 'રૂટિન ચેકઅપ & ગોળીઓ',
    createdAt: Date.now() - 100000000,
  },
  {
    id: 'tx_exp_4',
    type: 'expense',
    title: 'એક્ટિવા પેટ્રોલ',
    category: 'Travel',
    amount: 400,
    date: `${currentMonthPrefix}-10`,
    time: '09:10',
    paymentMethod: 'upi',
    account: 'GPay',
    familyMember: 'પ્રેમભાઈ',
    note: 'ફુલ ટેન્ક પેટ્રોલ',
    createdAt: Date.now() - 50000000,
  },
  {
    id: 'tx_exp_5',
    type: 'expense',
    title: 'આરવની ટ્યુશન ફી (ગણિત)',
    category: 'Education',
    amount: 2500,
    date: `${currentMonthPrefix}-04`,
    time: '16:00',
    paymentMethod: 'upi',
    account: 'HDFC UPI',
    familyMember: 'આરવ',
    note: 'માસિક ટ્યુશન ફી',
    createdAt: Date.now() - 320000000,
  },
  {
    id: 'tx_exp_6',
    type: 'expense',
    title: 'શાકભાજી & ફળો (મંડી)',
    category: 'Food',
    amount: 380,
    date: `${currentMonthPrefix}-11`,
    time: '08:40',
    paymentMethod: 'cash',
    account: 'Wallet Cash',
    familyMember: 'મીનાબેન',
    note: 'સફરજન, બટાકા & શાકભાજી',
    createdAt: Date.now() - 20000000,
  },
  {
    id: 'tx_exp_7',
    type: 'expense',
    title: 'તહેવાર કપડાં & કુર્તો',
    category: 'Shopping',
    amount: 4200,
    date: `${currentMonthPrefix}-07`,
    time: '20:05',
    paymentMethod: 'card',
    account: 'HDFC Credit Card',
    familyMember: 'આરવ',
    note: 'કલા નિકેતનમાંથી ખરીદી',
    createdAt: Date.now() - 150000000,
  },
];

const SEED_LOANS: LoanRecord[] = [
  {
    id: 'loan_1',
    loanType: 'home',
    lender: 'SBI Home Loan',
    accountRef: 'HL-30948271',
    originalAmount: 2500000,
    outstandingAmount: 1840000,
    interestRate: 8.5,
    emiAmount: 21700,
    startDate: '2022-04-05',
    dueDay: 5,
    totalInstallments: 240,
    paidInstallments: 44,
    familyMember: 'પ્રેમભાઈ',
    notes: 'શાંતિનિકેતન ફ્લેટ હોમ લોન',
    createdAt: Date.now() - 50000000,
  },
  {
    id: 'loan_2',
    loanType: 'car',
    lender: 'HDFC Auto Loan',
    accountRef: 'AL-8821094',
    originalAmount: 600000,
    outstandingAmount: 285000,
    interestRate: 9.1,
    emiAmount: 12450,
    startDate: '2024-01-10',
    dueDay: 10,
    totalInstallments: 60,
    paidInstallments: 28,
    familyMember: 'પ્રેમભાઈ',
    notes: 'મારુતિ સ્વિફ્ટ કાર લોન',
    createdAt: Date.now() - 40000000,
  },
];

const SEED_BUDGETS: BudgetRecord[] = [
  { id: 'bud_food', category: 'Food', monthlyLimit: 10000, createdAt: Date.now() },
  { id: 'bud_bills', category: 'Bills', monthlyLimit: 5500, createdAt: Date.now() },
  { id: 'bud_travel', category: 'Travel', monthlyLimit: 3000, createdAt: Date.now() },
  { id: 'bud_shopping', category: 'Shopping', monthlyLimit: 6000, createdAt: Date.now() },
  { id: 'bud_medical', category: 'Medical', monthlyLimit: 3000, createdAt: Date.now() },
];

const SEED_FAMILY_MEMBERS: string[] = ['પ્રેમભાઈ', 'મીનાબેન', 'આરવ'];

const SEED_GROCERIES: GroceryItem[] = [
  { id: 'groc_1', name: 'અમૂલ ગોલ્ડ દૂધ', quantity: '૨ લિટર', estimatedPrice: 132, isBought: true, category: 'Dairy', createdAt: Date.now() - 1000000 },
  { id: 'groc_2', name: 'શરબતી ઘઉંનો લોટ', quantity: '૧૦ કિલો', estimatedPrice: 480, isBought: false, category: 'Grains', createdAt: Date.now() - 2000000 },
  { id: 'groc_3', name: 'દેશી ગાયનું ઘી', quantity: '૧ કિલો', estimatedPrice: 680, isBought: true, category: 'Dairy', createdAt: Date.now() - 3000000 },
  { id: 'groc_4', name: 'બાસમતી ચોખા', quantity: '૫ કિલો', estimatedPrice: 450, isBought: false, category: 'Grains', createdAt: Date.now() - 4000000 },
  { id: 'groc_5', name: 'તુવેર દાળ', quantity: '૨ કિલો', estimatedPrice: 340, isBought: false, category: 'Grains', createdAt: Date.now() - 5000000 },
  { id: 'groc_6', name: 'કાશ્મીરી લાલ મરચું', quantity: '૫૦૦ ગ્રામ', estimatedPrice: 220, isBought: true, category: 'Spices', createdAt: Date.now() - 6000000 },
  { id: 'groc_7', name: 'ટાટા મીઠું', quantity: '૧ કિલો', estimatedPrice: 28, isBought: true, category: 'Household', createdAt: Date.now() - 7000000 },
  { id: 'groc_8', name: 'કોથમીર-મરચાં', quantity: '૨૫૦ ગ્રામ', estimatedPrice: 40, isBought: false, category: 'Vegetables', createdAt: Date.now() - 8000000 },
];

const SEED_SHOPPING: ShoppingItem[] = [
  { id: 'shop_1', name: 'દિવાળી પૂજા માટે કુર્તા સેટ', storeName: 'કલા નિકેતન, રિલીફ રોડ', price: 2400, isBought: false, notes: 'પીળો અથવા કેસરી કલર', createdAt: Date.now() - 10000000 },
  { id: 'shop_2', name: 'સ્ટેનલેસ સ્ટીલ થાળી સેટ (૬ નંગ)', storeName: 'ડી-માર્ટ, એસ.જી. હાઇવે', price: 1299, isBought: true, notes: 'હેવી ગેજ સ્ટીલ', createdAt: Date.now() - 20000000 },
  { id: 'shop_3', name: 'વોટર પ્યુરિફાયર ફિલ્ટર કેન્ડલ', storeName: 'લોકલ હાર્ડવેર સ્ટોર', price: 650, isBought: false, notes: 'RO મેમ્બ્રેન બદલવું', createdAt: Date.now() - 30000000 },
];

const SEED_REMINDERS: Reminder[] = [
  { id: 'rem_1', title: 'અદાણી ગેસ બિલ ચુકવણી', date: `${currentMonthPrefix}-25`, time: '11:00', type: 'bill', isCompleted: false, priority: 'high', familyMember: 'પ્રેમભાઈ', notes: 'છેલ્લી તારીખ પહેલાં ચુકવવું', createdAt: Date.now() - 1000000 },
  { id: 'rem_2', title: 'બીપીની સવારની દવા', date: new Date().toISOString().slice(0, 10), time: '08:30', type: 'medicine', isCompleted: false, priority: 'high', familyMember: 'પ્રેમભાઈ', notes: 'ચા પહેલાં નવશેકા પાણી સાથે', createdAt: Date.now() - 2000000 },
  { id: 'rem_3', title: 'LIC જીવન લાભ પ્રીમિયમ રિન્યુઅલ', date: `${currentMonthPrefix}-28`, time: '10:00', type: 'insurance', isCompleted: false, priority: 'medium', familyMember: 'મીનાબેન', notes: 'ચેક તૈયાર રાખવો', createdAt: Date.now() - 3000000 },
  { id: 'rem_4', title: 'એક્ટિવા સર્વિસ અને ઓઈલ ચેન્જ', date: `${currentMonthPrefix}-22`, time: '17:00', type: 'service', isCompleted: false, priority: 'medium', familyMember: 'પ્રેમભાઈ', notes: 'હોન્ડા સર્વિસ સેન્ટર', createdAt: Date.now() - 4000000 },
  { id: 'rem_5', title: 'આરવની શાળા ફી & પાસપોર્ટ રિન્યુઅલ', date: `${currentMonthPrefix}-29`, time: '16:30', type: 'document', isCompleted: false, priority: 'low', familyMember: 'આરવ', notes: 'ઓરિજિનલ ડોક્યુમેન્ટ સાથે રાખવા', createdAt: Date.now() - 5000000 },
];

const SEED_INSURANCE: InsuranceRecord[] = [
  {
    id: 'ins_1',
    insuranceType: 'lic',
    policyName: 'LIC જીવન લાભ (Plan 936)',
    company: 'LIC of India',
    policyNumber: '849201948',
    premiumAmount: 24500,
    frequency: 'yearly',
    premiumDate: '2025-11-15',
    renewalDate: '2026-11-15',
    expiryDate: '2041-11-15',
    familyMember: 'પ્રેમભાઈ',
    contactNumber: '1800-227777',
    notes: 'નવરંગપુરા શાખા • સમ એશ્યોર્ડ ₹૧૦ લાખ',
    createdAt: Date.now(),
  },
  {
    id: 'ins_2',
    insuranceType: 'health',
    policyName: 'ફેમિલી હેલ્થ ઓપ્ટિમા મેડિક્લેમ',
    company: 'Star Health Insurance',
    policyNumber: 'SH-49204810',
    premiumAmount: 18400,
    frequency: 'yearly',
    premiumDate: '2025-12-20',
    renewalDate: '2026-12-20',
    expiryDate: '2026-12-20',
    familyMember: 'મીનાબેન',
    contactNumber: '1800-4252255',
    notes: 'અપોલો, સ્ટર્લિંગ અને SAL હોસ્પિટલમાં કેશલેસ સુવિધા',
    createdAt: Date.now(),
  },
  {
    id: 'ins_3',
    insuranceType: 'vehicle',
    policyName: 'મારુતિ સ્વિફ્ટ VXI ફુલ ઈન્સ્યોરન્સ',
    company: 'ICICI Lombard',
    policyNumber: 'IL-MOT-99382',
    premiumAmount: 7850,
    frequency: 'yearly',
    premiumDate: '2026-02-10',
    renewalDate: '2027-02-10',
    expiryDate: '2027-02-10',
    familyMember: 'પ્રેમભાઈ',
    contactNumber: '1800-2666',
    notes: 'ઝીરો-ડેપ્રિસિએશન કવર + RSA',
    createdAt: Date.now(),
  },
];

const SEED_MEDICAL: MedicalRecord[] = [
  { id: 'med_1', medicineName: 'Telmisartan 40mg', dosage: '૧ ગોળી સવારે નાસ્તા પહેલાં', timeSlots: ['Morning'], doctorName: 'ડૉ. કે. એમ. પટેલ', nextVisitDate: '2026-11-10', familyMember: 'પ્રેમભાઈ', notes: 'દર બે દિવસે બીપી નોંધવું', isActive: true, createdAt: Date.now() },
  { id: 'med_2', medicineName: 'Metformin 500mg SR', dosage: '૧ ગોળી રાત્રે જમ્યા પછી', timeSlots: ['Night'], doctorName: 'ડૉ. કે. એમ. પટેલ', nextVisitDate: '2026-11-10', familyMember: 'પ્રેમભાઈ', notes: 'આગામી વિઝિટ પહેલાં સુગર ટેસ્ટ', isActive: true, createdAt: Date.now() },
  { id: 'med_3', medicineName: 'Vitamin D3 (Calcirol 60K)', dosage: 'દર રવિવારે દૂધ સાથે ૧ કેપ્સ્યુલ', timeSlots: ['Morning'], doctorName: 'ડૉ. એસ. મહેતા', nextVisitDate: '2026-12-15', familyMember: 'મીનાબેન', notes: '૮ અઠવાડિયા સુધી', isActive: true, createdAt: Date.now() },
];

const SEED_BILLS: BillRecord[] = [
  { id: 'bill_1', billName: 'ટોરેન્ટ પાવર વીજળી બિલ', billType: 'electricity', dueDate: `${currentMonthPrefix}-25`, amount: 2150, frequency: 'bi_monthly', isPaid: false, accountNumber: 'ગ્રાહક નં: 40294821', familyMember: 'પ્રેમભાઈ', createdAt: Date.now() },
  { id: 'bill_2', billName: 'એરટેલ ફાઇબર બ્રોડબેન્ડ ઈન્ટરનેટ', billType: 'broadband', dueDate: `${currentMonthPrefix}-18`, amount: 943, frequency: 'monthly', isPaid: true, paidDate: `${currentMonthPrefix}-15`, accountNumber: 'ખાતા નં: 079-4039281', familyMember: 'આરવ', createdAt: Date.now() },
  { id: 'bill_3', billName: 'અદાણી પાઇપ્ડ કુકિંગ ગેસ બિલ', billType: 'gas', dueDate: `${currentMonthPrefix}-27`, amount: 890, frequency: 'monthly', isPaid: false, accountNumber: 'BP નં: 100482918', familyMember: 'મીનાબેન', createdAt: Date.now() },
  { id: 'bill_4', billName: 'શાંતિનિકેતન સોસાયટી મેઇન્ટેનન્સ', billType: 'maintenance', dueDate: `${currentMonthPrefix}-28`, amount: 1500, frequency: 'monthly', isPaid: false, accountNumber: 'ફ્લેટ: B-402', familyMember: 'પ્રેમભાઈ', createdAt: Date.now() },
];

const SEED_NOTES: NoteTask[] = [
  { id: 'note_1', title: 'દિવાળી સફાઈ અને રંગકામ વ્યવસ્થા', content: 'કાંતિભાઈ રંગવાળાને ફોન કરીને દરવાજા-બારીઓના રંગકામનું બજેટ પૂછવું. કલર પસંદગી માટે પેઈન્ટ શોરૂમ જવું.', isDone: false, tags: ['ઘરકામ', 'દિવાળી'], createdAt: Date.now() - 5000000 },
  { id: 'note_2', title: 'એક્ટિવા સર્વિસ અને પી.યુ.સી. (PUC)', content: 'ઓઈલ ચેન્જ, બ્રેક ટાઈટ કરાવવી અને નવું PUC સર્ટિફિકેટ કઢાવવું.', isDone: true, tags: ['વાહન'], createdAt: Date.now() - 8000000 },
  { id: 'note_3', title: 'નવરાત્રી ગરબા પાસ વ્યવસ્થા', content: 'રાજપથ અને કર્ણાવતી ક્લબના પાસ મિત્ર પાસેથી કલેક્ટ કરી લેવા.', isDone: true, tags: ['તહેવાર'], createdAt: Date.now() - 12000000 },
];

export function getStoredData<T>(key: string, seed: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw);
  } catch {
    // Corrupt or unavailable local data must never repopulate demo records.
    return [] as unknown as T;
  }
}

export function saveStoredData<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.error('Failed to save to localStorage', err);
  }
}

function normalizePaymentMethod(mode?: string): PaymentMode {
  const m = (mode || '').toLowerCase();
  if (m === 'cash') return 'cash';
  if (m === 'card') return 'card';
  if (m === 'netbanking' || m === 'bank') return 'bank';
  return 'upi';
}

function normalizeTransactions(rawList: any[]): Transaction[] {
  return rawList.map((item) => ({
    ...item,
    type: item.type === 'income' ? 'income' : 'expense',
    paymentMethod: normalizePaymentMethod(item.paymentMethod),
    category: item.category || 'Other',
    amount: Number(item.amount) || 0,
    date: item.date || new Date().toISOString().slice(0, 10),
    createdAt: Number(item.createdAt) || Date.now(),
  }));
}

export const StorageService = {
  getTransactions: (): Transaction[] => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
      if (raw) {
        return normalizeTransactions(JSON.parse(raw));
      }
      // Migrate legacy expenses if present
      const legacyRaw = localStorage.getItem(STORAGE_KEYS.LEGACY_EXPENSES);
      if (legacyRaw) {
        const legacyArr = JSON.parse(legacyRaw);
        if (Array.isArray(legacyArr) && legacyArr.length > 0) {
          const migrated = normalizeTransactions(legacyArr);
          saveStoredData(STORAGE_KEYS.TRANSACTIONS, migrated);
          return migrated;
        }
      }
      saveStoredData(STORAGE_KEYS.TRANSACTIONS, []);
      return [];
    } catch {
      return [];
    }
  },
  saveTransactions: (items: Transaction[]) => saveStoredData(STORAGE_KEYS.TRANSACTIONS, items),

  // Legacy aliases kept for convenience
  getExpenses: (): Transaction[] => StorageService.getTransactions(),
  saveExpenses: (items: Transaction[]) => StorageService.saveTransactions(items),

  getLoans: (): LoanRecord[] => getStoredData(STORAGE_KEYS.LOANS, []),
  saveLoans: (items: LoanRecord[]) => saveStoredData(STORAGE_KEYS.LOANS, items),

  getBudgets: (): BudgetRecord[] => getStoredData(STORAGE_KEYS.BUDGETS, []),
  saveBudgets: (items: BudgetRecord[]) => saveStoredData(STORAGE_KEYS.BUDGETS, items),

  getFamilyMembers: (): string[] => getStoredData(STORAGE_KEYS.FAMILY_MEMBERS, []),
  saveFamilyMembers: (members: string[]) => saveStoredData(STORAGE_KEYS.FAMILY_MEMBERS, members),

  getGroceries: (): GroceryItem[] => getStoredData(STORAGE_KEYS.GROCERIES, []),
  saveGroceries: (items: GroceryItem[]) => saveStoredData(STORAGE_KEYS.GROCERIES, items),

  getShopping: (): ShoppingItem[] => getStoredData(STORAGE_KEYS.SHOPPING, []),
  saveShopping: (items: ShoppingItem[]) => saveStoredData(STORAGE_KEYS.SHOPPING, items),

  getReminders: (): Reminder[] => {
    const list = getStoredData<any[]>(STORAGE_KEYS.REMINDERS, []);
    return list.map((r) => ({
      ...r,
      priority: r.priority || 'medium',
      type: r.type || 'general',
    }));
  },
  saveReminders: (items: Reminder[]) => saveStoredData(STORAGE_KEYS.REMINDERS, items),

  getInsurance: (): InsuranceRecord[] => {
    const list = getStoredData<any[]>(STORAGE_KEYS.INSURANCE, []);
    return list.map((ins) => ({
      ...ins,
      insuranceType: ins.insuranceType || 'other',
      frequency: ins.frequency || 'yearly',
    }));
  },
  saveInsurance: (items: InsuranceRecord[]) => saveStoredData(STORAGE_KEYS.INSURANCE, items),

  getMedical: (): MedicalRecord[] => getStoredData(STORAGE_KEYS.MEDICAL, []),
  saveMedical: (items: MedicalRecord[]) => saveStoredData(STORAGE_KEYS.MEDICAL, items),

  getBills: (): BillRecord[] => {
    const list = getStoredData<any[]>(STORAGE_KEYS.BILLS, []);
    return list.map((b) => ({
      ...b,
      billType: b.billType || (b.category ? String(b.category).toLowerCase() : 'other'),
      frequency: b.frequency || 'monthly',
    }));
  },
  saveBills: (items: BillRecord[]) => saveStoredData(STORAGE_KEYS.BILLS, items),

  getNotes: (): NoteTask[] => getStoredData(STORAGE_KEYS.NOTES, []),
  saveNotes: (items: NoteTask[]) => saveStoredData(STORAGE_KEYS.NOTES, items),

  getCityId: (): string => {
    try {
      return localStorage.getItem(STORAGE_KEYS.SETTINGS_CITY) || 'ahmedabad';
    } catch {
      return 'ahmedabad';
    }
  },
  saveCityId: (id: string) => {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS_CITY, id);
    } catch {}
  },

  getLanguage: (): 'gu' | 'en' => {
    try {
      return (localStorage.getItem(STORAGE_KEYS.SETTINGS_LANG) as 'gu' | 'en') || 'gu';
    } catch {
      return 'gu';
    }
  },
  saveLanguage: (lang: 'gu' | 'en') => {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS_LANG, lang);
    } catch {}
  },


  removeSampleData: () => {
    const sampleIds = new Set([
      'tx_inc_1','tx_inc_2','tx_exp_1','tx_exp_2','tx_exp_3','tx_exp_4','tx_exp_5','tx_exp_6','tx_exp_7',
      'loan_1','loan_2','bud_food','bud_bills','bud_travel','bud_shopping','bud_medical',
      'groc_1','groc_2','groc_3','groc_4','groc_5','groc_6','groc_7','groc_8',
      'shop_1','shop_2','shop_3','rem_1','rem_2','rem_3','rem_4','rem_5',
      'ins_1','ins_2','ins_3','med_1','med_2','med_3','bill_1','bill_2','bill_3','bill_4',
      'note_1','note_2','note_3',
    ]);
    const removeSeed = <T extends { id?: string }>(key: string) => {
      const current = getStoredData<T[]>(key, []);
      const filtered = current.filter((item) => !sampleIds.has(String(item.id || '')));
      saveStoredData(key, filtered);
      return filtered;
    };
    removeSeed<Transaction>(STORAGE_KEYS.TRANSACTIONS);
    removeSeed<LoanRecord>(STORAGE_KEYS.LOANS);
    removeSeed<BudgetRecord>(STORAGE_KEYS.BUDGETS);
    removeSeed<GroceryItem>(STORAGE_KEYS.GROCERIES);
    removeSeed<ShoppingItem>(STORAGE_KEYS.SHOPPING);
    removeSeed<Reminder>(STORAGE_KEYS.REMINDERS);
    removeSeed<InsuranceRecord>(STORAGE_KEYS.INSURANCE);
    removeSeed<MedicalRecord>(STORAGE_KEYS.MEDICAL);
    removeSeed<BillRecord>(STORAGE_KEYS.BILLS);
    removeSeed<NoteTask>(STORAGE_KEYS.NOTES);
    const family = getStoredData<string[]>(STORAGE_KEYS.FAMILY_MEMBERS, []);
    // Family names have no stable sample IDs. Only clear an untouched demo seed;
    // never remove a real member just because their name matches a demo name.
    const untouchedFamilySeed = family.length === SEED_FAMILY_MEMBERS.length &&
      SEED_FAMILY_MEMBERS.every((name, index) => family[index] === name);
    if (untouchedFamilySeed) saveStoredData(STORAGE_KEYS.FAMILY_MEMBERS, []);
  },

  resetAllData: () => {
    saveStoredData(STORAGE_KEYS.TRANSACTIONS, SEED_TRANSACTIONS);
    saveStoredData(STORAGE_KEYS.LOANS, SEED_LOANS);
    saveStoredData(STORAGE_KEYS.BUDGETS, SEED_BUDGETS);
    saveStoredData(STORAGE_KEYS.FAMILY_MEMBERS, SEED_FAMILY_MEMBERS);
    saveStoredData(STORAGE_KEYS.GROCERIES, SEED_GROCERIES);
    saveStoredData(STORAGE_KEYS.SHOPPING, SEED_SHOPPING);
    saveStoredData(STORAGE_KEYS.REMINDERS, SEED_REMINDERS);
    saveStoredData(STORAGE_KEYS.INSURANCE, SEED_INSURANCE);
    saveStoredData(STORAGE_KEYS.MEDICAL, SEED_MEDICAL);
    saveStoredData(STORAGE_KEYS.BILLS, SEED_BILLS);
    saveStoredData(STORAGE_KEYS.NOTES, SEED_NOTES);
  },

  exportBackupJson: () => {
    return JSON.stringify(
      {
        transactions: StorageService.getTransactions(),
        loans: StorageService.getLoans(),
        budgets: StorageService.getBudgets(),
        familyMembers: StorageService.getFamilyMembers(),
        groceries: StorageService.getGroceries(),
        shopping: StorageService.getShopping(),
        reminders: StorageService.getReminders(),
        insurance: StorageService.getInsurance(),
        medical: StorageService.getMedical(),
        bills: StorageService.getBills(),
        notes: StorageService.getNotes(),
        exportedAt: new Date().toISOString(),
      },
      null,
      2
    );
  },
};
