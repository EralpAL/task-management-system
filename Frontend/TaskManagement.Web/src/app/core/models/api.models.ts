export interface PagedRequest {
  page: number;
  pageSize: number;
  sort?: string; // e.g., 'title asc'
  search?: string;
  filters?: Record<string, string | number | boolean | undefined>;
}

export interface PagedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}


