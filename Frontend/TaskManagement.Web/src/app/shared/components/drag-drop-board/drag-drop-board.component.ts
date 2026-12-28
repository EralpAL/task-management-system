import { Component, Input, Output, EventEmitter, signal } from '@angular/core';
import { MatCard, MatCardContent, MatCardHeader, MatCardTitle } from '@angular/material/card';
import { MatIcon } from '@angular/material/icon';
import { TaskCardComponent } from '../task-card/task-card.component';
import { TaskItem, TaskStatus } from '../../../core/models/task.models';

export interface StatusChangeEvent {
  task: TaskItem;
  newStatus: TaskStatus;
  oldStatus: TaskStatus;
}

interface Column {
  status: TaskStatus;
  title: string;
  icon: string;
  color: string;
  tasks: TaskItem[];
}

@Component({
  selector: 'app-drag-drop-board',
  standalone: true,
  imports: [
    MatCard,
    MatCardContent,
    MatCardHeader,
    MatCardTitle,
    MatIcon,
    TaskCardComponent
  ],
  template: `
    <div class="kanban-board">
      @for (column of columns(); track column.status) {
        <div class="kanban-column" [class]="'column-' + getStatusClass(column.status)">
          <mat-card class="column-card">
            <mat-card-header class="column-header">
              <div class="column-title">
                <mat-icon [style.color]="column.color">{{ column.icon }}</mat-icon>
                <mat-card-title>{{ column.title }}</mat-card-title>
                <span class="task-count">({{ column.tasks.length }})</span>
              </div>
            </mat-card-header>

            <mat-card-content class="column-content">
              <div 
                class="drop-zone"
                [class.drag-over]="dragOverColumn() === column.status"
                (dragover)="onDragOver($event, column.status)"
                (dragleave)="onDragLeave($event)"
                (drop)="onDrop($event, column.status)"
              >
                @if (column.tasks.length === 0) {
                  <div class="empty-column">
                    <mat-icon>add_circle_outline</mat-icon>
                    <p>Görev sürükleyin</p>
                  </div>
                } @else {
                  @for (task of column.tasks; track task.id) {
                    <div 
                      class="draggable-task"
                      draggable="true"
                      (dragstart)="onDragStart($event, task)"
                      (dragend)="onDragEnd($event)"
                    >
                      <app-task-card
                        [task]="task"
                        (edit)="onTaskEdit($event)"
                        (view)="onTaskView($event)"
                        (delete)="onTaskDelete($event)"
                        (markComplete)="onTaskMarkComplete($event)"
                        (archive)="onTaskArchive($event)"
                      />
                    </div>
                  }
                }
              </div>
            </mat-card-content>
          </mat-card>
        </div>
      }
    </div>
  `,
  styles: [`
    .kanban-board {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
      gap: 20px;
      padding: 20px;
      min-height: 70vh;
    }

    .kanban-column {
      min-width: 320px;
    }

    .column-card {
      height: 100%;
      display: flex;
      flex-direction: column;
    }

    .column-header {
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
      margin: -16px -16px 0 -16px;
      padding: 16px;
      border-radius: 4px 4px 0 0;
    }

    .column-title {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
    }

    .column-title mat-card-title {
      margin: 0;
      font-size: 1.1rem;
      font-weight: 500;
    }

    .task-count {
      background: rgba(255, 255, 255, 0.8);
      padding: 2px 8px;
      border-radius: 12px;
      font-size: 0.8rem;
      color: #666;
      margin-left: auto;
    }

    .column-content {
      flex: 1;
      padding: 8px !important;
    }

    .drop-zone {
      min-height: 200px;
      border-radius: 8px;
      transition: all 0.3s ease;
      padding: 8px;
    }

    .drop-zone.drag-over {
      background-color: #e3f2fd;
      border: 2px dashed #1976d2;
      transform: scale(1.02);
    }

    .empty-column {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 150px;
      color: #999;
      text-align: center;
    }

    .empty-column mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      margin-bottom: 8px;
      opacity: 0.5;
    }

    .empty-column p {
      margin: 0;
      font-size: 0.9rem;
    }

    .draggable-task {
      margin-bottom: 12px;
      cursor: grab;
      transition: all 0.2s ease;
    }

    .draggable-task:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }

    .draggable-task:active {
      cursor: grabbing;
      transform: rotate(5deg);
      opacity: 0.8;
    }

    .draggable-task.dragging {
      opacity: 0.5;
      transform: rotate(5deg) scale(0.95);
    }

    /* Column specific colors */
    .column-todo .column-header {
      background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
    }

    .column-inprogress .column-header {
      background: linear-gradient(135deg, #f3e5f5 0%, #e1bee7 100%);
    }

    .column-done .column-header {
      background: linear-gradient(135deg, #e8f5e8 0%, #c8e6c9 100%);
    }

    .column-archived .column-header {
      background: linear-gradient(135deg, #f5f5f5 0%, #e0e0e0 100%);
    }

    .column-cancelled .column-header {
      background: linear-gradient(135deg, #ffebee 0%, #ffcdd2 100%);
    }

    @media (max-width: 768px) {
      .kanban-board {
        grid-template-columns: 1fr;
        gap: 16px;
        padding: 16px;
      }

      .kanban-column {
        min-width: auto;
      }

      .draggable-task:active {
        transform: none;
      }
    }
  `]
})
export class DragDropBoardComponent {
  @Input({ required: true }) tasks: TaskItem[] = [];
  
  @Output() taskEdit = new EventEmitter<TaskItem>();
  @Output() taskView = new EventEmitter<TaskItem>();
  @Output() taskDelete = new EventEmitter<TaskItem>();
  @Output() taskMarkComplete = new EventEmitter<TaskItem>();
  @Output() taskArchive = new EventEmitter<TaskItem>();
  @Output() statusChange = new EventEmitter<StatusChangeEvent>();

  protected readonly dragOverColumn = signal<TaskStatus | null>(null);
  private draggedTask: TaskItem | null = null;

  protected readonly columns = signal<Column[]>([
    {
      status: TaskStatus.Pending,
      title: 'Yapılacak',
      icon: 'radio_button_unchecked',
      color: '#1976d2',
      tasks: []
    },
    {
      status: TaskStatus.InProgress,
      title: 'Devam Ediyor',
      icon: 'hourglass_empty',
      color: '#7b1fa2',
      tasks: []
    },
    {
      status: TaskStatus.Completed,
      title: 'Tamamlandı',
      icon: 'task_alt',
      color: '#388e3c',
      tasks: []
    },
    {
      status: TaskStatus.Canceled,
      title: 'İptal Edildi',
      icon: 'cancel',
      color: '#f44336',
      tasks: []
    }
  ]);

  ngOnChanges(): void {
    this.updateColumns();
  }

  private updateColumns(): void {
    const updatedColumns = this.columns().map(column => ({
      ...column,
      tasks: this.tasks.filter(task => task.status === column.status)
    }));
    this.columns.set(updatedColumns);
  }

  onDragStart(event: DragEvent, task: TaskItem): void {
    this.draggedTask = task;
    event.dataTransfer?.setData('text/plain', task.id);
    
    // Add visual feedback
    const target = event.target as HTMLElement;
    target.classList.add('dragging');
  }

  onDragEnd(event: DragEvent): void {
    this.draggedTask = null;
    this.dragOverColumn.set(null);
    
    // Remove visual feedback
    const target = event.target as HTMLElement;
    target.classList.remove('dragging');
  }

  onDragOver(event: DragEvent, status: TaskStatus): void {
    event.preventDefault();
    this.dragOverColumn.set(status);
  }

  onDragLeave(event: DragEvent): void {
    // Only clear if we're leaving the drop zone entirely
    const relatedTarget = event.relatedTarget as HTMLElement;
    const currentTarget = event.currentTarget as HTMLElement;
    
    if (!currentTarget.contains(relatedTarget)) {
      this.dragOverColumn.set(null);
    }
  }

  onDrop(event: DragEvent, newStatus: TaskStatus): void {
    event.preventDefault();
    this.dragOverColumn.set(null);

    if (!this.draggedTask) return;

    const oldStatus = this.draggedTask.status;
    
    // Don't do anything if status hasn't changed
    if (oldStatus === newStatus) return;

    // Emit status change event
    this.statusChange.emit({
      task: this.draggedTask,
      newStatus,
      oldStatus
    });

    this.draggedTask = null;
  }

  // Event handlers for task card actions
  onTaskEdit(task: TaskItem): void {
    this.taskEdit.emit(task);
  }

  onTaskView(task: TaskItem): void {
    this.taskView.emit(task);
  }

  onTaskDelete(task: TaskItem): void {
    this.taskDelete.emit(task);
  }

  onTaskMarkComplete(task: TaskItem): void {
    this.taskMarkComplete.emit(task);
  }

  onTaskArchive(task: TaskItem): void {
    this.taskArchive.emit(task);
  }

  getStatusClass(status: TaskStatus): string {
    const classes = {
      [TaskStatus.Pending]: 'pending',
      [TaskStatus.InProgress]: 'inprogress',
      [TaskStatus.Completed]: 'completed',
      [TaskStatus.Canceled]: 'canceled'
    };
    return classes[status] || 'todo';
  }
}
