import { DOCUMENT } from '@angular/common';
import { computed, inject, Service, signal } from '@angular/core';
import { THEME_STORAGE_KEY } from '../constants/theme';

@Service()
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
    this.storage?.setItem(THEME_STORAGE_KEY, this.darkState() ? 'dark' : 'light');
    this.apply(this.darkState());
  }

  private readPreference(): boolean {
    return this.storage?.getItem(THEME_STORAGE_KEY) === 'dark';
  }

  private get storage(): Storage | null {
    try {
      return this.document.defaultView?.localStorage ?? null;
    } catch {
      return null;
    }
  }

  private apply(isDark: boolean): void {
    this.document.documentElement.classList.toggle('my-app-dark', isDark);
    this.document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
  }
}
