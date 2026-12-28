import { Injectable, signal, effect, Renderer2, RendererFactory2, DOCUMENT, inject } from '@angular/core';

export type Theme = 'light' | 'dark';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly rendererFactory = inject(RendererFactory2);
  private readonly renderer = this.rendererFactory.createRenderer(null, null);

  private readonly THEME_KEY = 'tm_theme';
  
  readonly currentTheme = signal<Theme>(this.getStoredTheme());
  readonly isDark = signal<boolean>(false);

  constructor() {
    this.initializeTheme();
    
    // Watch for theme changes
    effect(() => {
      this.applyTheme(this.currentTheme());
    });
  }

  setTheme(theme: Theme): void {
    this.currentTheme.set(theme);
    localStorage.setItem(this.THEME_KEY, theme);
  }

  toggleTheme(): void {
    const current = this.currentTheme();
    const next = current === 'light' ? 'dark' : 'light';
    this.setTheme(next);
  }

  getThemeIcon(): string {
    const theme = this.currentTheme();
    switch (theme) {
      case 'light':
        return 'light_mode';
      case 'dark':
        return 'dark_mode';
      default:
        return 'light_mode';
    }
  }

  getThemeLabel(): string {
    const theme = this.currentTheme();
    switch (theme) {
      case 'light':
        return 'Light theme';
      case 'dark':
        return 'Dark theme';
      default:
        return 'Light theme';
    }
  }

  private getStoredTheme(): Theme {
    if (typeof localStorage === 'undefined') return 'light';
    
    const stored = localStorage.getItem(this.THEME_KEY) as Theme;
    
    // Migration: if user had 'auto' theme, convert to 'light'
    if (stored === 'auto' as any) {
      localStorage.setItem(this.THEME_KEY, 'light');
      return 'light';
    }
    
    return ['light', 'dark'].includes(stored) ? stored : 'light';
  }

  private initializeTheme(): void {
    this.updateDarkMode();
  }

  private applyTheme(theme: Theme): void {
    this.updateDarkMode();
    
    // Remove existing theme classes
    this.renderer.removeClass(this.document.body, 'light-theme');
    this.renderer.removeClass(this.document.body, 'dark-theme');
    
    // Add appropriate theme class
    if (this.isDark()) {
      this.renderer.addClass(this.document.body, 'dark-theme');
    } else {
      this.renderer.addClass(this.document.body, 'light-theme');
    }
  }

  private updateDarkMode(): void {
    const theme = this.currentTheme();
    const isDark = theme === 'dark';
    this.isDark.set(isDark);
  }
}
