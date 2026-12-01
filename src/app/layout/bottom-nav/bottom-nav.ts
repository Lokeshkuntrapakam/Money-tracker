import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FinanceStore } from '../../core/finance-store';

@Component({ selector: 'app-bottom-nav', imports: [RouterLink, RouterLinkActive], templateUrl: './bottom-nav.html', styleUrl: './bottom-nav.css' })
export class BottomNav {
  private store = inject(FinanceStore); private router = inject(Router);
  add() { const m = /\/cards\/(\w+)/.exec(this.router.url); this.store.openTxForm(m ? m[1] : null); }
}
