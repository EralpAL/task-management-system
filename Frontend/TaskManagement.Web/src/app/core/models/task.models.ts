export enum Priority {
  Low = 1,
  Normal = 2,
  High = 3,
  Urgent = 4,
  Critical = 5
}

export enum TaskStatus {
  Pending = 0,
  InProgress = 1,
  Completed = 2,
  Canceled = 3
}

export interface TaskItem {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  status: TaskStatus;
  dueDate?: string; // ISO
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
  
  // Navigation properties - match backend TaskItemDto
  userId: string;
  userFullName: string;
  categoryId?: string;
  categoryName?: string;
  categoryColor?: string;
  
  // Related data counts
  attachmentCount: number;
  commentCount: number;
  
  // Frontend-only fields (not in backend but used in UI)
  assigneeId?: string;
  progress?: number; // Task progress percentage (0-100)
}

export interface CreateTaskDto {
  Title: string;
  Description?: string;
  DueDate?: string; // DateTime in backend
  Priority: Priority;
  Status?: TaskStatus;
  CategoryId?: string; // Guid in backend
}

export interface UpdateTaskDto {
  ClearDueDate?: boolean;
  ClearCategory?: boolean;
  Title?: string;
  Description?: string;
  DueDate?: string;
  Priority?: Priority;
  Status?: TaskStatus;
  CategoryId?: string;
}
