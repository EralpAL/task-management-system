import { Injectable, inject } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { ConfirmationDialogComponent, ConfirmationDialogData } from '../../shared/components/confirmation-dialog/confirmation-dialog.component';

@Injectable({ providedIn: 'root' })
export class DialogService {
  private readonly dialog = inject(MatDialog);

  openConfirmationDialog(data: ConfirmationDialogData): MatDialogRef<ConfirmationDialogComponent> {
    return this.dialog.open(ConfirmationDialogComponent, {
      width: '400px',
      maxWidth: '90vw',
      data,
      disableClose: false,
      autoFocus: true,
      restoreFocus: true
    });
  }

  confirmDelete(itemName: string, itemType: string = 'item'): Observable<boolean> {
    const dialogRef = this.openConfirmationDialog({
      title: `Delete ${itemType}`,
      message: `Delete “${itemName}”? You cannot undo this action.`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      type: 'danger',
      icon: 'delete_forever'
    });

    return dialogRef.afterClosed();
  }

  confirmAction(title: string, message: string, confirmText: string = 'Confirm'): Observable<boolean> {
    const dialogRef = this.openConfirmationDialog({
      title,
      message,
      confirmText,
      cancelText: 'Cancel',
      type: 'warning',
      icon: 'warning'
    });

    return dialogRef.afterClosed();
  }

  showInfo(title: string, message: string): Observable<boolean> {
    const dialogRef = this.openConfirmationDialog({
      title,
      message,
      confirmText: 'OK',
      cancelText: '',
      type: 'info',
      icon: 'info'
    });

    return dialogRef.afterClosed();
  }
}
