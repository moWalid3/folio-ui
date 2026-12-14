import { DOCUMENT } from '@angular/common';
import { computed, inject, Injectable, signal } from '@angular/core';

const THEME_KEY = 'folio_theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly darkState = signal(this.readPreference());
  readonly isDark = this.darkState.asReadonly();
  readonly mode = computed(() => (this.darkState() ? 'dark' : 'light'));

  constructor() {
    this.apply(this.darkState());
  }

  toggle(): void {
    this.darkState.update((value) => !value);
    localStorage.setItem(THEME_KEY, this.darkState() ? 'dark' : 'light');
    this.apply(this.darkState());
  }

  private readPreference(): boolean {
    return typeof localStorage !== 'undefined' && localStorage.getItem(THEME_KEY) === 'dark';
  }

  private apply(isDark: boolean): void {
    this.document.documentElement.classList.toggle('my-app-dark', isDark);
    this.document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
  }
}
