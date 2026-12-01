import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { FinanceStore } from '../../../core/finance-store';
import { ACCOUNT_TYPES, Kind } from '../../../core/models';

@Component({ selector: 'app-account-form', imports: [FormsModule], templateUrl: './account-form.html' })
export class AccountForm {
  private store = inject(FinanceStore); private router = inject(Router);
  types = ACCOUNT_TYPES; networks = ['Visa', 'Mastercard', 'RuPay', 'American Express', 'Other']; err = ''; busy = false;
  f = { type: 'credit' as Kind, bank: '', nick: '', last4: '', network: '', expiry: '', limit: null as number | null, outstanding: null as number | null, balance: null as number | null, billingDay: null as number | null, due: null as number | null, statementBalance: null as number | null, overdueAmount: null as number | null };
  close() { this.store.accountFormOpen.set(false); }
  async save() {
    const f = this.f, last4 = f.last4.replace(/\D/g, '');
    if (!f.bank.trim()) return void (this.err = 'Enter the bank name.');
    if (last4 && last4.length !== 4) return void (this.err = 'Enter only the last four digits.');
    if (f.expiry && !/^(0[1-9]|1[0-2])\/\d{2}$/.test(f.expiry)) return void (this.err = 'Expiry should look like 09/29.');
    const credit = f.type === 'credit', limit = credit ? f.limit || 0 : 0, out = credit ? f.outstanding || 0 : 0;
    if (credit && limit <= 0) return void (this.err = 'Enter the credit limit.');
    if (credit && (out < 0 || (f.statementBalance || 0) < 0 || (f.overdueAmount || 0) < 0)) return void (this.err = 'Card balances cannot be negative.');
    if (credit && out > limit) return void (this.err = 'Outstanding can’t be more than the limit.');
    if (credit && [f.billingDay, f.due].some(day => day !== null && (!Number.isInteger(day) || day < 1 || day > 31))) return void (this.err = 'Billing and due days must be between 1 and 31.');
    this.busy = true;
    const saved = await this.store.addAccount({
      type: f.type, bank: f.bank.trim(), nick: f.nick.trim() || f.bank.trim(),
      last4, network: f.network, expiry: f.expiry, limit, outstanding: out,
      balance: credit ? 0 : f.balance || 0, due: credit ? f.due || 0 : 0,
      billingDay: credit ? f.billingDay : null,
      statementBalance: credit ? f.statementBalance || 0 : 0,
      overdueAmount: credit ? f.overdueAmount || 0 : 0,
    });
    this.busy = false;
    if (saved) {
      this.close();
      await this.router.navigate(['/cards']);
    } else {
      this.err = this.store.error() || 'Could not save this account.';
    }
  }
}
