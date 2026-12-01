export type Kind = 'credit' | 'debit' | 'salary';
export type TxMode = 'spend' | 'pay' | 'in';

export interface Acct {
  id: string;
  type: Kind;
  bank: string;
  nick: string;
  last4: string;
  network: string;
  expiry: string;
  limit: number;
  outstanding: number;
  balance: number;
  due: number;
  billingDay: number | null;
  statementBalance: number;
  overdueAmount: number;
  ci: number;
}
export interface Tx { id: string; acct: string; kind: 'spend' | 'in'; amt: number; where: string; cat: string; who: string; note: string; date: string }
export interface Item { id: string; name: string; amt: number }
export interface Bar { k: string; v: number; p: number }

export const CATEGORIES = ['Food', 'Groceries', 'Transport', 'Shopping', 'Bills', 'Medical', 'Entertainment', 'Travel', 'Rent', 'Family', 'Personal', 'Other'];
export const PAID_FOR = ['Myself', 'Family', 'Brother', 'Friend', 'Other'];
export const ACCOUNT_TYPES: { k: Kind; v: string }[] = [{ k: 'credit', v: 'Credit card' }, { k: 'debit', v: 'Debit card' }, { k: 'salary', v: 'Salary account' }];
export const CARD_GRADIENTS = [['#4b2bd1', '#9b6bff'], ['#0e6b6b', '#2dd4a0'], ['#8a1c4a', '#ff6b9a'], ['#1e3a8a', '#38bdf8'], ['#7a3a0a', '#fbbf24'], ['#334155', '#94a3b8']];
