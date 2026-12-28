import { Component, inject } from '@angular/core';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltip } from '@angular/material/tooltip';
import { ThemeService, Theme } from '../../../core/services/theme.service';

@Component({
  selector: 'app-theme-toggle',
  standalone: true,
  imports: [
    MatIconButton,
    MatIcon,
    MatMenuModule,
    MatTooltip
  ],
  template: `
    <button 
      mat-icon-button
      [matMenuTriggerFor]="themeMenu"
      [matTooltip]="themeService.getThemeLabel()"
      matTooltipPosition="below"
      class="theme-toggle"
    >
      <mat-icon>{{ themeService.getThemeIcon() }}</mat-icon>
    </button>

    <mat-menu #themeMenu="matMenu" class="theme-menu">
      <button 
        mat-menu-item 
        (click)="setTheme('light')"
        [class.active]="themeService.currentTheme() === 'light'"
      >
        <mat-icon>light_mode</mat-icon>
        <span>Light theme</span>
      </button>
      
      <button 
        mat-menu-item 
        (click)="setTheme('dark')"
        [class.active]="themeService.currentTheme() === 'dark'"
      >
        <mat-icon>dark_mode</mat-icon>
        <span>Dark theme</span>
      </button>
    </mat-menu>
  `,
  styles: [`
    .theme-toggle {
      transition: all 0.3s ease;
    }

    .theme-toggle:hover {
      background-color: rgba(0, 0, 0, 0.04);
    }

    :host-context(.dark-theme) .theme-toggle:hover {
      background-color: rgba(255, 255, 255, 0.04);
    }

    .theme-menu .mat-mdc-menu-item {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .theme-menu .mat-mdc-menu-item.active {
      background-color: rgba(25, 118, 210, 0.08);
      color: #1976d2;
    }

    .theme-menu .mat-mdc-menu-item.active mat-icon {
      color: #1976d2;
    }

    :host-context(.dark-theme) .theme-menu .mat-mdc-menu-item.active {
      background-color: rgba(144, 202, 249, 0.08);
      color: #90caf9;
    }

    :host-context(.dark-theme) .theme-menu .mat-mdc-menu-item.active mat-icon {
      color: #90caf9;
    }
  `]
})
export class ThemeToggleComponent {
  protected readonly themeService = inject(ThemeService);

  setTheme(theme: Theme): void {
    this.themeService.setTheme(theme);
  }
}
