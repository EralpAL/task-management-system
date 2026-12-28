import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCard, MatCardContent, MatCardHeader, MatCardActions } from '@angular/material/card';
import { MatFormField, MatLabel, MatError } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatSelect, MatOption } from '@angular/material/select';
// Removed datepicker imports as due date field is removed in create mode
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';
import { TaskService } from '../../core/services/task.service';
import { CategoryService } from '../../core/services/category.service';
import { NotificationService } from '../../core/services/notification.service';
import { Priority, TaskStatus, CreateTaskDto, UpdateTaskDto } from '../../core/models/task.models';
import { firstValueFrom } from 'rxjs';
import { Category, DEFAULT_CATEGORY_COLORS } from '../../core/models/category.models';
import { ErrorHandlerService } from '../../core/services/error-handler.service';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCard,
    MatCardContent,
    MatCardHeader,
    MatCardActions,
    MatFormField,
    MatLabel,
    MatError,
    MatInput,
    MatSelect,
    MatOption,
    MatButton,
    MatIcon,
    LoadingSpinnerComponent
  ],
  template: `
    <div class="task-form-container">
      <mat-card>
        <mat-card-header>
          <div class="form-header">
            <h1>{{ isEditMode() ? 'Görevi Düzenle' : 'Yeni Görev Oluştur' }}</h1>
            <button mat-icon-button (click)="goBack()">
              <mat-icon>close</mat-icon>
            </button>
          </div>
        </mat-card-header>

        <mat-card-content>
          @if (loading()) {
            <div class="loading-container">
              <app-loading-spinner [size]="40" [height]="120" />
            </div>
          } @else {
            <form [formGroup]="taskForm" (ngSubmit)="onSubmit()" novalidate>
              <div class="form-row">
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Görev Başlığı *</mat-label>
                  <input matInput formControlName="title" placeholder="Görev başlığını girin">
                  @if (taskForm.get('title')?.hasError('required')) {
                    <mat-error>Görev başlığı gereklidir</mat-error>
                  }
                  @if (taskForm.get('title')?.hasError('minlength')) {
                    <mat-error>Başlık en az 3 karakter olmalıdır</mat-error>
                  }
                </mat-form-field>
              </div>

              <div class="form-row">
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Açıklama</mat-label>
                  <textarea 
                    matInput 
                    formControlName="description" 
                    placeholder="Görev açıklamasını girin"
                    rows="4"
                  ></textarea>
                </mat-form-field>
              </div>

              <div class="form-row two-columns">
                <mat-form-field appearance="outline">
                  <mat-label>Öncelik</mat-label>
                  <mat-select formControlName="priority">
                    <mat-option [value]="1">
                      <div class="priority-option low">
                        <mat-icon>keyboard_arrow_down</mat-icon>
                        Düşük
                      </div>
                    </mat-option>
                    <mat-option [value]="2">
                      <div class="priority-option medium">
                        <mat-icon>remove</mat-icon>
                        Normal
                      </div>
                    </mat-option>
                    <mat-option [value]="3">
                      <div class="priority-option high">
                        <mat-icon>keyboard_arrow_up</mat-icon>
                        Yüksek
                      </div>
                    </mat-option>
                    <mat-option [value]="4">
                      <div class="priority-option urgent">
                        <mat-icon>warning</mat-icon>
                        Acil
                      </div>
                    </mat-option>
                    <mat-option [value]="5">
                      <div class="priority-option critical">
                        <mat-icon>priority_high</mat-icon>
                        Kritik
                      </div>
                    </mat-option>
                  </mat-select>
                </mat-form-field>

                @if (isEditMode()) {
                  <mat-form-field appearance="outline">
                    <mat-label>Durum</mat-label>
                    <mat-select formControlName="status">
                      <mat-option [value]="0">
                        <div class="status-option pending">
                          <mat-icon>radio_button_unchecked</mat-icon>
                          Beklemede
                        </div>
                      </mat-option>
                      <mat-option [value]="1">
                        <div class="status-option inprogress">
                          <mat-icon>hourglass_empty</mat-icon>
                          Devam Ediyor
                        </div>
                      </mat-option>
                      <mat-option [value]="2">
                        <div class="status-option completed">
                          <mat-icon>task_alt</mat-icon>
                          Tamamlandı
                        </div>
                      </mat-option>
                      <mat-option [value]="3">
                        <div class="status-option canceled">
                          <mat-icon>cancel</mat-icon>
                          İptal Edildi
                        </div>
                      </mat-option>
                    </mat-select>
                  </mat-form-field>
                }
              </div>

              <div class="form-row two-columns">
                <mat-form-field appearance="outline">
                  <mat-label>Kategori</mat-label>
                  <mat-select formControlName="categoryId">
                    <mat-option value="">Kategorisiz</mat-option>
                    @for (category of categories(); track category.id) {
                      <mat-option [value]="category.id">
                        {{ category.name }}
                      </mat-option>
                    }
                  </mat-select>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Bitiş tarihi</mat-label>
                  <input matInput type="date" formControlName="dueDate">
                </mat-form-field>
                <div>
                  <button mat-button type="button" (click)="quickAddCategory()">Yeni Kategori Ekle</button>
                </div>
              </div>

              @if (error()) {
                <div class="error-message">
                  <mat-icon>error</mat-icon>
                  {{ error() }}
                </div>
              }
            </form>
          }
        </mat-card-content>

        <mat-card-actions>
          <div class="form-actions">
            <button mat-button type="button" (click)="goBack()">
              İptal
            </button>
            <button 
              mat-raised-button 
              color="primary" 
              type="button"
              [disabled]="submitting()"
              (click)="onSubmit()"
            >
              @if (submitting()) {
                <ng-container>
                  <mat-icon>hourglass_empty</mat-icon>
                </ng-container>
                {{ isEditMode() ? 'Güncelleniyor...' : 'Oluşturuluyor...' }}
              } @else {
                <ng-container>
                  <mat-icon>{{ isEditMode() ? 'save' : 'add' }}</mat-icon>
                </ng-container>
                {{ isEditMode() ? 'Güncelle' : 'Oluştur' }}
              }
            </button>
          </div>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .task-form-container {
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
    }

    .form-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      width: 100%;
    }

    .form-header h1 {
      margin: 0;
      font-size: 1.5rem;
      font-weight: 400;
    }

    .loading-container {
      display: flex;
      justify-content: center;
      padding: 40px;
    }

    .form-row {
      margin-bottom: 20px;
    }

    .form-row.two-columns {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    .full-width {
      width: 100%;
    }

    .priority-option, .status-option {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .priority-option.low {
      color: #4caf50;
    }

    .priority-option.medium {
      color: #ff9800;
    }

    .priority-option.high {
      color: #f44336;
    }

    .priority-option.urgent {
      color: #ff5722;
    }

    .priority-option.critical {
      color: #d32f2f;
    }

    .status-option.pending {
      color: #1976d2;
    }

    .status-option.inprogress {
      color: #7b1fa2;
    }

    .status-option.completed {
      color: #388e3c;
    }

    .status-option.canceled {
      color: #f44336;
    }

    .error-message {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #f44336;
      background-color: #ffebee;
      padding: 12px;
      border-radius: 8px;
      margin-top: 16px;
      border: 1px solid rgba(244, 67, 54, 0.3);
      box-shadow: 0 2px 4px rgba(244, 67, 54, 0.1);
      transition: all 0.3s ease;
    }

    /* Dark theme enhancements */
    :host-context(.dark-theme) .task-form-container {
      background: linear-gradient(135deg, rgba(66, 153, 225, 0.02) 0%, rgba(66, 153, 225, 0.01) 100%);
    }

    :host-context(.dark-theme) .form-header h1 {
      background: linear-gradient(135deg, #f7fafc 0%, #e2e8f0 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    :host-context(.dark-theme) .priority-option,
    :host-context(.dark-theme) .status-option {
      padding: 4px 8px;
      border-radius: 6px;
      transition: all 0.3s ease;
    }

    :host-context(.dark-theme) .priority-option:hover,
    :host-context(.dark-theme) .status-option:hover {
      background-color: rgba(66, 153, 225, 0.1);
      transform: translateX(4px);
    }

    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      width: 100%;
    }

    .form-actions button {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    @media (max-width: 768px) {
      .task-form-container {
        padding: 16px;
      }

      .form-row.two-columns {
        grid-template-columns: 1fr;
        gap: 12px;
      }

      .form-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 8px;
      }

      .form-actions {
        flex-direction: column-reverse;
      }

      .form-actions button {
        width: 100%;
        justify-content: center;
      }
    }
  `]
})
export class TaskFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly taskService = inject(TaskService);
  private readonly categoryService = inject(CategoryService);
  private readonly notificationService = inject(NotificationService);
  private readonly errorHandler = inject(ErrorHandlerService);

  protected readonly loading = signal(false);
  protected readonly submitting = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly isEditMode = signal(false);
  protected readonly categories = signal<Category[]>([]);

  private taskId: string | null = null;

  taskForm = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    description: [''],
    priority: [Priority.Normal, Validators.required],
    status: [TaskStatus.Pending],
    dueDate: [''],
    categoryId: ['']
  });

  ngOnInit(): void {
    this.taskId = this.route.snapshot.paramMap.get('id');
    this.isEditMode.set(!!this.taskId);

    this.loadCategories();

    if (this.isEditMode()) {
      this.loadTask();
    }
  }

  private loadCategories(): void {
    this.categoryService.getAll().subscribe({
      next: (cats) => {
        const source = Array.isArray(cats) ? cats : [];
        this.categories.set(source);
      },
      error: (error) => {
        console.error('Categories error:', error);
        this.categories.set([]);
      }
    });
  }

  private loadTask(): void {
    if (!this.taskId) return;

    this.loading.set(true);
    this.taskService.getById(this.taskId).subscribe({
      next: (task) => {
        this.taskForm.patchValue({
          title: task.title,
          description: task.description || '',
          priority: task.priority,
          status: task.status,
          dueDate: task.dueDate?.slice(0, 10) || '',
          categoryId: task.categoryId || ''
        });
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  async onSubmit(): Promise<void> {
    
    if (this.submitting()) return;
    if (this.taskForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.submitting.set(true);
    this.error.set(null);

    try {
      const formValue = this.taskForm.getRawValue();

      const dueDate = formValue.dueDate ? formValue.dueDate + 'T00:00:00.000Z' : undefined;

      if (this.isEditMode()) {
        const updateDto: UpdateTaskDto = {
          Title: formValue.title,
          Description: formValue.description.trim(),
          Priority: formValue.priority,
          Status: formValue.status,
          DueDate: dueDate,
          ClearDueDate: !dueDate,
          ClearCategory: !formValue.categoryId,
          CategoryId: (formValue.categoryId || '').toString().trim() || undefined
        };

        await firstValueFrom(this.taskService.update(this.taskId!, updateDto));
        
        this.notificationService.showSuccess(
          'Görev başarıyla güncellendi.',
          'Tamam',
          3000
        );
      } else {
        // Create DTO matching backend CreateTaskItemDto structure
        const createDto: CreateTaskDto = {
          Title: formValue.title?.trim() || 'Untitled Task',
          Description: formValue.description?.trim() || undefined,
          Priority: Number(formValue.priority) || 2,
          Status: TaskStatus.Pending,
          DueDate: dueDate,
          CategoryId: formValue.categoryId?.trim() || undefined
        };
        await firstValueFrom(this.taskService.create(createDto));
        
        this.notificationService.showSuccess(
          'Yeni görev başarıyla oluşturuldu.',
          'Tamam',
          4000
        );
      }

      this.router.navigate(['/tasks']);

    } catch (error: any) {
      const errorMessage = this.errorHandler.handle(error);
      this.error.set(errorMessage);
      this.notificationService.showError(errorMessage, 'Tamam', 5000);
    } finally {
      this.submitting.set(false);
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.taskForm.controls).forEach(key => {
      const control = this.taskForm.get(key);
      control?.markAsTouched();
    });
  }



  goBack(): void {
    this.router.navigate(['/tasks']);
  }

  private isValidGuid(value: string): boolean {
    const guidRegex = /^(\{)?[0-9a-fA-F]{8}-([0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12}(\})?$/;
    return guidRegex.test(value);
  }

  async quickAddCategory(): Promise<void> {
    const name = prompt('Yeni kategori adı:');
    if (!name || !name.trim()) return;
    const color = DEFAULT_CATEGORY_COLORS[Math.floor(Math.random() * DEFAULT_CATEGORY_COLORS.length)];
    try {
      const created = await firstValueFrom(this.categoryService.create({ name: name.trim(), color }));
      const updated = [...this.categories(), created];
      this.categories.set(updated);
      this.taskForm.patchValue({ categoryId: created.id });
      this.notificationService.showSuccess('Kategori oluşturuldu.', 'Tamam', 2500);
    } catch (e) {
      this.notificationService.showError('Kategori oluşturulamadı.', 'Tamam', 4000);
    }
  }
}
