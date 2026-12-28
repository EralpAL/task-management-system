import { Injectable, inject } from '@angular/core';
import { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';

export interface NotificationConfig {
  message: string;
  action?: string;
  duration?: number;
  type?: 'success' | 'error' | 'warning' | 'info';
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly snackBar = inject(MatSnackBar);

  private readonly defaultConfig: MatSnackBarConfig = {
    duration: 4000,
    horizontalPosition: 'right',
    verticalPosition: 'top',
  };

  showSuccess(message: string, action?: string, duration?: number): void {
    this.show({
      message,
      action,
      duration,
      type: 'success'
    });
  }

  showError(message: string, action?: string, duration?: number): void {
    this.show({
      message,
      action,
      duration: duration || 6000, // Error messages stay longer
      type: 'error'
    });
  }

  showWarning(message: string, action?: string, duration?: number): void {
    this.show({
      message,
      action,
      duration,
      type: 'warning'
    });
  }

  showInfo(message: string, action?: string, duration?: number): void {
    this.show({
      message,
      action,
      duration,
      type: 'info'
    });
  }

  private show(config: NotificationConfig): void {
    const snackBarConfig: MatSnackBarConfig = {
      ...this.defaultConfig,
      duration: config.duration || this.defaultConfig.duration,
      panelClass: this.getPanelClass(config.type || 'info')
    };

    this.snackBar.open(config.message, config.action || 'Close', snackBarConfig);
  }

  private getPanelClass(type: 'success' | 'error' | 'warning' | 'info'): string[] {
    const baseClasses = ['notification-snackbar'];
    
    switch (type) {
      case 'success':
        return [...baseClasses, 'notification-success'];
      case 'error':
        return [...baseClasses, 'notification-error'];
      case 'warning':
        return [...baseClasses, 'notification-warning'];
      case 'info':
      default:
        return [...baseClasses, 'notification-info'];
    }
  }

  dismiss(): void {
    this.snackBar.dismiss();
  }
}
