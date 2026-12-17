export type ExpenseCategory =
  | 'Food'
  | 'Grocery'
  | 'Travel'
  | 'Shopping'
  | 'Bills'
  | 'Rent'
  | 'Medical'
  | 'Education'
  | 'EMI'
  | 'Insurance'
  | 'Entertainment'
  | 'Personal Care'
  | 'Vehicle'
  | 'Family & Gifts'
  | 'Investment'
  | 'Other';

export type IncomeCategory =
  | 'Salary'
  | 'Business'
  | 'Freelance'
  | 'Investment'
  | 'Interest'
  | 'Rent Income'
  | 'Bonus'
  | 'Gift'
  | 'Refund'
  | 'Other Income';

export type TransactionType = 'income' | 'expense';
export type PaymentMode = 'upi' | 'cash' | 'bank' | 'card';

export interface Transaction {
  id: string;
  type: TransactionType;
  title: string;
  category: string;
  subcategory?: string;
  amount: number;
  date: string; // YYYY-MM-DD
  time?: string; // HH:mm
  paymentMethod: PaymentMode;
  account?: string;
  familyMember?: string;
  note?: string;
  receiptUrl?: string;
  createdAt: number;
}

export type Expense = Transaction;

export type LoanType = 'home' | 'car' | 'bike' | 'personal' | 'business' | 'gold' | 'other';

export interface LoanRecord {
  id: string;
  loanType: LoanType;
  lender: string;
  accountRef?: string;
  originalAmount: number;
  outstandingAmount: number;
  interestRate: number;
  emiAmount: number;
  startDate: string;
  dueDay: number;
  totalInstallments: number;
  paidInstallments: number;
  familyMember?: string;
  notes?: string;
  createdAt: number;
}

export interface BudgetRecord {
  id: string;
  category: string;
  monthlyLimit: number;
  createdAt: number;
}

export interface GroceryItem {
  id: string;
  name: string;
  quantity: string;
  estimatedPrice: number;
  isBought: boolean;
  category?: 'Dairy' | 'Grains' | 'Spices' | 'Vegetables' | 'Snacks' | 'Household';
  createdAt: number;
}

export interface ShoppingItem {
  id: string;
  name: string;
  storeName: string;
  price: number;
  isBought: boolean;
  notes?: string;
  createdAt: number;
}

export type ReminderType =
  | 'general'
  | 'bill'
  | 'medicine'
  | 'insurance'
  | 'personal'
  | 'service'
  | 'document'
  | 'birthday'
  | 'investment';

export interface Reminder {
  id: string;
  title: string;
  date: string;
  time: string;
  type: ReminderType;
  priority: 'high' | 'medium' | 'low';
  familyMember?: string;
  isCompleted: boolean;
  notes?: string;
  createdAt: number;
}

export type InsuranceType = 'life' | 'health' | 'term' | 'vehicle' | 'lic' | 'other';
export type PaymentFrequency = 'monthly' | 'quarterly' | 'half_yearly' | 'yearly';

export interface InsuranceRecord {
  id: string;
  insuranceType: InsuranceType;
  policyName: string;
  company: string;
  policyNumber?: string;
  premiumAmount: number;
  frequency: PaymentFrequency;
  premiumDate: string;
  renewalDate: string;
  expiryDate?: string;
  familyMember?: string;
  documentUrl?: string;
  notes?: string;
  contactNumber?: string;
  createdAt: number;
}

export interface MedicalRecord {
  id: string;
  medicineName: string;
  dosage: string;
  timeSlots: ('Morning' | 'Afternoon' | 'Evening' | 'Night')[];
  doctorName?: string;
  nextVisitDate?: string;
  familyMember?: string;
  notes?: string;
  isActive: boolean;
  createdAt: number;
}

export type BillType =
  | 'electricity'
  | 'water'
  | 'gas'
  | 'mobile'
  | 'broadband'
  | 'dth'
  | 'tax'
  | 'rent'
  | 'maintenance'
  | 'other';

export type BillFrequency = 'one_time' | 'monthly' | 'bi_monthly' | 'quarterly' | 'yearly';

export interface BillRecord {
  id: string;
  billName: string;
  billType: BillType;
  dueDate: string;
  amount: number;
  frequency: BillFrequency;
  isPaid: boolean;
  paidDate?: string;
  accountNumber?: string;
  familyMember?: string;
  notes?: string;
  createdAt: number;
}

export interface NoteTask {
  id: string;
  title: string;
  content: string;
  isDone: boolean;
  tags?: string[];
  createdAt: number;
}

export type ChoghadiyaQuality = 'Good' | 'Best' | 'Gain' | 'Neutral' | 'Bad';

export interface ChoghadiyaSlot {
  name: string;
  nameGujarati: string;
  lord: string;
  quality: ChoghadiyaQuality;
  qualityGujarati: string;
  startTime: string;
  endTime: string;
  isDay: boolean;
  index: number;
}

export interface GujaratiDateInfo {
  gregorianDate: Date;
  vikramSamvat: number;
  gujaratiMonth: string;
  gujaratiMonthEn: string;
  paksha: 'સુદ' | 'વદ';
  pakshaEn: 'Sud' | 'Vad';
  tithi: string;
  tithiEn: string;
  tithiNumber: number;
  tithiEndsAt?: string;
  nakshatra: string;
  nakshatraEn?: string;
  nakshatraEndsAt?: string;
  sunriseStr?: string;
  festivals: string[];
  auspiciousReason?: string;
}

export interface IndianCity {
  id: string;
  name: string;
  nameGujarati: string;
  state: string;
  lat: number;
  lng: number;
  sunriseDefault: string;
  sunsetDefault: string;
}
