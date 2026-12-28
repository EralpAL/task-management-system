import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { MatCard, MatCardContent, MatCardHeader, MatCardActions } from '@angular/material/card';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatChip } from '@angular/material/chips';
import { MatDivider } from '@angular/material/divider';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';

import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';
import { TaskService } from '../../core/services/task.service';
import { CategoryService } from '../../core/services/category.service';
import { NotificationService } from '../../core/services/notification.service';
import { TaskItem, TaskStatus, Priority } from '../../core/models/task.models';
import { Category } from '../../core/models/category.models';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-task-detail',
  standalone: true,
     imports: [
     DatePipe,
     MatCard,
     MatCardContent,
     MatCardHeader,
     MatCardActions,
     MatButton,
     MatIconButton,
     MatIcon,
     MatChip,
     MatDivider,
                  MatMenu,
       MatMenuItem,
       MatMenuTrigger,
      LoadingSpinnerComponent,
      ReactiveFormsModule,
   ],
  template: `
    <div class="task-detail-container">
      @if (loading()) {
        <div class="loading-container">
          <app-loading-spinner [size]="60" [height]="300" />
        </div>
      } @else if (task()) {
        <mat-card class="task-detail-card">
          <mat-card-header>
            <div class="task-header">
              <div class="header-left">
                <button mat-icon-button (click)="goBack()" class="back-button">
                  <mat-icon>arrow_back</mat-icon>
                </button>
                <div class="task-title-section">
                  <h1 class="task-title">{{ task()!.title }}</h1>
                  <div class="task-badges">
                    <mat-chip class="priority-chip" [class]="'priority-' + getPriorityClass(task()!.priority)">
                      <mat-icon>{{ getPriorityIcon(task()!.priority) }}</mat-icon>
                      {{ getPriorityText(task()!.priority) }}
                    </mat-chip>
                    <mat-chip class="status-chip" [class]="'status-' + getStatusClass(task()!.status)">
                      <mat-icon>{{ getStatusIcon(task()!.status) }}</mat-icon>
                      {{ getStatusText(task()!.status) }}
                    </mat-chip>
                  </div>
                </div>
              </div>
              
              <button mat-icon-button [matMenuTriggerFor]="taskMenu" class="menu-trigger">
                <mat-icon>more_vert</mat-icon>
              </button>
              
              <mat-menu #taskMenu="matMenu">
                <button mat-menu-item (click)="editTask()">
                  <mat-icon>edit</mat-icon>
                  Düzenle
                </button>
                <mat-divider></mat-divider>
                @if (task()!.status !== taskStatus.Completed) {
                  <button mat-menu-item (click)="markComplete()">
                    <mat-icon>task_alt</mat-icon>
                    Tamamla
                  </button>
                }
                @if (task()!.status !== taskStatus.Canceled) {
                  <button mat-menu-item (click)="archiveTask()">
                    <mat-icon>archive</mat-icon>
                    Arşivle
                  </button>
                }
                <mat-divider></mat-divider>
                <button mat-menu-item (click)="deleteTask()" class="delete-action">
                  <mat-icon>delete</mat-icon>
                  Sil
                </button>
              </mat-menu>
            </div>
          </mat-card-header>

          <mat-card-content>
            <div class="task-content">
              @if (task()!.description) {
                <div class="description-section">
                  <h3>Açıklama</h3>
                  <p class="task-description">{{ task()!.description }}</p>
                </div>
              }

              <div class="task-details">
                <div class="detail-grid">
                  <div class="detail-item">
                    <div class="detail-label">
                      <mat-icon>schedule</mat-icon>
                      Oluşturulma Tarihi
                    </div>
                    <div class="detail-value">
                      {{ task()!.createdAt | date:'dd MMMM yyyy, HH:mm' }}
                    </div>
                  </div>

                  @if (task()!.dueDate) {
                    <div class="detail-item">
                      <div class="detail-label">
                        <mat-icon>event</mat-icon>
                        Bitiş Tarihi
                      </div>
                      <div class="detail-value" [class]="getDueDateClass(task()!.dueDate!)">
                        {{ task()!.dueDate | date:'dd MMMM yyyy' }}
                        @if (getDueDateStatus(task()!.dueDate!)) {
                          <span class="due-status">{{ getDueDateStatus(task()!.dueDate!) }}</span>
                        }
                      </div>
                    </div>
                  }

                  @if (task()!.categoryId) {
                    <div class="detail-item">
                      <div class="detail-label">
                        <mat-icon>category</mat-icon>
                        Kategori
                      </div>
                      <div class="detail-value">
                        {{ getCategoryName(task()!.categoryId!) }}
                      </div>
                    </div>
                  }

                  @if (task()!.assigneeId) {
                    <div class="detail-item">
                      <div class="detail-label">
                        <mat-icon>person</mat-icon>
                        Atanan Kişi
                      </div>
                      <div class="detail-value">
                        {{ getAssigneeName(task()!.assigneeId!) }}
                      </div>
                    </div>
                  }

                  @if (task()!.updatedAt && task()!.updatedAt !== task()!.createdAt) {
                    <div class="detail-item">
                      <div class="detail-label">
                        <mat-icon>update</mat-icon>
                        Son Güncelleme
                      </div>
                      <div class="detail-value">
                        {{ task()!.updatedAt | date:'dd MMMM yyyy, HH:mm' }}
                      </div>
                    </div>
                  }
                </div>
              </div>
              
            </div>
          </mat-card-content>

          <mat-card-actions>
            <div class="task-actions">
              <div class="primary-actions">
                <button mat-raised-button color="primary" (click)="editTask()">
                  <mat-icon>edit</mat-icon>
                  Düzenle
                </button>
                
                @if (task()!.status !== taskStatus.Completed) {
                  <button mat-raised-button color="accent" (click)="markComplete()">
                    <mat-icon>task_alt</mat-icon>
                    Tamamla
                  </button>
                }
              </div>
              
              <div class="secondary-actions">
                <button mat-button (click)="goBack()">
                  <mat-icon>arrow_back</mat-icon>
                  Geri Dön
                </button>
              </div>
            </div>
          </mat-card-actions>
        </mat-card>
      } @else {
        <div class="error-state">
          <mat-card>
            <mat-card-content>
              <div class="error-content">
                <mat-icon class="error-icon">error_outline</mat-icon>
                <h2>Görev Bulunamadı</h2>
                <p>Aradığınız görev mevcut değil veya silinmiş olabilir.</p>
                <button mat-raised-button color="primary" (click)="goBack()">
                  <mat-icon>arrow_back</mat-icon>
                  Görevlere Dön
                </button>
              </div>
            </mat-card-content>
          </mat-card>
        </div>
      }
    </div>
  `,
  styles: [`
    .task-detail-container {
      max-width: 900px;
      margin: 0 auto;
      padding: 20px;
    }

    .loading-container {
      display: flex;
      justify-content: center;
      align-items: center;
    }

    .task-detail-card {
      box-shadow: 0 4px 8px rgba(0,0,0,0.12);
    }

    .task-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      width: 100%;
      gap: 16px;
    }

    .header-left {
      display: flex;
      align-items: flex-start;
      gap: 16px;
      flex: 1;
    }

    .back-button {
      margin-top: 4px;
    }

    .task-title-section {
      flex: 1;
    }

    .task-title {
      margin: 0 0 12px 0;
      font-size: 1.8rem;
      font-weight: 500;
      line-height: 1.3;
      color: #333;
    }

    .task-badges {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }

    .priority-chip, .status-chip {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.85rem;
      height: 28px;
    }

    .priority-chip mat-icon, .status-chip mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .priority-low { background-color: #e8f5e8; color: #2e7d32; }
    .priority-medium { background-color: #fff3e0; color: #f57c00; }
    .priority-high { background-color: #fce4ec; color: #c2185b; }
    .priority-critical { background-color: #ffebee; color: #d32f2f; }

    .status-todo { background-color: #e3f2fd; color: #1976d2; }
    .status-inprogress { background-color: #f3e5f5; color: #7b1fa2; }
    .status-done { background-color: #e8f5e8; color: #388e3c; }
    .status-archived { background-color: #f5f5f5; color: #616161; }

    .menu-trigger {
      opacity: 0.7;
    }

    .menu-trigger:hover {
      opacity: 1;
    }

    .task-content {
      padding: 8px 0;
    }

    .description-section {
      margin-bottom: 32px;
    }

    .description-section h3 {
      margin: 0 0 12px 0;
      font-size: 1.2rem;
      font-weight: 500;
      color: #333;
    }

    .task-description {
      margin: 0;
      line-height: 1.6;
      color: #666;
      white-space: pre-wrap;
    }

    .task-details {
      margin-bottom: 32px;
    }

    .detail-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 20px;
    }

    .detail-item {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .detail-label {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 500;
      color: #666;
      font-size: 0.9rem;
    }

    .detail-label mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .detail-value {
      color: #333;
      font-size: 1rem;
    }

    .detail-value.overdue {
      color: #f44336;
    }

    .detail-value.due-soon {
      color: #ff9800;
    }

         .due-status {
       font-size: 0.8rem;
       font-weight: 500;
       margin-left: 8px;
       padding: 2px 6px;
       border-radius: 10px;
       background-color: currentColor;
       color: white;
     }

    .task-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      width: 100%;
    }

    .primary-actions {
      display: flex;
      gap: 12px;
    }

    .primary-actions button {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .secondary-actions button {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .error-state {
      display: flex;
      justify-content: center;
      margin-top: 40px;
    }

    .error-content {
      text-align: center;
      padding: 40px;
    }

    .error-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      color: #f44336;
      margin-bottom: 16px;
    }

    .error-content h2 {
      margin-bottom: 16px;
      color: #333;
    }

    .error-content p {
      margin-bottom: 24px;
      color: #666;
    }

    .delete-action {
      color: #f44336 !important;
    }

    @media (max-width: 768px) {
      .task-detail-container {
        padding: 16px;
      }

      .task-header {
        flex-direction: column;
        gap: 12px;
      }

      .header-left {
        width: 100%;
      }

      .detail-grid {
        grid-template-columns: 1fr;
        gap: 16px;
      }

      .task-actions {
        flex-direction: column;
        gap: 12px;
        align-items: stretch;
      }

      .primary-actions {
        width: 100%;
        justify-content: center;
      }

      .secondary-actions {
        width: 100%;
        justify-content: center;
      }
    }
  `]
})
export class TaskDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly taskService = inject(TaskService);
  private readonly categoryService = inject(CategoryService);
  private readonly notificationService = inject(NotificationService);

  protected readonly loading = signal(false);
  protected readonly task = signal<TaskItem | null>(null);
  protected readonly categories = signal<Category[]>([]);
  protected readonly taskStatus = TaskStatus;

  private taskId: string | null = null;
  private readonly destroy$ = new Subject<void>();

  ngOnInit(): void {
    this.taskId = this.route.snapshot.paramMap.get('id');
    if (this.taskId) {
      this.loadTask();
    }
    this.loadCategories();
  }

     private loadTask(): void {
     if (!this.taskId) return;

     this.loading.set(true);
           this.taskService.getById(this.taskId).subscribe({
        next: (t) => {
          this.task.set(t);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
        }
      });
   }

  editTask(): void {
    if (this.taskId) {
      this.router.navigate(['/tasks', this.taskId, 'edit']);
    }
  }

  markComplete(): void {
    const currentTask = this.task();
    if (currentTask) {
      this.taskService.updateStatus(currentTask.id, TaskStatus.Completed).subscribe({
        next: (updated) => this.task.set(updated),
        error: () => {}
      });
    }
  }

     archiveTask(): void {
     const currentTask = this.task();
     if (currentTask) {
       this.taskService.updateStatus(currentTask.id, TaskStatus.Canceled).subscribe({
         next: (updated) => this.task.set(updated),
         error: () => {}
       });
     }
   }

          deleteTask(): void {
    const currentTask = this.task();
    if (currentTask && confirm(`"${currentTask.title}" görevini silmek istediğinizden emin misiniz?`)) {
      this.taskService.remove(currentTask.id).subscribe({
        next: () => this.router.navigate(['/tasks']),
        error: () => {}
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/tasks']);
  }

  getPriorityIcon(priority: Priority): string {
    const icons = {
      [Priority.Low]: 'keyboard_arrow_down',
      [Priority.Normal]: 'remove',
      [Priority.High]: 'keyboard_arrow_up',
      [Priority.Urgent]: 'warning',
      [Priority.Critical]: 'priority_high'
    };
    return icons[priority] || 'remove';
  }

  getPriorityText(priority: Priority): string {
    const texts = {
      [Priority.Low]: 'Düşük',
      [Priority.Normal]: 'Normal',
      [Priority.High]: 'Yüksek',
      [Priority.Urgent]: 'Acil',
      [Priority.Critical]: 'Kritik'
    };
    return texts[priority] || 'Orta';
  }

  getStatusIcon(status: TaskStatus): string {
    const icons = {
      [TaskStatus.Pending]: 'radio_button_unchecked',
      [TaskStatus.InProgress]: 'hourglass_empty',
      [TaskStatus.Completed]: 'task_alt',
      [TaskStatus.Canceled]: 'cancel'
    };
    return icons[status] || 'radio_button_unchecked';
  }

  getStatusText(status: TaskStatus): string {
    const texts = {
      [TaskStatus.Pending]: 'Beklemede',
      [TaskStatus.InProgress]: 'Devam Ediyor',
      [TaskStatus.Completed]: 'Tamamlandı',
      [TaskStatus.Canceled]: 'İptal Edildi',

    };
    return texts[status] || 'Bilinmeyen';
  }

  getDueDateClass(dueDate: string): string {
    const due = new Date(dueDate);
    const now = new Date();
    const diffTime = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 'overdue';
    if (diffDays <= 3) return 'due-soon';
    return '';
  }

  getDueDateStatus(dueDate: string): string {
    const due = new Date(dueDate);
    const now = new Date();
    const diffTime = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 'Gecikmiş';
    if (diffDays === 0) return 'Bugün';
    if (diffDays === 1) return 'Yarın';
    if (diffDays <= 3) return 'Yaklaşıyor';
    return '';
  }

  private loadCategories(): void {
    this.categoryService.getAll().subscribe({
      next: (categories) => this.categories.set(categories ?? []),
      error: () => this.categories.set([])
    });
  }

  getCategoryName(categoryId: string): string {
    const category = this.categories().find(c => c.id === categoryId);
    return category?.name || categoryId;
  }

  getAssigneeName(assigneeId: string): string { return assigneeId; }

  getPriorityClass(priority: Priority): string {
    const classes = {
      [Priority.Low]: 'low',
      [Priority.Normal]: 'medium',
      [Priority.High]: 'high',
      [Priority.Urgent]: 'urgent',
      [Priority.Critical]: 'critical'
    };
    return classes[priority] || 'medium';
  }

     getStatusClass(status: TaskStatus): string {
     const classes = {
       [TaskStatus.Pending]: 'pending',
       [TaskStatus.InProgress]: 'inprogress',
       [TaskStatus.Completed]: 'completed',
       [TaskStatus.Canceled]: 'canceled',

     };
     return classes[status] || 'pending';
   }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
