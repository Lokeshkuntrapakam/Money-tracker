import { Component, computed, inject } from '@angular/core';
import { FinanceStore } from '../../core/finance-store';
import { monthLabel } from '../../core/utils';

@Component({ selector: 'app-month-switcher', templateUrl: './month-switcher.html' })
export class MonthSwitcher { store = inject(FinanceStore); label = computed(() => monthLabel(this.store.month())); }
