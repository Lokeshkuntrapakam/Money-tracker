import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { FinanceStore } from '../../core/finance-store';
import { InrPipe } from '../../core/inr-pipe';
import { ACCOUNT_TYPES, PAID_FOR } from '../../core/models';
import { monthLabel, sum, ym } from '../../core/utils';
import { TxRow } from '../../shared/tx-row/tx-row';

/** Filterable list of every transaction. Used on the dashboard and on /transactions. */
@Component({ selector: 'app-transaction-explorer', imports: [FormsModule, InrPipe, TxRow], templateUrl: './transaction-explorer.html', styleUrl: './transaction-explorer.css' })
export class TransactionExplorer {
  store = inject(FinanceStore);
  constructor() {
    inject(ActivatedRoute).queryParamMap.pipe(takeUntilDestroyed()).subscribe(params => this.query.set(params.get('q') ?? ''));
  }
  types = ACCOUNT_TYPES; whos = PAID_FOR;
  month = signal(ym(new Date())); type = signal(''); bank = signal(''); card = signal(''); who = signal(''); query = signal('');

  cardOptions = computed(() => this.store.accounts().filter(a => (!this.type() || a.type === this.type()) && (!this.bank() || a.bank === this.bank())));
  rows = computed(() => {
    const q = this.query().toLowerCase();
    return this.store.transactions().filter(t => {
      const a = this.store.account(t.acct); if (!a) return false;
      return (!this.month() || t.date.slice(0, 7) === this.month()) && (!this.type() || a.type === this.type()) && (!this.bank() || a.bank === this.bank())
        && (!this.card() || a.id === this.card()) && (!this.who() || (t.kind === 'spend' && t.who === this.who()))
        && (!q || [t.where, t.cat, t.note, t.who, a.nick].join(' ').toLowerCase().includes(q));
    }).sort((x, y) => y.date.localeCompare(x.date));
  });
  totalSpent = computed(() => sum(this.rows().filter(t => t.kind === 'spend'), t => t.amt));
  totalIn = computed(() => sum(this.rows().filter(t => t.kind === 'in'), t => t.amt));
  label = computed(() => this.month() ? ' in ' + monthLabel(this.month()) : '');

  setType(v: string) { this.type.set(v); this.card.set(''); }
  setBank(v: string) { this.bank.set(v); this.card.set(''); }
}
