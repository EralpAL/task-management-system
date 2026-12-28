export interface Category {
  id: string;
  name: string;
  color: string; // Hex color - required in backend
  description?: string;
  createdAt: string;
  userId: string;
  taskCount: number;
}

export const DEFAULT_CATEGORY_COLORS = [
  '#1976d2', // Blue
  '#388e3c', // Green
  '#f57c00', // Orange
  '#7b1fa2', // Purple
  '#d32f2f', // Red
  '#455a64', // Blue Grey
  '#00796b', // Teal
  '#5d4037', // Brown
  '#c2185b', // Pink
  '#512da8', // Deep Purple
  '#303f9f', // Indigo
  '#0288d1', // Light Blue
  '#0097a7', // Cyan
  '#689f38', // Light Green
  '#afb42b', // Lime
  '#fbc02d', // Yellow
  '#ff8f00', // Amber
  '#f57c00', // Orange
  '#e64a19', // Deep Orange
  '#5d4037'  // Brown
];

export interface CreateCategoryDto {
  name: string;
  color?: string;
  description?: string;
}

export interface UpdateCategoryDto {
  name?: string;
  color?: string;
  description?: string;
}


