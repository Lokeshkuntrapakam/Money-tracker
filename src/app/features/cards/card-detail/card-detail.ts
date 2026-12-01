import { Component, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { FinanceStore } from '../../../core/finance-store';
import { InrPipe } from '../../../core/inr-pipe';
import { sum, ym } from '../../../core/utils';
import { CardFace } from '../../../shared/card-face/card-face';
import { TxRow } from '../../../shared/tx-row/tx-row';

@Component({ selector: 'app-card-detail', imports: [RouterLink, InrPipe, CardFace, TxRow], templateUrl: './card-detail.html' })
export class CardDetail {
  store = inject(FinanceStore); private router = inject(Router);
  private id = toSignal(inject(ActivatedRoute).paramMap.pipe(map(p => p.get('id'))));
  acct = computed(() => this.store.account(this.id()));
  txs = computed(() => this.store.transactions().filter(t => t.acct === this.id()).sort((x, y) => y.date.localeCompare(x.date)));
  monthIn = computed(() => sum(this.txs().filter(t => t.kind === 'in' && t.cat !== 'Card bill' && t.date.slice(0, 7) === ym(new Date())), t => t.amt));
  monthOut = computed(() => sum(this.txs().filter(t => t.kind === 'spend' && t.date.slice(0, 7) === ym(new Date())), t => t.amt));
  usedPct = computed(() => { const a = this.acct(); return a && a.limit ? a.outstanding / a.limit * 100 : 0; });
  constructor() { effect(() => { if (!this.acct()) this.router.navigate(['/cards']); }); }
  remove() { const a = this.acct(); if (a && confirm('Remove this and all its transactions?')) void this.store.removeAccount(a.id); }
}
