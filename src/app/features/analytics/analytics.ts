import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FinanceStore } from '../../core/finance-store';
import { InrPipe } from '../../core/inr-pipe';

@Component({
  selector: 'app-analytics',
  imports: [RouterLink, InrPipe],
  templateUrl: './analytics.html',
  styleUrl: './analytics.css',
})
export class Analytics {
  readonly store = inject(FinanceStore);
  readonly range = signal(6);
  readonly ranges = [{ value: 1, label: '1M' }, { value: 3, label: '3M' }, { value: 6, label: '6M' }, { value: 12, label: '1Y' }];
  readonly months = computed(() => {
    const [year, month] = this.store.month().split('-').map(Number);
    return Array.from({ length: this.range() }, (_, index) => {
      const date = new Date(year, month - this.range() + index, 1);
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    });
  });
  readonly monthlyTotals = computed(() => this.months().map(month => {
    const transactions = this.store.transactions().filter(tx => tx.date.slice(0, 7) === month);
    const recordedIncome = transactions.filter(tx => tx.kind === 'in').reduce((sum, tx) => sum + tx.amt, 0);
    const salaryKey = Object.keys(this.store.salaries()).filter(key => key <= month).sort().pop();
    const salary = salaryKey ? this.store.salaries()[salaryKey] : 0;
    return {
      month,
      label: new Date(`${month}-01T00:00`).toLocaleDateString('en-IN', { month: 'short' }),
      income: Math.max(salary, recordedIncome),
      expenses: transactions.filter(tx => tx.kind === 'spend').reduce((sum, tx) => sum + tx.amt, 0),
    };
  }));
  readonly maxValue = computed(() => Math.max(1000, ...this.monthlyTotals().flatMap(item => [item.income, item.expenses])));
  readonly categories = computed(() => this.store.byCategory());
  readonly totalExpenses = computed(() => this.store.spent());
  readonly totalIncome = computed(() => Math.max(
    this.store.salary(),
    this.store.transactions()
      .filter(tx => tx.kind === 'in' && tx.date.slice(0, 7) === this.store.month())
      .reduce((sum, tx) => sum + tx.amt, 0),
  ));

  monthName(month: string): string {
    return new Date(`${month}-01T00:00`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  }
}
