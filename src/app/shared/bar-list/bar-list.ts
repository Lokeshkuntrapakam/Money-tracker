import { Component, input } from '@angular/core';
import { InrPipe } from '../../core/inr-pipe';
import { Bar } from '../../core/models';

@Component({ selector: 'app-bar-list', imports: [InrPipe], templateUrl: './bar-list.html' })
export class BarList { items = input.required<Bar[]>(); }
