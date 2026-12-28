import { Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatCard, MatCardContent } from '@angular/material/card';
import { MatButton, MatIconButton, MatFabButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatSelect, MatOption } from '@angular/material/select';
// import { MatChip } from '@angular/material/chips';
import { FormsModule } from '@angular/forms';
import { TaskCardComponent } from '../../shared/components/task-card/task-card.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';
import { PaginationComponent, PaginationEvent } from '../../shared/components/pagination/pagination.component';
import { DragDropBoardComponent, StatusChangeEvent } from '../../shared/components/drag-drop-board/drag-drop-board.component';
import { TaskService } from '../../core/services/task.service';
import { CategoryService } from '../../core/services/category.service';
import { NotificationService } from '../../core/services/notification.service';
import { DialogService } from '../../core/services/dialog.service';
import { TaskItem, TaskStatus, Priority } from '../../core/models/task.models';
import { Category } from '../../core/models/category.models';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [
    MatCard,
    MatCardContent,
    MatButton,
    MatIconButton,
    MatFabButton,
    MatIcon,
    MatFormField,
    MatLabel,
    MatInput,
    MatSelect,
    MatOption,
    // MatChip,
    FormsModule,
    TaskCardComponent,
    LoadingSpinnerComponent,
    PaginationComponent,
    DragDropBoardComponent
  ],
  template: `
    <div class="task-list-container">
      <div class="task-list-header">
        <div class="header-content">
          <h1>Görevler</h1>
          <div class="header-actions">
            <div class="view-toggles">
              <button 
                mat-button 
                [class.active]="viewMode === 'grid'"
                (click)="setViewMode('grid')"
              >
                <mat-icon>view_module</mat-icon>
                Kart Görünümü
              </button>
              <button 
                mat-button 
                [class.active]="viewMode === 'kanban'"
                (click)="setViewMode('kanban')"
              >
                <mat-icon>view_kanban</mat-icon>
                Kanban Tahtası
              </button>
            </div>
            <button mat-raised-button color="primary" (click)="createTask()">
              <mat-icon>add</mat-icon>
              Yeni Görev
            </button>
          </div>
        </div>
      </div>

      <div class="filters-section">
        <mat-card>
          <mat-card-content>
            <div class="filters-container">
              <mat-form-field appearance="outline" class="search-field">
                <mat-label>Görev ara...</mat-label>
                <input 
                  matInput 
                  [(ngModel)]="searchQuery" 
                  (ngModelChange)="onSearchChange()"
                  placeholder="Görev başlığı veya açıklama"
                >
                <mat-icon matSuffix>search</mat-icon>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Durum</mat-label>
                <mat-select [(ngModel)]="selectedStatus" (ngModelChange)="applyFilters()">
                  <mat-option value="">Tümü</mat-option>
                  <mat-option [value]="0">Beklemede</mat-option>
                  <mat-option [value]="1">Devam Ediyor</mat-option>
                  <mat-option [value]="2">Tamamlandı</mat-option>
                  <mat-option [value]="3">İptal Edildi</mat-option>
                </mat-select>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Öncelik</mat-label>
                <mat-select [(ngModel)]="selectedPriority" (ngModelChange)="applyFilters()">
                  <mat-option value="">Tümü</mat-option>
                  <mat-option [value]="1">Düşük</mat-option>
                  <mat-option [value]="2">Normal</mat-option>
                  <mat-option [value]="3">Yüksek</mat-option>
                  <mat-option [value]="4">Acil</mat-option>
                  <mat-option [value]="5">Kritik</mat-option>
                </mat-select>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Sıralama</mat-label>
                <mat-select [(ngModel)]="selectedSort" (ngModelChange)="applyFilters()">
                  <mat-option value="">Varsayılan</mat-option>
                  <mat-option value="title_asc">Başlık (A-Z)</mat-option>
                  <mat-option value="title_desc">Başlık (Z-A)</mat-option>
                  <mat-option value="priority_desc">Öncelik (Yüksek-Düşük)</mat-option>
                  <mat-option value="priority_asc">Öncelik (Düşük-Yüksek)</mat-option>
                  <mat-option value="dueDate_asc">Bitiş Tarihi (Yakın-Uzak)</mat-option>
                  <mat-option value="dueDate_desc">Bitiş Tarihi (Uzak-Yakın)</mat-option>
                  <mat-option value="created_desc">Yeni Oluşturulan</mat-option>
                  <mat-option value="created_asc">Eski Oluşturulan</mat-option>

                </mat-select>
              </mat-form-field>

              <button mat-icon-button (click)="clearFilters()" title="Filtreleri Temizle">
                <mat-icon>clear</mat-icon>
              </button>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <div class="tasks-content">
        @if (loading()) {
          <div class="loading-container">
            <app-loading-spinner [size]="60" [height]="200" />
          </div>
        } @else if (filteredTasks().length === 0) {
          <div class="empty-state">
            <mat-card>
              <mat-card-content>
                <div class="empty-content">
                  <mat-icon class="empty-icon">assignment</mat-icon>
                  <h2>Görev bulunamadı</h2>
                  <p>Yeni görev oluşturmaya başlayın.</p>
                  <button mat-raised-button color="primary" (click)="createTask()">
                    <mat-icon>add</mat-icon>
                    Yeni Görev Oluştur
                  </button>
                </div>
              </mat-card-content>
            </mat-card>
          </div>
        } @else {
          @if (viewMode === 'kanban') {
            <app-drag-drop-board
              [tasks]="filteredTasks()"
              (taskEdit)="editTask($event)"
              (taskView)="viewTask($event)"
              (taskDelete)="deleteTask($event)"
              (taskMarkComplete)="markTaskComplete($event)"
              (taskArchive)="archiveTask($event)"
              (statusChange)="onStatusChange($event)"
            />
          } @else {
            <div class="tasks-grid">
              @for (task of paginatedTasks(); track task.id) {
                <app-task-card
                  [task]="task"
                  [category]="getCategoryById(task.categoryId)"
                  (edit)="editTask($event)"
                  (view)="viewTask($event)"
                  (delete)="deleteTask($event)"
                  (markComplete)="markTaskComplete($event)"
                  (archive)="archiveTask($event)"
                />
              }
            </div>

            @if (filteredTasks().length > pageSize) {
              <div class="pagination-section">
                <app-pagination
                  [totalItems]="filteredTasks().length"
                  [pageSize]="pageSize"
                  [currentPage]="currentPage"
                  (pageChange)="onPageChange($event)"
                />
              </div>
            }
          }
        }
      </div>

      <button 
        mat-fab 
        color="primary" 
        class="fab-add"
        (click)="createTask()"
        title="Yeni Görev Ekle"
      >
        <mat-icon>add</mat-icon>
      </button>
    </div>
  `,
  styles: [`
    .task-list-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
      position: relative;
    }

    .task-list-header {
      margin-bottom: 24px;
    }

    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
    }

    .header-content h1 {
      font-size: 2rem;
      font-weight: 400;
      margin: 0;
      color: #333;
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .view-toggles {
      display: flex;
      border: 1px solid #ddd;
      border-radius: 4px;
      overflow: hidden;
    }

    .view-toggles button {
      border-radius: 0;
      border: none;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      background: white;
      color: #666;
      transition: all 0.2s ease;
    }

    .view-toggles button:hover {
      background: #f5f5f5;
    }

    .view-toggles button.active {
      background: #1976d2;
      color: white;
    }

    .view-toggles button mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .filters-section {
      margin-bottom: 24px;
    }

    .filters-container {
      display: flex;
      gap: 16px;
      align-items: center;
      flex-wrap: wrap;
    }

    .search-field {
      min-width: 300px;
      flex: 1;
    }

    .empty-state {
      display: flex;
      justify-content: center;
      margin-top: 40px;
    }

    .empty-content {
      text-align: center;
      padding: 40px;
    }

    .empty-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      color: #ccc;
      margin-bottom: 16px;
    }

    .tasks-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
      gap: 20px;
    }

    .pagination-section {
      margin-top: 32px;
      padding: 16px 0;
      border-top: 1px solid #e0e0e0;
    }

    .fab-add {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 1000;
    }
  `]
})
export class TaskListComponent implements OnInit {
  private readonly taskService = inject(TaskService);
  private readonly router = inject(Router);
  private readonly notificationService = inject(NotificationService);
  private readonly categoryService = inject(CategoryService);
  private readonly dialogService = inject(DialogService);

  protected readonly loading = signal(false);
  protected readonly allTasks = signal<TaskItem[]>([]);
  protected readonly filteredTasks = signal<TaskItem[]>([]);
  protected readonly categories = signal<Category[]>([]);
  protected readonly paginatedTasks = signal<TaskItem[]>([]);

  protected searchQuery = '';
  protected selectedStatus: TaskStatus | '' = '';
  protected selectedPriority: Priority | '' = '';
  protected selectedSort = '';
  protected currentPage = 1;
  protected pageSize = 10;
  protected viewMode: 'grid' | 'kanban' = 'grid';

  ngOnInit(): void {
    this.loadTasks();
    this.loadCategories();
  }

  private loadTasks(): void {
    this.loading.set(true);
    this.taskService.all().subscribe({
      next: (res) => {
        this.allTasks.set(res);
        this.applyFilters();
        this.loading.set(false);
      },
      error: () => {
        this.notificationService.showError("Görevler yüklenemedi.");
        this.applyFilters();
        this.loading.set(false);
      }
    });
  }

  onSearchChange(): void {
    this.applyFilters();
  }

  applyFilters(): void {
    let filtered = [...this.allTasks()];

    // Apply search filter
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLocaleLowerCase('tr').trim();
      filtered = filtered.filter(task => 
        task.title.toLocaleLowerCase('tr').includes(query) ||
        task.description?.toLocaleLowerCase('tr').includes(query)
      );
    }

    // Apply status filter
    if (this.selectedStatus !== '') {
      filtered = filtered.filter(task => task.status === this.selectedStatus);
    }

    // Apply priority filter
    if (this.selectedPriority) {
      filtered = filtered.filter(task => task.priority === this.selectedPriority);
    }

    // Apply sorting
    if (this.selectedSort) {
      filtered = this.applySorting(filtered, this.selectedSort);
    }

    this.currentPage = Math.min(this.currentPage, Math.max(1, Math.ceil(filtered.length / this.pageSize)));
    this.filteredTasks.set(filtered);
    this.updatePagination();
  }

  private updatePagination(): void {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    const paginated = this.filteredTasks().slice(startIndex, endIndex);
    this.paginatedTasks.set(paginated);
  }

  private applySorting(tasks: TaskItem[], sortOption: string): TaskItem[] {
    const [field, direction] = sortOption.split('_');
    const isAsc = direction === 'asc';

    return [...tasks].sort((a, b) => {
      let aValue: any;
      let bValue: any;

      switch (field) {
        case 'title':
          aValue = a.title.toLowerCase();
          bValue = b.title.toLowerCase();
          break;
        case 'priority':
          aValue = a.priority;
          bValue = b.priority;
          break;
        case 'dueDate':
          aValue = a.dueDate ? new Date(a.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
          bValue = b.dueDate ? new Date(b.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
          break;
        case 'created':
          aValue = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          bValue = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          break;

        default:
          return 0;
      }

      if (aValue < bValue) return isAsc ? -1 : 1;
      if (aValue > bValue) return isAsc ? 1 : -1;
      return 0;
    });
  }

  onPageChange(event: PaginationEvent): void {
    this.currentPage = event.page;
    this.pageSize = event.pageSize;
    this.updatePagination();
  }

  setViewMode(mode: 'grid' | 'kanban'): void {
    this.viewMode = mode;
  }

  onStatusChange(event: StatusChangeEvent): void {
    this.taskService.updateStatus(event.task.id, event.newStatus).subscribe({
      next: updated => {
        this.allTasks.update(tasks => tasks.map(t => t.id === updated.id ? updated : t));
        this.applyFilters();
        this.notificationService.showSuccess('Görev durumu güncellendi.');
      },
      error: () => {
        this.loadTasks();
        this.notificationService.showError('Görev durumu kaydedilemedi.');
      }
    });
  }

  private getStatusText(status: TaskStatus): string {
    const statusMap = {
      [TaskStatus.Pending]: 'Beklemede',
      [TaskStatus.InProgress]: 'Devam Ediyor',
      [TaskStatus.Completed]: 'Tamamlandı',
      [TaskStatus.Canceled]: 'İptal Edildi'
    };
    return statusMap[status] || 'Bilinmeyen';
  }

  private loadCategories(): void {
    this.categoryService.getAll().subscribe({
      next: (categories) => this.categories.set(categories ?? []),
      error: () => this.categories.set([])
    });
  }

  getCategoryById(categoryId?: string): Category | undefined {
    if (!categoryId) return undefined;
    return this.categories().find(c => c.id === categoryId);
  }

  clearFilters(): void {
    this.searchQuery = '';
    this.selectedStatus = '';
    this.selectedPriority = '';
    this.selectedSort = '';
    this.currentPage = 1;
    this.applyFilters();
  }

  createTask(): void {
    this.router.navigate(['/tasks/new']);
  }

  editTask(task: TaskItem): void {
    this.router.navigate(['/tasks', task.id, 'edit']);
  }

  viewTask(task: TaskItem): void {
    this.router.navigate(['/tasks', task.id]);
  }

  deleteTask(task: TaskItem): void {
    this.dialogService.confirmDelete(task.title, 'görev').subscribe(confirmed => {
      if (confirmed) {
        try {
          this.taskService.remove(task.id).subscribe({
            next: () => {
              const tasks = this.allTasks().filter(t => t.id !== task.id);
              this.allTasks.set(tasks);
              this.applyFilters();
              
              this.notificationService.showSuccess(
                `"${task.title}" görevi başarıyla silindi.`,
                'Tamam',
                3000
              );
            },
            error: () => {
              this.notificationService.showError(
                'Görev silinirken bir hata oluştu.',
                'Tamam',
                5000
              );
            }
          });
        } catch (error) {
          this.notificationService.showError(
            'Görev silinirken bir hata oluştu.',
            'Tamam',
            5000
          );
        }
      }
    });
  }

  markTaskComplete(task: TaskItem): void {
    try {
      this.taskService.updateStatus(task.id, TaskStatus.Completed).subscribe({
        next: (updated) => {
          const tasks = this.allTasks().map(t => 
            t.id === task.id 
              ? { ...t, status: updated.status, updatedAt: updated.updatedAt || new Date().toISOString() }
              : t
          );
          this.allTasks.set(tasks);
          this.applyFilters();
          this.notificationService.showSuccess(
            `"${task.title}" görevi tamamlandı olarak işaretlendi.`,
            'Tamam',
            4000
          );
        },
        error: () => {
          this.notificationService.showError(
            'Görev güncellenirken bir hata oluştu.',
            'Tamam'
          );
        }
      });
    } catch (error) {
      this.notificationService.showError(
        'Görev güncellenirken bir hata oluştu.',
        'Tamam'
      );
    }
  }

  archiveTask(task: TaskItem): void {
    this.dialogService.confirmAction(
      'Görevi Arşivle',
      `"${task.title}" görevini arşivlemek istediğinizden emin misiniz?`,
      'Arşivle'
    ).subscribe(confirmed => {
      if (confirmed) {
        try {
          this.taskService.updateStatus(task.id, TaskStatus.Canceled).subscribe({
            next: (updated) => {
              const tasks = this.allTasks().map(t => 
                t.id === task.id 
                  ? { ...t, status: updated.status, updatedAt: updated.updatedAt || new Date().toISOString() }
                  : t
              );
              this.allTasks.set(tasks);
              this.applyFilters();
              this.notificationService.showInfo(
                `"${task.title}" görevi arşivlendi.`,
                'Tamam',
                3000
              );
            },
            error: () => {
              this.notificationService.showError(
                'Görev arşivlenirken bir hata oluştu.',
                'Tamam'
              );
            }
          });
        } catch (error) {
          this.notificationService.showError(
            'Görev arşivlenirken bir hata oluştu.',
            'Tamam'
          );
        }
      }
    });
  }
}
