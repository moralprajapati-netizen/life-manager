import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  collection,
  getDocs,
  setDoc,
  deleteDoc,
  query,
  limit,
  type Firestore,
} from 'firebase/firestore';
import type {
  Transaction,
  LoanRecord,
  InsuranceRecord,
  BillRecord,
  Reminder,
  BudgetRecord,
} from '../types';

interface FirebaseAppletConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  appId: string;
  firestoreDatabaseId?: string;
}

const configModules = import.meta.glob('../../firebase-applet-config.json', {
  eager: true,
}) as Record<string, { default: FirebaseAppletConfig }>;

const firebaseConfig = Object.values(configModules)[0]?.default;

let app: FirebaseApp | null = null;
export let db: Firestore | null = null;
export let auth: Auth | null = null;
const googleProvider = new GoogleAuthProvider();

export const isFirebaseConfigured = Boolean(
  firebaseConfig && firebaseConfig.apiKey && firebaseConfig.projectId
);

if (isFirebaseConfigured && firebaseConfig) {
  app = initializeApp(firebaseConfig);
  db = firebaseConfig.firestoreDatabaseId
    ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
    : getFirestore(app);
  auth = getAuth(app);
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const currentUser = auth?.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid,
      email: currentUser?.email,
      emailVerified: currentUser?.emailVerified,
      isAnonymous: currentUser?.isAnonymous,
      tenantId: currentUser?.tenantId,
      providerInfo:
        currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<boolean> {
  if (!db) return false;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firestore offline or unreachable.');
    }
    return false;
  }
}

export async function signInWithGoogle(): Promise<User> {
  if (!auth) {
    throw new Error('Firebase config missing (firebase-applet-config.json). App is running in local offline mode.');
  }
  const res = await signInWithPopup(auth, googleProvider);
  return res.user;
}

export async function signOutUser(): Promise<void> {
  if (!auth) return;
  await signOut(auth);
}

export { onAuthStateChanged, type User };

function safeId(id: string): string {
  const cleaned = id.replace(/[^a-zA-Z0-9_-]/g, '_');
  return (cleaned || 'item_' + Date.now()).slice(0, 128);
}

function trunc(val: string | undefined, max: number): string {
  return (val || '').slice(0, max);
}

function mapReminderCategory(type: Reminder['type']): 'service' | 'document' | 'medical' | 'birthday' | 'investment' | 'other' {
  if (type === 'medicine') return 'medical';
  if (type === 'insurance') return 'investment';
  if (type === 'service' || type === 'document' || type === 'birthday' || type === 'investment') {
    return type;
  }
  return 'other';
}

function unmapReminderCategory(cat: string): Reminder['type'] {
  if (cat === 'medical') return 'medicine';
  if (cat === 'investment') return 'insurance';
  if (cat === 'service' || cat === 'document' || cat === 'birthday') return cat;
  return 'general';
}

export const CloudSyncService = {
  async saveUserProfile(
    user: User,
    language: 'gu' | 'en',
    familyMembers: string[]
  ): Promise<void> {
    if (!db) return;
    const path = `users/${user.uid}`;
    try {
      await setDoc(
        doc(db, 'users', user.uid),
        {
          userId: user.uid,
          displayName: trunc(user.displayName || 'User', 100),
          email: trunc(user.email || '', 100),
          language,
          currency: 'INR',
          familyMembers: trunc(JSON.stringify(familyMembers), 2000),
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async saveTransaction(userId: string, tx: Transaction): Promise<void> {
    if (!db) return;
    const docId = safeId(tx.id);
    const path = `users/${userId}/transactions/${docId}`;
    try {
      const desc = tx.title + (tx.note ? ` · ${tx.note}` : '');
      await setDoc(doc(db, 'users', userId, 'transactions', docId), {
        id: docId,
        userId,
        type: tx.type,
        amount: Math.max(0, Number(tx.amount) || 0),
        date: trunc(tx.date, 20),
        time: trunc(tx.time || '12:00', 10),
        category: trunc(tx.category || 'Other', 60),
        subcategory: trunc(tx.subcategory || tx.title, 60),
        paymentMethod: tx.paymentMethod || 'upi',
        account: trunc(tx.account || 'Primary', 60),
        familyMember: trunc(tx.familyMember || 'Self', 60),
        description: trunc(desc, 300),
        receiptUrl: trunc(tx.receiptUrl || '', 500000),
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async deleteTransaction(userId: string, id: string): Promise<void> {
    if (!db) return;
    const docId = safeId(id);
    const path = `users/${userId}/transactions/${docId}`;
    try {
      await deleteDoc(doc(db, 'users', userId, 'transactions', docId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  async saveLoan(userId: string, loan: LoanRecord): Promise<void> {
    if (!db) return;
    const docId = safeId(loan.id);
    const path = `users/${userId}/loans/${docId}`;
    try {
      await setDoc(doc(db, 'users', userId, 'loans', docId), {
        id: docId,
        userId,
        loanType: loan.loanType,
        lender: trunc(loan.lender, 100),
        accountRef: trunc(loan.accountRef || '', 50),
        originalAmount: Math.max(0, Number(loan.originalAmount) || 0),
        outstandingAmount: Math.max(0, Number(loan.outstandingAmount) || 0),
        interestRate: Math.max(0, Number(loan.interestRate) || 0),
        emiAmount: Math.max(0, Number(loan.emiAmount) || 0),
        startDate: trunc(loan.startDate, 20),
        dueDay: Math.min(31, Math.max(1, Math.round(loan.dueDay || 5))),
        totalInstallments: Math.max(1, Math.round(loan.totalInstallments || 12)),
        paidInstallments: Math.max(0, Math.round(loan.paidInstallments || 0)),
        familyMember: trunc(loan.familyMember || 'Self', 60),
        notes: trunc(loan.notes || '', 300),
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async deleteLoan(userId: string, id: string): Promise<void> {
    if (!db) return;
    const docId = safeId(id);
    const path = `users/${userId}/loans/${docId}`;
    try {
      await deleteDoc(doc(db, 'users', userId, 'loans', docId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  async saveInsurance(userId: string, ins: InsuranceRecord): Promise<void> {
    if (!db) return;
    const docId = safeId(ins.id);
    const path = `users/${userId}/insurances/${docId}`;
    try {
      await setDoc(doc(db, 'users', userId, 'insurances', docId), {
        id: docId,
        userId,
        insuranceType: ins.insuranceType || 'other',
        company: trunc(ins.company, 100),
        policyName: trunc(ins.policyName, 100),
        policyNumber: trunc(ins.policyNumber || '', 50),
        premiumAmount: Math.max(0, Number(ins.premiumAmount) || 0),
        frequency: ins.frequency || 'yearly',
        startDate: trunc(ins.premiumDate, 20),
        renewalDate: trunc(ins.renewalDate, 20),
        expiryDate: trunc(ins.expiryDate || ins.renewalDate, 20),
        familyMember: trunc(ins.familyMember || 'Self', 60),
        documentUrl: trunc(ins.documentUrl || '', 500000),
        notes: trunc(ins.notes || '', 300),
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async deleteInsurance(userId: string, id: string): Promise<void> {
    if (!db) return;
    const docId = safeId(id);
    const path = `users/${userId}/insurances/${docId}`;
    try {
      await deleteDoc(doc(db, 'users', userId, 'insurances', docId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  async saveBill(userId: string, bill: BillRecord): Promise<void> {
    if (!db) return;
    const docId = safeId(bill.id);
    const path = `users/${userId}/bills/${docId}`;
    try {
      await setDoc(doc(db, 'users', userId, 'bills', docId), {
        id: docId,
        userId,
        billType: bill.billType || 'other',
        biller: trunc(bill.billName, 100),
        consumerNumber: trunc(bill.accountNumber || '', 60),
        amount: Math.max(0, Number(bill.amount) || 0),
        dueDate: trunc(bill.dueDate, 20),
        frequency: bill.frequency || 'monthly',
        isPaid: Boolean(bill.isPaid),
        paidDate: trunc(bill.paidDate || '', 20),
        familyMember: trunc(bill.familyMember || 'Self', 60),
        notes: trunc(bill.notes || '', 300),
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async deleteBill(userId: string, id: string): Promise<void> {
    if (!db) return;
    const docId = safeId(id);
    const path = `users/${userId}/bills/${docId}`;
    try {
      await deleteDoc(doc(db, 'users', userId, 'bills', docId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  async saveReminder(userId: string, rem: Reminder): Promise<void> {
    if (!db) return;
    const docId = safeId(rem.id);
    const path = `users/${userId}/reminders/${docId}`;
    try {
      const notesWithTime = rem.time ? `[${rem.time}] ${rem.notes || ''}`.trim() : rem.notes || '';
      await setDoc(doc(db, 'users', userId, 'reminders', docId), {
        id: docId,
        userId,
        title: trunc(rem.title, 120),
        category: mapReminderCategory(rem.type),
        dueDate: trunc(rem.date, 20),
        priority: rem.priority || 'medium',
        familyMember: trunc(rem.familyMember || 'Self', 60),
        isCompleted: Boolean(rem.isCompleted),
        notes: trunc(notesWithTime, 300),
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async deleteReminder(userId: string, id: string): Promise<void> {
    if (!db) return;
    const docId = safeId(id);
    const path = `users/${userId}/reminders/${docId}`;
    try {
      await deleteDoc(doc(db, 'users', userId, 'reminders', docId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  async saveBudget(userId: string, budget: BudgetRecord): Promise<void> {
    if (!db) return;
    const docId = safeId(budget.id);
    const path = `users/${userId}/budgets/${docId}`;
    try {
      await setDoc(doc(db, 'users', userId, 'budgets', docId), {
        id: docId,
        userId,
        category: trunc(budget.category, 60),
        monthlyLimit: Math.max(1, Number(budget.monthlyLimit) || 1),
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async deleteBudget(userId: string, id: string): Promise<void> {
    if (!db) return;
    const docId = safeId(id);
    const path = `users/${userId}/budgets/${docId}`;
    try {
      await deleteDoc(doc(db, 'users', userId, 'budgets', docId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  async deleteSampleData(userId: string, familyMembers: string[]): Promise<void> {
    if (!db) return;
    // Remove demo records from every collection that can contain seeded data.
    // Some of these collections are local-first today, but deleting their known
    // IDs in Firestore also prevents old cloud copies from returning later.
    const sampleIds: Record<string, string[]> = {
      transactions: ['tx_inc_1','tx_inc_2','tx_exp_1','tx_exp_2','tx_exp_3','tx_exp_4','tx_exp_5','tx_exp_6','tx_exp_7'],
      loans: ['loan_1','loan_2'],
      budgets: ['bud_food','bud_bills','bud_travel','bud_shopping','bud_medical'],
      insurances: ['ins_1','ins_2','ins_3'],
      bills: ['bill_1','bill_2','bill_3','bill_4'],
      reminders: ['rem_1','rem_2','rem_3','rem_4','rem_5'],
      groceries: ['groc_1','groc_2','groc_3','groc_4','groc_5','groc_6','groc_7','groc_8'],
      shopping: ['shop_1','shop_2','shop_3'],
      medical: ['med_1','med_2','med_3'],
      notes: ['note_1','note_2','note_3'],
    };
    const collections = Object.entries(sampleIds);
    await Promise.all(collections.flatMap(([name, ids]) =>
      ids.map((id) => deleteDoc(doc(db!, 'users', userId, name, safeId(id))))
    ));
    await setDoc(doc(db, 'users', userId), {
      familyMembers: trunc(JSON.stringify(familyMembers), 2000),
      updatedAt: new Date().toISOString(),
    }, { merge: true });
  },

  async pullAllFromCloud(userId: string): Promise<{
    transactions: Transaction[];
    loans: LoanRecord[];
    insurances: InsuranceRecord[];
    bills: BillRecord[];
    reminders: Reminder[];
    budgets: BudgetRecord[];
    familyMembers?: string[];
    profileExists: boolean;
  }> {
    if (!db) {
      return { transactions: [], loans: [], insurances: [], bills: [], reminders: [], budgets: [], profileExists: false };
    }
    try {
      const [profileSnap, txSnap, loanSnap, insSnap, billSnap, remSnap, budSnap] =
        await Promise.all([
          getDocFromServer(doc(db, 'users', userId)).catch(() => null),
          getDocs(query(collection(db, 'users', userId, 'transactions'), limit(200))),
          getDocs(query(collection(db, 'users', userId, 'loans'), limit(50))),
          getDocs(query(collection(db, 'users', userId, 'insurances'), limit(50))),
          getDocs(query(collection(db, 'users', userId, 'bills'), limit(100))),
          getDocs(query(collection(db, 'users', userId, 'reminders'), limit(100))),
          getDocs(query(collection(db, 'users', userId, 'budgets'), limit(50))),
        ]);

      let familyMembers: string[] | undefined;
      if (profileSnap && profileSnap.exists()) {
        const pData = profileSnap.data();
        if (typeof pData.familyMembers === 'string') {
          try {
            const parsed = JSON.parse(pData.familyMembers);
            if (Array.isArray(parsed)) familyMembers = parsed;
          } catch {}
        }
      }

      const transactions: Transaction[] = txSnap.docs.map((d) => {
        const x = d.data();
        return {
          id: x.id || d.id,
          type: x.type === 'income' ? 'income' : 'expense',
          title: x.subcategory || x.description || x.category || 'Transaction',
          category: x.category || 'Other',
          subcategory: x.subcategory,
          amount: Number(x.amount) || 0,
          date: x.date || new Date().toISOString().slice(0, 10),
          time: x.time,
          paymentMethod: x.paymentMethod || 'upi',
          account: x.account,
          familyMember: x.familyMember,
          note: x.description,
          receiptUrl: x.receiptUrl,
          createdAt: Date.now(),
        };
      });

      const loans: LoanRecord[] = loanSnap.docs.map((d) => {
        const x = d.data();
        return {
          id: x.id || d.id,
          loanType: x.loanType || 'other',
          lender: x.lender || 'Bank',
          accountRef: x.accountRef,
          originalAmount: Number(x.originalAmount) || 0,
          outstandingAmount: Number(x.outstandingAmount) || 0,
          interestRate: Number(x.interestRate) || 0,
          emiAmount: Number(x.emiAmount) || 0,
          startDate: x.startDate || '',
          dueDay: Number(x.dueDay) || 5,
          totalInstallments: Number(x.totalInstallments) || 12,
          paidInstallments: Number(x.paidInstallments) || 0,
          familyMember: x.familyMember,
          notes: x.notes,
          createdAt: Date.now(),
        };
      });

      const insurances: InsuranceRecord[] = insSnap.docs.map((d) => {
        const x = d.data();
        return {
          id: x.id || d.id,
          insuranceType: x.insuranceType || 'other',
          policyName: x.policyName || 'Policy',
          company: x.company || '',
          policyNumber: x.policyNumber,
          premiumAmount: Number(x.premiumAmount) || 0,
          frequency: x.frequency || 'yearly',
          premiumDate: x.startDate || '',
          renewalDate: x.renewalDate || '',
          expiryDate: x.expiryDate,
          familyMember: x.familyMember,
          documentUrl: x.documentUrl,
          notes: x.notes,
          createdAt: Date.now(),
        };
      });

      const bills: BillRecord[] = billSnap.docs.map((d) => {
        const x = d.data();
        return {
          id: x.id || d.id,
          billName: x.biller || 'Bill',
          billType: x.billType || 'other',
          dueDate: x.dueDate || '',
          amount: Number(x.amount) || 0,
          frequency: x.frequency || 'monthly',
          isPaid: Boolean(x.isPaid),
          paidDate: x.paidDate,
          accountNumber: x.consumerNumber,
          familyMember: x.familyMember,
          notes: x.notes,
          createdAt: Date.now(),
        };
      });

      const reminders: Reminder[] = remSnap.docs.map((d) => {
        const x = d.data();
        const rawNotes = String(x.notes || '');
        const matchTime = rawNotes.match(/^\[(\d{2}:\d{2})\]\s*(.*)$/);
        return {
          id: x.id || d.id,
          title: x.title || 'Reminder',
          date: x.dueDate || '',
          time: matchTime ? matchTime[1] : '09:00',
          type: unmapReminderCategory(x.category || 'other'),
          priority: x.priority || 'medium',
          familyMember: x.familyMember,
          isCompleted: Boolean(x.isCompleted),
          notes: matchTime ? matchTime[2] : rawNotes,
          createdAt: Date.now(),
        };
      });

      const budgets: BudgetRecord[] = budSnap.docs.map((d) => {
        const x = d.data();
        return {
          id: x.id || d.id,
          category: x.category || 'Other',
          monthlyLimit: Number(x.monthlyLimit) || 5000,
          createdAt: Date.now(),
        };
      });

      return { transactions, loans, insurances, bills, reminders, budgets, familyMembers, profileExists: Boolean(profileSnap?.exists()) };
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, `users/${userId}`);
    }
  },
};
