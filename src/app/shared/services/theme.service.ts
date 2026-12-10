import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type LlionThemeId = 'violet' | 'blue';

const STORAGE_KEY = 'llion-theme';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly themeSubject = new BehaviorSubject<LlionThemeId>(
    this.readStoredTheme()
  );

  readonly theme$ = this.themeSubject.asObservable();

  get theme(): LlionThemeId {
    return this.themeSubject.value;
  }

  constructor() {
    this.apply(this.themeSubject.value);
  }

  setTheme(theme: LlionThemeId): void {
    if (theme !== 'violet' && theme !== 'blue') {
      theme = 'violet';
    }
    this.apply(theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      /* ignore quota / private mode */
    }
    this.themeSubject.next(theme);
  }

  toggleTheme(): void {
    this.setTheme(this.theme === 'violet' ? 'blue' : 'violet');
  }

  private apply(theme: LlionThemeId): void {
    document.documentElement.setAttribute('data-llion-theme', theme);
  }

  private readStoredTheme(): LlionThemeId {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      if (value === 'blue' || value === 'violet') {
        return value;
      }
    } catch {
      /* ignore */
    }
    return 'violet';
  }
}
