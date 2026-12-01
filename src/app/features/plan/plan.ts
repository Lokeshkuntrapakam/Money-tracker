import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FinanceStore } from '../../core/finance-store';
import { InrPipe } from '../../core/inr-pipe';
import { MonthSwitcher } from '../../shared/month-switcher/month-switcher';

@Component({ selector: 'app-plan', imports: [FormsModule, InrPipe, MonthSwitcher], templateUrl: './plan.html', styleUrl: './plan.css' })
export class Plan {
  s = inject(FinanceStore);
  presets = ['Loan EMI', 'Room rent', 'Family', 'Gold chit'];
  salaryInput: number | null = null; name = ''; amount: number | null = null;
  async saveSalary() { const saved = await this.s.setSalary(this.salaryInput || 0); if (saved) this.salaryInput = null; }
  async add() {
    const amount = this.amount || 0;
    if (!this.name.trim() || !(amount > 0)) return;
    const saved = await this.s.addItem(this.name.trim(), amount);
    if (saved) { this.name = ''; this.amount = null; }
  }
}
