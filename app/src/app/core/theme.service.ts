import { Injectable, signal } from '@angular/core';

type Theme = 'dark' | 'light' | 'system';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly theme = signal<Theme>((localStorage.getItem('theme') as Theme) || 'system');
  constructor() { this.apply(this.theme()); }
  toggle(): void {
    const dark = matchMedia('(prefers-color-scheme: dark)').matches;
    const current = this.theme() === 'system' ? (dark ? 'dark' : 'light') : this.theme();
    this.set(current === 'dark' ? 'light' : 'dark');
  }
  set(t: Theme): void { this.theme.set(t); localStorage.setItem('theme', t); this.apply(t); }
  private apply(t: Theme): void {
    const root = document.documentElement;
    if (t === 'system') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', t);
  }
}
