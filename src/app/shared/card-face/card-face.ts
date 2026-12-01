import { Component, computed, inject, input } from '@angular/core';
import { FinanceStore } from '../../core/finance-store';
import { InrPipe } from '../../core/inr-pipe';
import { ACCOUNT_TYPES, Acct, CARD_GRADIENTS } from '../../core/models';

@Component({ selector: 'app-card-face', imports: [InrPipe], templateUrl: './card-face.html', styleUrl: './card-face.css' })
export class CardFace {
  private store = inject(FinanceStore);
  acct = input.required<Acct>();
  gradient = computed(() => { const g = CARD_GRADIENTS[this.acct().ci % CARD_GRADIENTS.length]; return `linear-gradient(135deg,${g[0]},${g[1]})`; });
  typeName = computed(() => ACCOUNT_TYPES.find(t => t.k === this.acct().type)?.v);
  number = computed(() => '•••• •••• •••• ' + (this.acct().last4 || '••••'));
  shown = computed(() => this.acct().type === 'credit' ? this.store.available(this.acct()) : this.acct().balance);
}
