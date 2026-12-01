import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FinanceStore } from '../../../core/finance-store';
import { InrPipe } from '../../../core/inr-pipe';
import { CATEGORIES, PAID_FOR, TxMode } from '../../../core/models';
import { nowLocal } from '../../../core/utils';

@Component({ selector: 'app-transaction-form', imports: [FormsModule], templateUrl: './transaction-form.html' })
export class TransactionForm {
  store = inject(FinanceStore); private inr = new InrPipe();
  cats = CATEGORIES; whos = PAID_FOR; err = ''; busy = false;
  private p = this.store.txPreset()!;
  f = { acct: this.p.acct || this.store.accounts()[0].id, k: this.p.mode as TxMode, amt: null as number | null, where: '', cat: 'Food', who: 'Myself', note: '', date: nowLocal() };
  isCredit() { return this.store.account(this.f.acct)?.type === 'credit'; }
  changed() { this.f.k = 'spend'; }
  close() { this.store.txPreset.set(null); }
  async save() {
    const f = this.f, a = this.store.account(f.acct)!, amt = f.amt || 0;
    if (!a) return void (this.err = 'Choose a valid account.');
    if (!(amt > 0)) return void (this.err = 'Enter an amount greater than 0.');
    if (f.k === 'spend' && a.type === 'credit' && amt > this.store.available(a)) return void (this.err = 'That is more than the available credit (' + this.inr.transform(this.store.available(a)) + ').');
    if (f.k === 'pay' && amt > a.outstanding) return void (this.err = 'That is more than the outstanding amount (' + this.inr.transform(a.outstanding) + ').');
    if (f.k === 'spend' && a.type !== 'credit' && amt > a.balance && !confirm('This is more than the tracked balance. Save anyway?')) return;
    this.busy = true;
    const saved = await this.store.addTransaction({
      acct: a.id, kind: f.k === 'spend' ? 'spend' : 'in', amt, where: f.where.trim(),
      cat: f.k === 'spend' ? f.cat : f.k === 'pay' ? 'Card bill' : 'Income',
      who: f.k === 'spend' ? f.who : 'Myself', note: f.note.trim(), date: f.date || nowLocal(),
    });
    this.busy = false;
    if (saved) this.close();
    else this.err = this.store.error() || 'Could not save this transaction.';
  }
}
