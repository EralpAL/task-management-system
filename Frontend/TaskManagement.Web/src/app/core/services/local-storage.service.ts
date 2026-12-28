import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class LocalStorageService {
  private readonly prefix = 'tm_';

  setItem<T>(key: string, value: T): void {
    if (typeof window === 'undefined') return;
    
    try {
      const serializedValue = JSON.stringify(value);
      localStorage.setItem(this.prefix + key, serializedValue);
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  }

  getItem<T>(key: string): T | null {
    if (typeof window === 'undefined') return null;
    
    try {
      const item = localStorage.getItem(this.prefix + key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return null;
    }
  }

  removeItem(key: string): void {
    if (typeof window === 'undefined') return;
    
    try {
      localStorage.removeItem(this.prefix + key);
    } catch (error) {
      console.error('Error removing from localStorage:', error);
    }
  }

  clear(): void {
    if (typeof window === 'undefined') return;
    
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith(this.prefix)) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(key => localStorage.removeItem(key));
    } catch (error) {
      console.error('Error clearing localStorage:', error);
    }
  }

  // Specific methods for common data
  saveUserPreferences(preferences: any): void {
    this.setItem('user_preferences', preferences);
  }

  getUserPreferences(): any {
    return this.getItem('user_preferences');
  }

  saveTaskFilters(filters: any): void {
    this.setItem('task_filters', filters);
  }

  getTaskFilters(): any {
    return this.getItem('task_filters');
  }

  saveDashboardLayout(layout: any): void {
    this.setItem('dashboard_layout', layout);
  }

  getDashboardLayout(): any {
    return this.getItem('dashboard_layout');
  }
}
