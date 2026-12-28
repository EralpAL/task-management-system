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

  confirmDelete(itemName: string, itemType: string = 'öğe'): Observable<boolean> {
    const dialogRef = this.openConfirmationDialog({
      title: `${itemType} Sil`,
      message: `"${itemName}" ${itemType.toLowerCase()}ini silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.`,
      confirmText: 'Sil',
      cancelText: 'İptal',
      type: 'danger',
      icon: 'delete_forever'
    });

    return dialogRef.afterClosed();
  }

  confirmAction(title: string, message: string, confirmText: string = 'Onayla'): Observable<boolean> {
    const dialogRef = this.openConfirmationDialog({
      title,
      message,
      confirmText,
      cancelText: 'İptal',
      type: 'warning',
      icon: 'warning'
    });

    return dialogRef.afterClosed();
  }

  showInfo(title: string, message: string): Observable<boolean> {
    const dialogRef = this.openConfirmationDialog({
      title,
      message,
      confirmText: 'Tamam',
      cancelText: '',
      type: 'info',
      icon: 'info'
    });

    return dialogRef.afterClosed();
  }
}
