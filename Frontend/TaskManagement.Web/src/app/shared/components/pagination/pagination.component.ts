import { Component, Input, Output, EventEmitter, computed, signal } from '@angular/core';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatSelect, MatOption } from '@angular/material/select';
import { FormsModule } from '@angular/forms';

export interface PaginationEvent {
  page: number;
  pageSize: number;
  totalItems: number;
}

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [
    MatButton,
    MatIconButton,
    MatIcon,
    MatFormField,
    MatLabel,
    MatSelect,
    MatOption,
    FormsModule
  ],
  template: `
    <div class="pagination-container">
      <div class="pagination-info">
        <span class="total-info">
          Toplam {{ totalItems }} öğeden {{ startItem() }}-{{ endItem() }} arası gösteriliyor
        </span>
      </div>

      <div class="pagination-controls">
        <div class="page-size-selector">
          <mat-form-field appearance="outline" class="page-size-field">
            <mat-label>Sayfa Boyutu</mat-label>
            <mat-select [(ngModel)]="currentPageSize" (ngModelChange)="onPageSizeChange($event)">
              <mat-option [value]="5">5</mat-option>
              <mat-option [value]="10">10</mat-option>
              <mat-option [value]="20">20</mat-option>
              <mat-option [value]="50">50</mat-option>
              <mat-option [value]="100">100</mat-option>
            </mat-select>
          </mat-form-field>
        </div>

        <div class="page-navigation">
          <button 
            mat-icon-button 
            [disabled]="currentPage <= 1" 
            (click)="goToPage(1)"
            title="İlk Sayfa"
          >
            <mat-icon>first_page</mat-icon>
          </button>

          <button 
            mat-icon-button 
            [disabled]="currentPage <= 1" 
            (click)="goToPage(currentPage - 1)"
            title="Önceki Sayfa"
          >
            <mat-icon>chevron_left</mat-icon>
          </button>

          <div class="page-numbers">
            @for (pageNum of visiblePages(); track pageNum) {
              @if (pageNum === -1) {
                <span class="page-ellipsis">...</span>
              } @else {
                <button 
                  mat-button
                  [class.active]="pageNum === currentPage"
                  (click)="goToPage(pageNum)"
                >
                  {{ pageNum }}
                </button>
              }
            }
          </div>

          <button 
            mat-icon-button 
            [disabled]="currentPage >= totalPages()" 
            (click)="goToPage(currentPage + 1)"
            title="Sonraki Sayfa"
          >
            <mat-icon>chevron_right</mat-icon>
          </button>

          <button 
            mat-icon-button 
            [disabled]="currentPage >= totalPages()" 
            (click)="goToPage(totalPages())"
            title="Son Sayfa"
          >
            <mat-icon>last_page</mat-icon>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .pagination-container {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 0;
      gap: 16px;
      flex-wrap: wrap;
    }

    .pagination-info {
      color: #666;
      font-size: 0.9rem;
    }

    .pagination-controls {
      display: flex;
      align-items: center;
      gap: 24px;
    }

    .page-size-field {
      width: 120px;
    }

    .page-navigation {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .page-numbers {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .page-numbers button {
      min-width: 40px;
      height: 40px;
      border-radius: 4px;
    }

    .page-numbers button.active {
      background-color: #1976d2;
      color: white;
    }

    .page-ellipsis {
      padding: 0 8px;
      color: #666;
    }

    @media (max-width: 768px) {
      .pagination-container {
        flex-direction: column;
        gap: 12px;
      }

      .pagination-controls {
        flex-direction: column;
        gap: 16px;
      }

      .pagination-info {
        text-align: center;
      }

      .page-numbers {
        flex-wrap: wrap;
        justify-content: center;
      }
    }

    @media (max-width: 480px) {
      .page-numbers button {
        min-width: 36px;
        height: 36px;
        font-size: 0.8rem;
      }

      .page-size-field {
        width: 100px;
      }
    }
  `]
})
export class PaginationComponent {
  @Input({ required: true }) totalItems: number = 0;
  @Input() pageSize: number = 10;
  @Input() currentPage: number = 1;
  @Input() maxVisiblePages: number = 5;

  @Output() pageChange = new EventEmitter<PaginationEvent>();

  protected currentPageSize = signal(this.pageSize);

  ngOnInit(): void {
    this.currentPageSize.set(this.pageSize);
  }

  ngOnChanges(): void {
    this.currentPageSize.set(this.pageSize);
  }

  protected readonly totalPages = computed(() => 
    Math.ceil(this.totalItems / this.currentPageSize())
  );

  protected readonly startItem = computed(() => 
    this.totalItems === 0 ? 0 : (this.currentPage - 1) * this.currentPageSize() + 1
  );

  protected readonly endItem = computed(() => 
    Math.min(this.currentPage * this.currentPageSize(), this.totalItems)
  );

  protected readonly visiblePages = computed(() => {
    const total = this.totalPages();
    const current = this.currentPage;
    const maxVisible = this.maxVisiblePages;
    
    if (total <= maxVisible) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }

    const pages: number[] = [];
    const halfVisible = Math.floor(maxVisible / 2);

    if (current <= halfVisible + 1) {
      // Show first pages
      for (let i = 1; i <= maxVisible - 1; i++) {
        pages.push(i);
      }
      if (total > maxVisible) {
        pages.push(-1); // ellipsis
        pages.push(total);
      }
    } else if (current >= total - halfVisible) {
      // Show last pages
      pages.push(1);
      if (total > maxVisible) {
        pages.push(-1); // ellipsis
      }
      for (let i = total - maxVisible + 2; i <= total; i++) {
        pages.push(i);
      }
    } else {
      // Show middle pages
      pages.push(1);
      pages.push(-1); // ellipsis
      
      for (let i = current - halfVisible + 1; i <= current + halfVisible - 1; i++) {
        pages.push(i);
      }
      
      pages.push(-1); // ellipsis
      pages.push(total);
    }

    return pages;
  });

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages() || page === this.currentPage) {
      return;
    }

    this.currentPage = page;
    this.emitPageChange();
  }

  onPageSizeChange(newPageSize: number): void {
    this.currentPageSize.set(newPageSize);
    
    // Adjust current page if necessary
    const newTotalPages = Math.ceil(this.totalItems / newPageSize);
    if (this.currentPage > newTotalPages) {
      this.currentPage = newTotalPages || 1;
    }

    this.emitPageChange();
  }

  private emitPageChange(): void {
    this.pageChange.emit({
      page: this.currentPage,
      pageSize: this.currentPageSize(),
      totalItems: this.totalItems
    });
  }
}
