import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';

export interface ConfirmationDialogData {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
  icon?: string;
}

@Component({
  selector: 'app-confirmation-dialog',
  standalone: true,
  imports: [MatDialogModule, MatButton, MatIcon],
  template: `
    <div class="confirmation-dialog">
      <div class="dialog-header" [class]="'dialog-' + (data.type || 'info')">
        @if (data.icon) {
          <mat-icon class="dialog-icon">{{ data.icon }}</mat-icon>
        }
        <h2 mat-dialog-title>{{ data.title }}</h2>
      </div>
      
      <div mat-dialog-content class="dialog-content">
        <p>{{ data.message }}</p>
      </div>
      
      <div mat-dialog-actions class="dialog-actions">
        <button 
          mat-button 
          (click)="onCancel()"
          class="cancel-button"
        >
          {{ data.cancelText || 'Cancel' }}
        </button>
        
        <button 
          mat-raised-button 
          [color]="getConfirmButtonColor()"
          (click)="onConfirm()"
          class="confirm-button"
        >
          {{ data.confirmText || 'Confirm' }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .confirmation-dialog {
      min-width: 320px;
      max-width: 500px;
    }

    .dialog-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 24px 24px 16px 24px;
      border-bottom: 1px solid #e0e0e0;
      margin-bottom: 16px;
    }

    .dialog-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
    }

    .dialog-danger .dialog-icon {
      color: #f44336;
    }

    .dialog-warning .dialog-icon {
      color: #ff9800;
    }

    .dialog-info .dialog-icon {
      color: #2196f3;
    }

    h2[mat-dialog-title] {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 500;
    }

    .dialog-content {
      padding: 0 24px;
      margin-bottom: 16px;
    }

    .dialog-content p {
      margin: 0;
      line-height: 1.5;
      color: #666;
    }

    .dialog-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      padding: 16px 24px 24px 24px;
      border-top: 1px solid #e0e0e0;
      margin-top: 16px;
    }

    .cancel-button {
      color: #666;
    }

    .confirm-button {
      min-width: 100px;
    }

    @media (max-width: 480px) {
      .confirmation-dialog {
        min-width: 280px;
      }

      .dialog-header {
        padding: 16px 16px 12px 16px;
      }

      .dialog-content {
        padding: 0 16px;
      }

      .dialog-actions {
        padding: 12px 16px 16px 16px;
        flex-direction: column-reverse;
      }

      .dialog-actions button {
        width: 100%;
        margin: 0;
      }
    }
  `]
})
export class ConfirmationDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ConfirmationDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmationDialogData
  ) {}

  onConfirm(): void {
    this.dialogRef.close(true);
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }

  getConfirmButtonColor(): 'primary' | 'accent' | 'warn' {
    switch (this.data.type) {
      case 'danger':
        return 'warn';
      case 'warning':
        return 'accent';
      case 'info':
      default:
        return 'primary';
    }
  }
}
