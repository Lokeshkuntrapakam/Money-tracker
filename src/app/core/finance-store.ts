import { Injectable, computed, signal } from '@angular/core';
import { Acct, Item, Tx, TxMode } from './models';
import { daysUntilDay, sum, toBars, ym } from './utils';

@Injectable({ providedIn: 'root' })
export class FinanceStore {
  readonly accounts = signal<Acct[]>([]);
  readonly transactions = signal<Tx[]>([]);
  readonly items = signal<Item[]>([]);
  readonly salaries = signal<Record<string, number>>({});
  readonly paid = signal<Record<string, Record<string, boolean>>>({});
  readonly month = signal(ym(new Date()));
  readonly accountFormOpen = signal(false);
  readonly txPreset = signal<{ acct: string | null; mode: TxMode } | null>(null);
  readonly loading = signal(false);
  readonly loaded = signal(false);
  readonly error = signal<string | null>(null);

  loadLocalData(): boolean {
    this.clearData();
    this.error.set(null);
    try {
      const saved = localStorage.getItem('mt-local-demo-data') ?? localStorage.getItem('mt-ng');
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          throw new Error('The saved browser data is not in the expected format.');
        }
        const data = parsed as Record<string, unknown>;
        const accounts = Array.isArray(data['accounts']) ? data['accounts'] : [];
        const transactions = Array.isArray(data['transactions']) ? data['transactions'] : [];
        const items = Array.isArray(data['items']) ? data['items'] : [];
        this.accounts.set(accounts.map((value, index) => {
          const account = this.asRecord(value);
          const digits = this.text(account['number']).replace(/\D/g, '');
          return this.localAccount({ ...account, last4: account['last4'] || digits.slice(-4) }, index);
        }));
        this.transactions.set(transactions.map(value => this.localTransaction(value)));
        this.items.set(items.map(value => {
          const item = this.asRecord(value);
          return { id: this.text(item['id']), name: this.text(item['name']), amt: this.amount(item['amt']) };
        }));
        this.salaries.set(Object.fromEntries(Object.entries(this.asRecord(data['salaries']))
          .map(([month, amount]) => [month, this.amount(amount)])));
        const paid: Record<string, Record<string, boolean>> = {};
        Object.entries(this.asRecord(data['paid'])).forEach(([month, value]) => {
          paid[month] = Object.fromEntries(Object.entries(this.asRecord(value))
            .map(([id, isPaid]) => [id, isPaid === true]));
        });
        this.paid.set(paid);
      }
      this.loaded.set(true);
      return true;
    } catch (error) {
      this.error.set(this.message(error, 'Could not load your local financial data.'));
      return false;
    }
  }

  readonly salary = computed(() => {
    const month = this.month();
    const key = Object.keys(this.salaries()).filter(value => value <= month).sort().pop();
    return key ? this.salaries()[key] : 0;
  });
  readonly committed = computed(() => sum(this.items(), item => item.amt));
  readonly monthSpends = computed(() => this.transactions().filter(tx => tx.kind === 'spend' && tx.date.slice(0, 7) === this.month()));
  readonly spent = computed(() => sum(this.monthSpends(), tx => tx.amt));
  readonly left = computed(() => this.salary() - this.committed() - this.spent());
  readonly usedPct = computed(() => this.salary() ? Math.min(100, (this.committed() + this.spent()) / this.salary() * 100) : 0);
  readonly byCard = computed(() => {
    const values = new Map<string, number>();
    this.monthSpends().forEach(tx => {
      const name = this.account(tx.acct)?.nick ?? 'Removed card';
      values.set(name, (values.get(name) || 0) + tx.amt);
    });
    return toBars(values);
  });
  readonly byCategory = computed(() => {
    const values = new Map<string, number>();
    this.monthSpends().forEach(tx => values.set(tx.cat, (values.get(tx.cat) || 0) + tx.amt));
    return toBars(values);
  });
  readonly creditCards = computed(() => this.accounts().filter(account => account.type === 'credit'));
  readonly owed = computed(() => sum(this.creditCards(), account => account.outstanding));
  readonly totalLimit = computed(() => sum(this.creditCards(), account => account.limit));
  readonly bankBalance = computed(() => sum(this.accounts().filter(account => account.type !== 'credit'), account => account.balance));
  readonly dues = computed(() => this.creditCards()
    .filter(account => account.due && account.outstanding > 0)
    .map(account => ({ a: account, days: daysUntilDay(account.due) }))
    .sort((first, second) => first.days - second.days));
  readonly banks = computed(() => [...new Set(this.accounts().map(account => account.bank))]);
  readonly paidThisMonth = computed(() => this.paid()[this.month()] || {});
  readonly paidAmount = computed(() => sum(this.items().filter(item => this.paidThisMonth()[item.id]), item => item.amt));

  clear(): void {
    this.clearData();
    this.accountFormOpen.set(false);
    this.txPreset.set(null);
    this.error.set(null);
  }

  account(id: string | null | undefined): Acct | undefined {
    return this.accounts().find(account => account.id === id);
  }

  available(account: Acct): number {
    return account.limit - account.outstanding;
  }

  shiftMonth(offset: number): void {
    const [year, month] = this.month().split('-').map(Number);
    this.month.set(ym(new Date(year, month - 1 + offset, 1)));
  }

  async addAccount(account: Omit<Acct, 'id' | 'ci'>): Promise<boolean> {
    this.accounts.update(accounts => [...accounts, { ...account, id: crypto.randomUUID(), ci: accounts.length }]);
    return this.persistLocalData();
  }

  async removeAccount(id: string): Promise<boolean> {
    this.accounts.update(accounts => accounts.filter(account => account.id !== id));
    this.transactions.update(transactions => transactions.filter(transaction => transaction.acct !== id));
    return this.persistLocalData();
  }

  async addTransaction(transaction: Omit<Tx, 'id'>): Promise<boolean> {
    return this.addLocalTransaction(transaction);
  }

  async deleteTransaction(transaction: Tx): Promise<void> {
    this.adjustLocalAccount(transaction, -1);
    this.transactions.update(transactions => transactions.filter(item => item.id !== transaction.id));
    this.persistLocalData();
  }

  openTxForm(accountId: string | null = null, mode: TxMode = 'spend'): void {
    if (!this.accounts().length) {
      this.accountFormOpen.set(true);
      return;
    }
    this.txPreset.set({ acct: accountId, mode });
  }

  async setSalary(amount: number): Promise<boolean> {
    this.salaries.update(salaries => ({ ...salaries, [this.month()]: Math.max(0, amount) }));
    return this.persistLocalData();
  }

  async addItem(name: string, amount: number): Promise<boolean> {
    this.items.update(items => [...items, { id: crypto.randomUUID(), name, amt: amount }]);
    return this.persistLocalData();
  }

  async removeItem(id: string): Promise<void> {
    this.items.update(items => items.filter(item => item.id !== id));
    this.persistLocalData();
  }

  async setPaid(id: string, value: boolean): Promise<void> {
    const month = this.month();
    this.paid.update(paid => ({ ...paid, [month]: { ...(paid[month] || {}), [id]: value } }));
    this.persistLocalData();
  }

  exportData(): string {
    return JSON.stringify({
      exportedAt: new Date().toISOString(),
      accounts: this.accounts().map(account => ({
        ...account,
        last4: account.last4,
      })),
      transactions: this.transactions(),
      budgetItems: this.items(),
      monthlyIncome: this.salaries(),
      budgetPayments: this.paid(),
    }, null, 2);
  }

  private clearData(): void {
    this.accounts.set([]);
    this.transactions.set([]);
    this.items.set([]);
    this.salaries.set({});
    this.paid.set({});
    this.loaded.set(false);
    this.loading.set(false);
  }

  private async addLocalTransaction(transaction: Omit<Tx, 'id'>): Promise<boolean> {
    this.error.set(null);
    const account = this.account(transaction.acct);
    if (!account) return this.fail(new Error('Choose a valid account.'), 'Could not save this transaction.');
    if (!Number.isFinite(transaction.amt) || transaction.amt <= 0) {
      return this.fail(new Error('Amount must be greater than zero.'), 'Could not save this transaction.');
    }
    const isCardPayment = transaction.cat === 'Card bill';
    if (isCardPayment && (account.type !== 'credit' || transaction.amt > account.outstanding)) {
      return this.fail(new Error('Payment exceeds this card’s outstanding balance.'), 'Could not save this transaction.');
    }
    if (transaction.kind === 'spend' && account.type === 'credit' && transaction.amt > this.available(account)) {
      return this.fail(new Error('Spend exceeds available credit.'), 'Could not save this transaction.');
    }
    this.adjustLocalAccount({ ...transaction, id: '', cat: isCardPayment ? 'Card bill' : transaction.cat }, 1);
    this.transactions.update(transactions => [...transactions, { ...transaction, id: crypto.randomUUID() }]);
    return this.persistLocalData();
  }

  private adjustLocalAccount(transaction: Tx, direction: 1 | -1): void {
    const cardPayment = transaction.kind === 'in' && transaction.cat === 'Card bill';
    this.accounts.update(accounts => accounts.map(account => {
      if (account.id !== transaction.acct) return account;
      if (account.type === 'credit') {
        const adjustment = transaction.kind === 'spend' ? transaction.amt : cardPayment ? -transaction.amt : 0;
        return { ...account, outstanding: account.outstanding + adjustment * direction };
      }
      const adjustment = transaction.kind === 'spend' ? -transaction.amt : transaction.amt;
      return { ...account, balance: account.balance + adjustment * direction };
    }));
  }

  private persistLocalData(): boolean {
    this.error.set(null);
    try {
      localStorage.setItem('mt-local-demo-data', JSON.stringify({
        accounts: this.accounts().map(account => ({
          id: account.id, type: account.type, bank: account.bank, nick: account.nick,
          last4: account.last4, network: account.network, expiry: account.expiry,
          limit: account.limit, outstanding: account.outstanding, balance: account.balance,
          due: account.due, billingDay: account.billingDay,
          statementBalance: account.statementBalance, overdueAmount: account.overdueAmount,
        })),
        transactions: this.transactions().map(transaction => ({
          id: transaction.id, acct: transaction.acct, kind: transaction.kind, amt: transaction.amt,
          where: transaction.where, cat: transaction.cat, who: transaction.who,
          note: transaction.note, date: transaction.date,
        })),
        items: this.items(),
        salaries: this.salaries(),
        paid: this.paid(),
      }));
      return true;
    } catch (error) {
      return this.fail(error, 'Could not save your financial data in this browser.');
    }
  }

  private localAccount(value: unknown, index: number): Acct {
    const account = this.asRecord(value);
    const type = account['type'] === 'credit' || account['type'] === 'salary' ? account['type'] : 'debit';
    return {
      id: this.text(account['id']) || crypto.randomUUID(),
      type,
      bank: this.text(account['bank']),
      nick: this.text(account['nick']),
      last4: this.text(account['last4']).replace(/\D/g, '').slice(-4),
      network: this.text(account['network']),
      expiry: this.text(account['expiry']),
      limit: this.amount(account['limit']),
      outstanding: this.amount(account['outstanding']),
      balance: this.amount(account['balance']),
      due: this.amount(account['due']),
      billingDay: account['billingDay'] === null ? null : this.amount(account['billingDay']),
      statementBalance: this.amount(account['statementBalance']),
      overdueAmount: this.amount(account['overdueAmount']),
      ci: index,
    };
  }

  private localTransaction(value: unknown): Tx {
    const transaction = this.asRecord(value);
    return {
      id: this.text(transaction['id']) || crypto.randomUUID(),
      acct: this.text(transaction['acct']),
      kind: transaction['kind'] === 'spend' ? 'spend' : 'in',
      amt: this.amount(transaction['amt']),
      where: this.text(transaction['where']),
      cat: this.text(transaction['cat']),
      who: this.text(transaction['who']),
      note: this.text(transaction['note']),
      date: this.text(transaction['date']),
    };
  }

  private asRecord(value: unknown): Record<string, unknown> {
    return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
  }

  private text(value: unknown): string {
    return typeof value === 'string' ? value : '';
  }

  private amount(value: unknown): number {
    const amount = Number(value);
    return Number.isFinite(amount) ? amount : 0;
  }

  private fail(error: unknown, fallback: string): false {
    this.error.set(this.message(error, fallback));
    return false;
  }

  private message(error: unknown, fallback: string): string {
    return error instanceof Error ? error.message : fallback;
  }
}
