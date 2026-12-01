import { Component, effect, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LocalSession } from './core/local-session';
import { FinanceStore } from './core/finance-store';
import { Theme } from './core/theme';
import { BottomNav } from './layout/bottom-nav/bottom-nav';
import { AccountForm } from './features/forms/account-form/account-form';
import { TransactionForm } from './features/forms/transaction-form/transaction-form';

@Component({
  selector: 'app-root',
  imports: [FormsModule, RouterOutlet, RouterLink, RouterLinkActive, BottomNav, AccountForm, TransactionForm],
  templateUrl: './app.html',
})
export class App {
  readonly store = inject(FinanceStore);
  readonly session = inject(LocalSession);
  readonly theme = inject(Theme);
  private readonly router = inject(Router);
  searchTerm = '';

  constructor() {
    let localDataLoaded = false;
    effect(() => {
      if (this.session.active()) {
        if (!localDataLoaded) {
          localDataLoaded = true;
          this.store.loadLocalData();
        }
      } else if (localDataLoaded) {
        localDataLoaded = false;
        this.store.clear();
        void this.router.navigateByUrl('/', { replaceUrl: true });
      }
    });
  }

  logout(): void {
    this.session.exit();
  }

  isWorkspace(): boolean {
    return this.session.active();
  }

  isDark(): boolean {
    return document.documentElement.getAttribute('data-bs-theme') === 'dark';
  }

  searchTransactions(): void {
    const query = this.searchTerm.trim();
    void this.router.navigate(['/transactions'], { queryParams: query ? { q: query } : {} });
  }
}
