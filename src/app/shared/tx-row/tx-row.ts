import { Component, inject, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FinanceStore } from '../../core/finance-store';
import { InrPipe } from '../../core/inr-pipe';
import { Tx } from '../../core/models';

@Component({ selector: 'app-tx-row', imports: [InrPipe, DatePipe], templateUrl: './tx-row.html' })
export class TxRow {
  store = inject(FinanceStore);
  tx = input.required<Tx>(); showCard = input(false);
}
