import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class Theme {
  constructor() { this.apply('dark'); }
  apply(theme: 'dark' | 'light' | 'system') {
    const resolved = theme === 'system'
      ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
      : theme;
    document.documentElement.setAttribute('data-bs-theme', resolved);
  }
  toggle() { this.apply(document.documentElement.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark'); }
}
