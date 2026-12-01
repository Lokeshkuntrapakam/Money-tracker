import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FinanceStore } from '../../../core/finance-store';
import { InrPipe } from '../../../core/inr-pipe';
import { CardFace } from '../../../shared/card-face/card-face';

@Component({ selector: 'app-cards-list', imports: [RouterLink, CardFace, InrPipe], templateUrl: './cards-list.html', styleUrl: './cards-list.css' })
export class CardsList { store = inject(FinanceStore); }
