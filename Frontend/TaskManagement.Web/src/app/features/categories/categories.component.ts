import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCard, MatCardContent, MatCardHeader, MatCardTitle, MatCardActions } from '@angular/material/card';
import { MatIcon } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatChip } from '@angular/material/chips';
import { MatDivider } from '@angular/material/divider';
import { CategoryService } from '../../core/services/category.service';
import { TaskService } from '../../core/services/task.service';
import { Category } from '../../core/models/category.models';
import { TaskItem } from '../../core/models/task.models';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [
    CommonModule, 
    MatCard, 
    MatCardContent, 
    MatCardHeader, 
    MatCardTitle, 
    MatIcon, 
    MatExpansionModule, 
    MatChip, 
    MatDivider
  ],
  template: `
    <div class="categories-container">
      <div class="categories-header">
        <h1>Categories</h1>
      </div>

      @if (loading()) {
        <div class="loading-container">
          <mat-icon class="loading-icon">refresh</mat-icon>
          <p>Loading categories…</p>
        </div>
      } @else if (categories().length === 0) {
        <div class="empty-state">
          <mat-card>
            <mat-card-content>
              <div class="empty-content">
                <mat-icon class="empty-icon">category</mat-icon>
                <h2>No categories yet</h2>
                <p>Create a category to organize your tasks.</p>
              </div>
            </mat-card-content>
          </mat-card>
        </div>
      } @else {
        <div class="categories-grid">
          @for (category of categories(); track category.id) {
            <mat-card class="category-card">
              <mat-card-header>
                                  <div class="category-header">
                    <div class="category-info">
                      <div class="category-color" [style.background]="category.color"></div>
                      <div class="category-details">
                        <mat-card-title>{{ category.name }}</mat-card-title>
                        <div class="category-stats">
                          <mat-chip class="task-count-chip">
                            <mat-icon>assignment</mat-icon>
                            {{ getCategoryTaskCount(category.id) }} {{ getCategoryTaskCount(category.id) === 1 ? 'task' : 'tasks' }}
                          </mat-chip>
                        </div>
                      </div>
                    </div>
                  </div>
              </mat-card-header>

              <mat-card-content>
                @if (category.description) {
                  <p class="category-description">{{ category.description }}</p>
                }
                
                <mat-expansion-panel class="tasks-expansion">
                  <mat-expansion-panel-header>
                    <mat-panel-title>
                      <mat-icon>list</mat-icon>
                      Tasks ({{ getCategoryTaskCount(category.id) }})
                    </mat-panel-title>
                  </mat-expansion-panel-header>
                  
                  <div class="category-tasks">
                    @if (getCategoryTasks(category.id).length === 0) {
                      <div class="no-tasks">
                        <mat-icon>info_outline</mat-icon>
                        <p>No tasks in this category yet.</p>
                      </div>
                    } @else {
                      @for (task of getCategoryTasks(category.id); track task.id) {
                        <div class="task-item">
                          <div class="task-info">
                            <div class="task-title">{{ task.title }}</div>
                            <div class="task-meta">
                              <mat-chip class="status-chip" [class]="'status-' + getStatusClass(task.status)">
                                {{ getStatusText(task.status) }}
                              </mat-chip>
                              <mat-chip class="priority-chip" [class]="'priority-' + getPriorityClass(task.priority)">
                                {{ getPriorityText(task.priority) }}
                              </mat-chip>
                            </div>
                          </div>
                        </div>
                        <mat-divider></mat-divider>
                      }
                    }
                  </div>
                </mat-expansion-panel>
              </mat-card-content>


            </mat-card>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .categories-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
    }

    .categories-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 32px;
    }

    .categories-header h1 {
      font-size: 2rem;
      font-weight: 400;
      margin: 0;
      color: #333;
    }

    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 20px;
      color: #666;
    }

    .loading-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      animation: spin 2s linear infinite;
      margin-bottom: 16px;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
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

    .categories-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
      gap: 24px;
    }

    .category-card {
      transition: all 0.3s ease;
    }

    .category-card:hover {
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      transform: translateY(-2px);
    }

    .category-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      width: 100%;
    }

    .category-info {
      display: flex;
      align-items: center;
      gap: 12px;
      flex: 1;
    }

    .category-color {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      border: 2px solid rgba(255,255,255,0.8);
      box-shadow: 0 2px 4px rgba(0,0,0,0.2);
    }

    .category-details {
      flex: 1;
    }

    .category-stats {
      margin-top: 8px;
    }

    .task-count-chip {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.8rem;
      height: 24px;
      background-color: #e3f2fd;
      color: #1976d2;
    }

    .task-count-chip mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
    }

    .category-description {
      margin: 0 0 16px 0;
      color: #666;
      line-height: 1.5;
    }

    .tasks-expansion {
      margin: 16px 0;
    }

    .category-tasks {
      max-height: 300px;
      overflow-y: auto;
    }

    .no-tasks {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 32px 16px;
      color: #999;
      text-align: center;
    }

    .no-tasks mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      margin-bottom: 12px;
    }

    .task-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 0;
      cursor: pointer;
      transition: background-color 0.2s ease;
    }

    .task-item:hover {
      background-color: #f5f5f5;
      border-radius: 4px;
      margin: 0 -8px;
      padding: 12px 8px;
    }

    .task-info {
      flex: 1;
    }

    .task-title {
      font-weight: 500;
      margin-bottom: 8px;
      color: #333;
    }

    .task-meta {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    .status-chip, .priority-chip {
      font-size: 0.75rem;
      height: 20px;
      min-height: 20px;
    }

    .status-pending { background-color: #e3f2fd; color: #1976d2; }
    .status-inprogress { background-color: #f3e5f5; color: #7b1fa2; }
    .status-completed { background-color: #e8f5e8; color: #388e3c; }
    .status-canceled { background-color: #f5f5f5; color: #616161; }

    .priority-low { background-color: #e8f5e8; color: #2e7d32; }
    .priority-medium { background-color: #fff3e0; color: #f57c00; }
    .priority-high { background-color: #fce4ec; color: #c2185b; }
    .priority-urgent { background-color: #ffebee; color: #d32f2f; }
    .priority-critical { background-color: #ffebee; color: #d32f2f; font-weight: 600; }

    @media (max-width: 768px) {
      .categories-container {
        padding: 16px;
      }

      .categories-header {
        flex-direction: column;
        gap: 16px;
        text-align: center;
      }

      .categories-grid {
        grid-template-columns: 1fr;
        gap: 16px;
      }
    }
  `]
})
export class CategoriesComponent implements OnInit {
  private readonly categoryService = inject(CategoryService);
  private readonly taskService = inject(TaskService);
  
  protected readonly categories = signal<Category[]>([]);
  protected readonly tasks = signal<TaskItem[]>([]);
  protected readonly loading = signal(false);

  ngOnInit(): void {
    this.loadData();
  }

  private loadData(): void {
    this.loading.set(true);
    
    // Load categories first
    this.categoryService.getAll().subscribe({
      next: (categories) => {
        this.categories.set(categories ?? []);
        
        // Then load tasks
        this.taskService.all().subscribe({
          next: (tasksResponse) => {
            this.tasks.set(tasksResponse);
            this.loading.set(false);
          },
          error: () => {
            this.tasks.set([]);
            this.loading.set(false);
          }
        });
      },
      error: () => {
        this.categories.set([]);
        this.tasks.set([]);
        this.loading.set(false);
      }
    });
  }

  getCategoryTasks(categoryId: string): TaskItem[] {
    return this.tasks().filter(task => task.categoryId === categoryId);
  }

  getCategoryTaskCount(categoryId: string): number {
    return this.getCategoryTasks(categoryId).length;
  }



  getStatusText(status: number): string {
    const statusMap: { [key: number]: string } = {
      0: 'Pending',
      1: 'In progress',
      2: 'Completed',
      3: 'Canceled'
    };
    return statusMap[status] || 'Unknown';
  }

  getStatusClass(status: number): string {
    const classMap: { [key: number]: string } = {
      0: 'pending',
      1: 'inprogress',
      2: 'completed',
      3: 'canceled'
    };
    return classMap[status] || 'pending';
  }

  getPriorityText(priority: number): string {
    const priorityMap: { [key: number]: string } = {
      1: 'Low',
      2: 'Normal',
      3: 'High',
      4: 'Urgent',
      5: 'Critical'
    };
    return priorityMap[priority] || 'Normal';
  }

  getPriorityClass(priority: number): string {
    const classMap: { [key: number]: string } = {
      1: 'low',
      2: 'medium',
      3: 'high',
      4: 'urgent', 
      5: 'critical'
    };
    return classMap[priority] || 'medium';
  }
}
