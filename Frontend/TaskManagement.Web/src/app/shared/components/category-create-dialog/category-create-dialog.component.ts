import { Component, inject } from '@angular/core';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { CreateCategoryDto } from '../../../core/models/category.models';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-category-create-dialog',
  standalone: true,
  imports: [MatDialogModule, MatFormFieldModule, MatInputModule, MatButton, MatIcon, FormsModule],
  template: `
    <div class="category-create-dialog">
      <div class="dialog-header">
        <mat-icon class="dialog-icon">category</mat-icon>
        <h2 mat-dialog-title>New category</h2>
      </div>

      <div mat-dialog-content class="dialog-content">
        <form (ngSubmit)="onCreate()">
          <mat-form-field appearance="fill" class="full-width">
            <mat-label>Category name</mat-label>
            <input matInput [(ngModel)]="name" name="name" placeholder="e.g. Design">
          </mat-form-field>



          <mat-form-field appearance="fill" class="full-width">
            <mat-label>Description (optional)</mat-label>
            <textarea matInput rows="3" [(ngModel)]="description" name="description"></textarea>
          </mat-form-field>
        </form>
      </div>

      <div mat-dialog-actions class="dialog-actions">
        <button mat-button type="button" (click)="onCancel()">Cancel</button>
        <button mat-raised-button color="primary" type="button" (click)="onCreate()" [disabled]="!canCreate()">Create</button>
      </div>
    </div>
  `,
  styles: [`
    .category-create-dialog { min-width: 320px; max-width: 520px; }
    .dialog-header { display: flex; align-items: center; gap: 12px; padding: 24px 24px 16px 24px; border-bottom: 1px solid #e0e0e0; margin-bottom: 16px; }
    .dialog-icon { font-size: 28px; width: 28px; height: 28px; color: #1976d2; }
    .dialog-content { padding: 0 24px; }
    .full-width { width: 100%; }

    .dialog-actions { display: flex; justify-content: flex-end; gap: 12px; padding: 16px 24px 24px 24px; border-top: 1px solid #e0e0e0; margin-top: 16px; }
  `]
})
export class CategoryCreateDialogComponent {
  private readonly dialogRef = inject(MatDialogRef<CategoryCreateDialogComponent, CreateCategoryDto | undefined>);

  name: string = '';
  color: string = '#1976d2';
  description: string = '';

  canCreate(): boolean {
    return this.name.trim().length > 0;
  }

  onCreate(): void {
    if (!this.canCreate()) {
      return;
    }
    const trimmedDesc = (this.description ?? '').trim();
    const dto: CreateCategoryDto = {
      name: this.name.trim(),
      color: this.color
    };
    if (trimmedDesc) {
      dto.description = trimmedDesc;
    }
    this.dialogRef.close(dto);
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
