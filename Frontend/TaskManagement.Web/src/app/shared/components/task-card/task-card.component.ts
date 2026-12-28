import { Component, Input, Output, EventEmitter } from '@angular/core';
import { MatCard, MatCardContent, MatCardHeader, MatCardActions } from '@angular/material/card';
import { MatIcon } from '@angular/material/icon';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatChip } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { MatDivider } from '@angular/material/divider';
import { DatePipe } from '@angular/common';
import { TaskItem, TaskStatus, Priority } from '../../../core/models/task.models';
import { Category } from '../../../core/models/category.models';
import { CategoryChipComponent } from '../category-chip/category-chip.component';
import { TaskService } from '../../../core/services/task.service';

// PrimeNG 
import { FormsModule } from '@angular/forms';
import { SliderModule } from 'primeng/slider';
import { InputTextModule } from 'primeng/inputtext';

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [
    MatCard,
    MatCardContent,
    MatCardHeader,
    MatCardActions,
    MatIcon,
    MatButton,
    MatIconButton,
    MatChip,
    MatMenuModule,
    MatDivider,
    DatePipe,
    CategoryChipComponent,

    // 🔽 PrimeNG + Forms
    FormsModule,
    SliderModule,
    InputTextModule
  ],
  template: `
    <mat-card class="task-card" [class]="'priority-' + getPriorityClass(task.priority)">
      <mat-card-header>
        <div class="task-header">
          <div class="task-title-section">
            <h3 class="task-title">{{ task.title }}</h3>
            <div class="task-badges">
              <mat-chip class="priority-chip" [class]="'priority-' + getPriorityClass(task.priority)">
                <mat-icon>{{ getPriorityIcon(task.priority) }}</mat-icon>
                {{ getPriorityText(task.priority) }}
              </mat-chip>
              <mat-chip class="status-chip" [class]="'status-' + getStatusClass(task.status)">
                <mat-icon>{{ getStatusIcon(task.status) }}</mat-icon>
                {{ getStatusText(task.status) }}
              </mat-chip>
            </div>
          </div>
          
          <button mat-icon-button [matMenuTriggerFor]="taskMenu" class="task-menu-trigger">
            <mat-icon>more_vert</mat-icon>
          </button>
          
          <mat-menu #taskMenu="matMenu">
            <button mat-menu-item (click)="onEdit()">
              <mat-icon>edit</mat-icon>
              Düzenle
            </button>
            <button mat-menu-item (click)="onView()">
              <mat-icon>visibility</mat-icon>
              Görüntüle
            </button>
            <mat-divider></mat-divider>
            @if (task.status !== taskStatus.Completed) {
              <button mat-menu-item (click)="onMarkComplete()">
                <mat-icon>task_alt</mat-icon>
                Tamamla
              </button>
            }
            @if (task.status !== taskStatus.Canceled) {
              <button mat-menu-item (click)="onArchive()">
                <mat-icon>archive</mat-icon>
                Arşivle
              </button>
            }
            <mat-divider></mat-divider>
            <button mat-menu-item (click)="onDelete()" class="delete-action">
              <mat-icon>delete</mat-icon>
              Sil
            </button>
          </mat-menu>
        </div>
      </mat-card-header>

      <mat-card-content>
        @if (task.description) {
          <p class="task-description">{{ task.description }}</p>
        }

        <div class="task-meta">
          @if (task.dueDate) {
            <div class="due-date" [class]="getDueDateClass(task.dueDate)">
              <mat-icon>{{ getDueDateIcon(task.dueDate) }}</mat-icon>
              <span>{{ task.dueDate | date:'dd MMM yyyy' }}</span>
              <span class="due-date-label">{{ getDueDateLabel(task.dueDate) }}</span>
            </div>
          }

          @if (task.categoryId && category) {
            <div class="category-section">
              <app-category-chip [category]="category" />
            </div>
          } @else if (task.categoryId) {
            <div class="category-section">
              <app-category-chip [categoryName]="getCategoryName(task.categoryId)" />
            </div>
          }
        </div>

        <!-- 🔽 İLERLEME: Input + Slider (PrimeNG) -->
        <div class="progress-block">
          <label class="progress-label">İlerleme: {{ task.progress || 0 }}%</label>
          <div class="progress-controls">
            <input type="text" pInputText [(ngModel)]="task.progress" (ngModelChange)="emitProgress()" class="progress-input" placeholder="0-100" />
            <p-slider
              [(ngModel)]="task.progress"
              (ngModelChange)="emitProgress()"
              [step]="25"
              [min]="0"
              [max]="100"
              class="progress-slider">
            </p-slider>
          </div>
        </div>
      </mat-card-content>

      <mat-card-actions>
        <div class="card-actions">
          <div class="action-buttons">
            <button mat-button color="primary" (click)="onView()">
              <mat-icon>visibility</mat-icon>
              Görüntüle
            </button>
            <button mat-button (click)="onEdit()">
              <mat-icon>edit</mat-icon>
              Düzenle
            </button>
          </div>
          
          <div class="timestamps">
            @if (task.createdAt) {
              <small class="created-date">
                Oluşturuldu: {{ task.createdAt | date:'dd/MM/yyyy' }}
              </small>
            }
          </div>
        </div>
      </mat-card-actions>
    </mat-card>
  `,
  styles: [`
    .task-card {
      margin-bottom: 16px;
      transition: all 0.3s ease;
      border-left: 4px solid transparent;
    }
    .task-card:hover { box-shadow: 0 4px 8px rgba(0,0,0,0.12); transform: translateY(-2px); }

    .task-card.priority-low { border-left-color: #4caf50; }
    .task-card.priority-medium { border-left-color: #ff9800; }
    .task-card.priority-high { border-left-color: #f44336; }
    .task-card.priority-critical { border-left-color: #d32f2f; background-color: #fff5f5; }

    .task-header { display: flex; justify-content: space-between; align-items: flex-start; width: 100%; }
    .task-title-section { flex: 1; }
    .task-title { margin: 0 0 8px 0; font-size: 1.2rem; font-weight: 500; line-height: 1.3; }

    .task-badges { display: flex; gap: 8px; flex-wrap: wrap; }
    .priority-chip, .status-chip { display: flex; align-items: center; gap: 4px; font-size: .75rem; height: 24px; }
    .priority-chip mat-icon, .status-chip mat-icon { font-size: 16px; width: 16px; height: 16px; }

    .priority-low { background:#e8f5e8; color:#2e7d32; }
    .priority-medium { background:#fff3e0; color:#f57c00; }
    .priority-high { background:#fce4ec; color:#c2185b; }
    .priority-critical { background:#ffebee; color:#d32f2f; }

    .status-todo { background:#e3f2fd; color:#1976d2; }
    .status-inprogress { background:#f3e5f5; color:#7b1fa2; }
    .status-done { background:#e8f5e8; color:#388e3c; }
    .status-archived { background:#f5f5f5; color:#616161; }

    .task-menu-trigger { opacity:.7; } .task-menu-trigger:hover { opacity:1; }
    .task-description { margin: 0 0 16px 0; color:#666; line-height:1.5; }

    .task-meta { display:flex; flex-direction:column; gap:12px; }
    .due-date { display:flex; align-items:center; gap:8px; font-size:.9rem; color:#666; }
    .due-date mat-icon { font-size:18px; width:18px; height:18px; }

    .category-section { display:flex; align-items:center; }

    .due-date.overdue { color:#f44336; background:rgba(244,67,54,.1); padding:4px 8px; border-radius:4px; border:1px solid rgba(244,67,54,.3); }
    .due-date.due-soon { color:#ff9800; background:rgba(255,152,0,.1); padding:4px 8px; border-radius:4px; border:1px solid rgba(255,152,0,.3); }
    .due-date.due-today { color:#2196f3; background:rgba(33,150,243,.1); padding:4px 8px; border-radius:4px; border:1px solid rgba(33,150,243,.3); }
    .due-date-label { font-size:.75rem; font-weight:500; margin-left:8px; padding:2px 6px; border-radius:8px; background:rgba(255,255,255,.8); }

    .card-actions { display:flex; justify-content:space-between; align-items:center; width:100%; }
    .action-buttons { display:flex; gap:8px; }
    .action-buttons button { display:flex; align-items:center; gap:4px; }
    .action-buttons mat-icon { font-size:18px; width:18px; height:18px; }

    .timestamps { display:flex; flex-direction:column; align-items:flex-end; }
    .created-date { color:#999; font-size:.75rem; }
    .delete-action { color:#f44336 !important; }

    /* 🔽 Progress alanı */
    .progress-block { 
      margin-top: 16px; 
      padding: 12px; 
      background: #f8f9fa; 
      border-radius: 8px; 
      border: 1px solid #e9ecef;
    }
    .progress-label { 
      display: block; 
      font-size: 0.9rem; 
      color: #495057; 
      margin-bottom: 8px; 
      font-weight: 500;
    }
    .progress-controls {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .progress-input { 
      width: 60px; 
      text-align: center; 
      margin-right: 10px; 
      padding: 4px 8px;
      border: 1px solid #ced4da;
      border-radius: 4px;
      background: white;
    }
    .progress-slider { 
      flex: 1;
      min-width: 150px;
    }
    
    /* PrimeNG Slider Override */
    :host ::ng-deep .p-slider {
      height: 8px;
    }
    :host ::ng-deep .p-slider .p-slider-handle {
      width: 20px;
      height: 20px;
      background: #007bff;
      border: 2px solid #fff;
      box-shadow: 0 2px 4px rgba(0,0,0,0.2);
    }
    :host ::ng-deep .p-slider .p-slider-range {
      background: #007bff;
    }
    :host ::ng-deep .p-slider .p-slider-track {
      background: #e9ecef;
      border-radius: 4px;
    }

    @media (max-width: 768px) {
      .task-header { flex-direction: column; gap: 8px; }
      .card-actions { flex-direction: column; align-items: flex-start; gap: 8px; }
      .timestamps { align-items: flex-start; }
    }
  `]
})
export class TaskCardComponent {
  @Input({ required: true }) task!: TaskItem;
  @Input() category?: Category;
  @Input() categoryName?: string;

  @Output() edit = new EventEmitter<TaskItem>();
  @Output() view = new EventEmitter<TaskItem>();
  @Output() delete = new EventEmitter<TaskItem>();
  @Output() markComplete = new EventEmitter<TaskItem>();
  @Output() archive = new EventEmitter<TaskItem>();

  // 🔽 ilerleme değiştiğinde üst component'e haber vermek istersen
  @Output() progressChange = new EventEmitter<{ id: string | number; progress: number }>();

  protected readonly taskStatus = TaskStatus;

  constructor(private taskService: TaskService) {}

  ngOnInit() {
    // task.progress yoksa varsayılan 0 yap
    // @ts-ignore
    if (this.task && (this.task.progress === undefined || this.task.progress === null)) {
      // @ts-ignore
      this.task.progress = 0;
    }
    
    // Local storage'dan progress değerini yükle
    this.loadProgressFromStorage();
  }

  private loadProgressFromStorage() {
    const taskId = (this.task as any).id ?? (this.task as any)._id;
    if (taskId) {
      const storedProgress = localStorage.getItem(`task_progress_${taskId}`);
      if (storedProgress !== null) {
        const progress = parseInt(storedProgress, 10);
        if (!isNaN(progress) && progress >= 0 && progress <= 100) {
          (this.task as any).progress = progress;
        }
      }
    }
  }

  private saveProgressToStorage(progress: number) {
    const taskId = (this.task as any).id ?? (this.task as any)._id;
    if (taskId) {
      localStorage.setItem(`task_progress_${taskId}`, progress.toString());
    }
  }

  emitProgress() {
    const progress = (this.task as any).progress ?? 0;
    const taskId = (this.task as any).id ?? (this.task as any)._id;
    
    // Backend'e kaydet
    this.taskService.updateProgress(taskId, progress).subscribe({
      next: (updatedTask) => {
        console.log('✅ Progress saved to backend:', updatedTask);
        // Üst component'e de haber ver
        this.progressChange.emit({ id: taskId, progress: progress });
        // Local storage'a kaydet
        this.saveProgressToStorage(progress);
      },
      error: (error) => {
        console.error('❌ Failed to save progress:', error);
        // Hata durumunda da üst component'e haber ver
        this.progressChange.emit({ id: taskId, progress: progress });
        // Local storage'a kaydet
        this.saveProgressToStorage(progress);
      }
    });
  }

  onEdit(): void { this.edit.emit(this.task); }
  onView(): void { this.view.emit(this.task); }
  onDelete(): void { this.delete.emit(this.task); }
  onMarkComplete(): void { this.markComplete.emit(this.task); }
  onArchive(): void { this.archive.emit(this.task); }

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
    const statusMap = {
      [TaskStatus.Pending]: 'Beklemede',
      [TaskStatus.InProgress]: 'Devam Ediyor',
      [TaskStatus.Completed]: 'Tamamlandı',
      [TaskStatus.Canceled]: 'İptal Edildi'
    };
    return statusMap[status] || 'Bilinmeyen';
  }

  getDueDateClass(dueDate: string): string {
    const due = new Date(dueDate);
    const now = new Date();
    const diffTime = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 'overdue';
    if (diffDays === 0) return 'due-today';
    if (diffDays <= 3) return 'due-soon';
    return '';
  }

  getDueDateIcon(dueDate: string): string {
    const due = new Date(dueDate);
    const now = new Date();
    const diffTime = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 'warning';
    if (diffDays === 0) return 'today';
    if (diffDays <= 3) return 'schedule';
    return 'event';
  }

  getPriorityClass(priority: Priority): string {
    const classes = {
      [Priority.Low]: 'low',
      [Priority.Normal]: 'normal',
      [Priority.High]: 'high',
      [Priority.Urgent]: 'urgent',
      [Priority.Critical]: 'critical'
    };
    return classes[priority] || 'normal';
  }

  getPriorityText(priority: Priority): string {
    const texts = {
      [Priority.Low]: 'Düşük',
      [Priority.Normal]: 'Normal',
      [Priority.High]: 'Yüksek',
      [Priority.Urgent]: 'Acil',
      [Priority.Critical]: 'Kritik'
    };
    return texts[priority] || 'Normal';
  }

  getStatusClass(status: TaskStatus): string {
    const classes = {
      [TaskStatus.Pending]: 'todo',
      [TaskStatus.InProgress]: 'inprogress',
      [TaskStatus.Completed]: 'done',
      [TaskStatus.Canceled]: 'archived'
    };
    return classes[status] || 'todo';
  }

  getDueDateLabel(dueDate: string): string {
    const due = new Date(dueDate);
    const now = new Date();
    const diffTime = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 'Gecikmiş';
    if (diffDays === 0) return 'Bugün';
    if (diffDays === 1) return 'Yarın';
    if (diffDays <= 3) return `${diffDays} gün kaldı`;
    return `${diffDays} gün kaldı`;
  }

  getCategoryName(categoryId: string): string {
    return this.categoryName || 'Kategori Yok';
  }
}

