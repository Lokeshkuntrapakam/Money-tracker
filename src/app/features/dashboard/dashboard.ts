import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FinanceStore } from '../../core/finance-store';
import { InrPipe } from '../../core/inr-pipe';
import { Theme } from '../../core/theme';
import { monthLabel } from '../../core/utils';
import { MonthSwitcher } from '../../shared/month-switcher/month-switcher';

const CATEGORY_COLORS = ['#ff9b37', '#7258ff', '#25c99a', '#41a5ff', '#ee5b9b', '#a8b7dd'];

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, InrPipe, MonthSwitcher],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  s = inject(FinanceStore);
  theme = inject(Theme);
  readonly samplePreview = signal(false);

  readonly hasRealData = computed(() => this.s.accounts().length > 0 || this.s.transactions().length > 0 || this.s.items().length > 0 || this.s.salary() > 0);
  readonly income = computed(() => {
    if (this.samplePreview()) return 50000;
    const recorded = this.s.transactions()
      .filter(tx => tx.kind === 'in' && tx.date.slice(0, 7) === this.s.month())
      .reduce((total, tx) => total + tx.amt, 0);
    return Math.max(this.s.salary(), recorded);
  });
  readonly spent = computed(() => this.samplePreview() ? 42000 : this.s.spent());
  readonly remaining = computed(() => this.samplePreview() ? 8000 : this.income() - this.s.spent());
  readonly savings = computed(() => this.samplePreview() ? 12000 : Math.max(0, this.income() - this.s.spent() - this.s.committed()));
  readonly owed = computed(() => this.samplePreview() ? 30000 : this.s.owed());
  readonly availableCredit = computed(() => this.samplePreview() ? 30000 : this.s.totalLimit() - this.s.owed());
  readonly categories = computed(() => {
    if (this.samplePreview()) {
      return [
        { k: 'Food', v: 13440, p: 32, percent: 32, color: CATEGORY_COLORS[0] },
        { k: 'Rent', v: 10080, p: 24, percent: 24, color: CATEGORY_COLORS[1] },
        { k: 'Shopping', v: 7560, p: 18, percent: 18, color: CATEGORY_COLORS[2] },
        { k: 'Travel', v: 5880, p: 14, percent: 14, color: CATEGORY_COLORS[3] },
        { k: 'Other', v: 5040, p: 12, percent: 12, color: CATEGORY_COLORS[4] },
      ];
    }
    const bars = this.s.byCategory();
    const total = bars.reduce((amount, item) => amount + item.v, 0);
    return bars.slice(0, 5).map((item, index) => ({
      ...item,
      percent: total ? Math.round(item.v / total * 100) : 0,
      color: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
    }));
  });
  readonly otherPercent = computed(() => Math.max(0, 100 - this.categories().reduce((total, category) => total + category.percent, 0)));
  readonly categoryGradient = computed(() => {
    const parts: string[] = [];
    let offset = 0;
    for (const item of this.categories()) {
      const end = offset + item.percent;
      parts.push(`${item.color} ${offset}% ${end}%`);
      offset = end;
    }
    if (!parts.length) return 'conic-gradient(#26345b 0% 100%)';
    if (offset < 100) parts.push(`#26345b ${offset}% 100%`);
    return `conic-gradient(${parts.join(', ')})`;
  });
  readonly trend = computed(() => {
    if (this.samplePreview()) return [
      { income: 28000, expense: 21000 },
      { income: 34000, expense: 26000 },
      { income: 42000, expense: 27000 },
      { income: 37000, expense: 33000 },
      { income: 46000, expense: 39000 },
    ];
    const buckets = Array.from({ length: 5 }, () => ({ income: 0, expense: 0 }));
    for (const tx of this.s.monthSpends()) {
      const day = Number(tx.date.slice(8, 10));
      buckets[Math.min(4, Math.floor((day - 1) / 7))].expense += tx.amt;
    }
    for (const tx of this.s.transactions()) {
      if (tx.kind !== 'in' || tx.date.slice(0, 7) !== this.s.month()) continue;
      const day = Number(tx.date.slice(8, 10));
      buckets[Math.min(4, Math.floor((day - 1) / 7))].income += tx.amt;
    }
    return buckets;
  });
  readonly trendScale = computed(() => Math.max(1000, ...this.trend().flatMap(point => [point.income, point.expense])));
  readonly trendTicks = computed(() => Array.from({ length: 5 }, (_, index) => this.trendScale() * index / 4));
  readonly trendLabels = computed(() => {
    const [year, month] = this.s.month().split('-').map(Number);
    const days = new Date(year, month, 0).getDate();
    return Array.from({ length: 5 }, (_, index) => `${index * 7 + 1}–${Math.min(index * 7 + 7, days)}`);
  });
  readonly incomePath = computed(() => this.pathFor('income'));
  readonly expensePath = computed(() => this.pathFor('expense'));
  readonly recentTransactions = computed(() => this.samplePreview() ? [
    { id: 'preview-1', acct: '', kind: 'spend' as const, amt: 450, where: 'Zomato', cat: 'Food', who: 'Myself', note: '', date: `${this.s.month()}-02` },
    { id: 'preview-2', acct: '', kind: 'spend' as const, amt: 1200, where: 'PhonePe', cat: 'UPI', who: 'Myself', note: '', date: `${this.s.month()}-01` },
    { id: 'preview-3', acct: '', kind: 'in' as const, amt: 50000, where: 'Salary Credit', cat: 'Income', who: 'Myself', note: '', date: `${this.s.month()}-01` },
    { id: 'preview-4', acct: '', kind: 'spend' as const, amt: 1200, where: 'IndianOil', cat: 'Transport', who: 'Myself', note: '', date: `${this.s.month()}-01` },
  ] : [...this.s.transactions()]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 4));
  readonly dues = computed(() => this.samplePreview() ? [{
    a: { id: 'preview-card', bank: 'Axis Bank', last4: '4321', outstanding: 30000, due: 15 },
    days: 2,
  }] : this.s.dues());
  readonly monthTitle = computed(() => monthLabel(this.s.month()));

  private pathFor(key: 'income' | 'expense'): string {
    const points = this.trend();
    return points.map((point, index) => {
      const x = 26 + index * 69;
      const y = 124 - point[key] / this.trendScale() * 98;
      return `${index ? 'L' : 'M'} ${x} ${y}`;
    }).join(' ');
  }

  dateLabel(value: string): string {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  }

  shortAmount(value: number): string {
    return value >= 1000 ? `₹${Math.round(value / 1000)}k` : `₹${Math.round(value)}`;
  }
}
