import { Component, Input } from '@angular/core';
import { MatChip } from '@angular/material/chips';
import { MatIcon } from '@angular/material/icon';
import { Category } from '../../../core/models/category.models';

@Component({
  selector: 'app-category-chip',
  standalone: true,
  imports: [
    MatChip,
    MatIcon
  ],
  template: `
    @if (category) {
      <mat-chip 
        class="category-chip"
        [style.background-color]="getBackgroundColor()"
        [style.color]="getTextColor()"
        [style.border-color]="category.color"
      >
        <mat-icon>{{ getIcon() }}</mat-icon>
        {{ category.name }}
      </mat-chip>
    } @else if (categoryName) {
      <mat-chip class="category-chip default">
        <mat-icon>category</mat-icon>
        {{ categoryName }}
      </mat-chip>
    }
  `,
  styles: [`
    .category-chip {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 0.75rem;
      font-weight: 500;
      height: 24px;
      border: 1px solid;
      transition: all 0.2s ease;
    }

    .category-chip:hover {
      transform: translateY(-1px);
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .category-chip mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
    }

    .category-chip.default {
      background-color: #e0e0e0;
      color: #666;
      border-color: #bdbdbd;
    }

    /* Dark theme support */
    :host-context(.dark-theme) .category-chip.default {
      background-color: #424242;
      color: #e0e0e0;
      border-color: #616161;
    }
  `]
})
export class CategoryChipComponent {
  @Input() category?: Category;
  @Input() categoryName?: string;

  getBackgroundColor(): string {
    if (!this.category?.color) return '#e0e0e0';
    
    // Convert hex to rgba with low opacity for background
    const hex = this.category.color;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    
    return `rgba(${r}, ${g}, ${b}, 0.15)`;
  }

  getTextColor(): string {
    return this.category?.color || '#666';
  }

  getIcon(): string {
    // Return different icons based on category name or use default
    const name = this.category?.name?.toLowerCase();
    
    if (!name) return 'category';
    
    const iconMap: Record<string, string> = {
      'work': 'work',
      'iş': 'work',
      'personal': 'person',
      'kişisel': 'person',
      'project': 'folder_special',
      'proje': 'folder_special',
      'urgent': 'priority_high',
      'acil': 'priority_high',
      'meeting': 'event',
      'toplantı': 'event',
      'task': 'task_alt',
      'görev': 'task_alt',
      'bug': 'bug_report',
      'hata': 'bug_report',
      'feature': 'new_releases',
      'özellik': 'new_releases',
      'research': 'search',
      'araştırma': 'search',
      'documentation': 'description',
      'dokümantasyon': 'description',
      'testing': 'quiz',
      'test': 'quiz',
      'design': 'palette',
      'tasarım': 'palette',
      'development': 'code',
      'geliştirme': 'code'
    };

    return iconMap[name] || 'category';
  }
}
