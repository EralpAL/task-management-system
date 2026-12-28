import { Component, Input } from '@angular/core';
import { MatProgressSpinner } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  imports: [MatProgressSpinner],
  template: `
    <div class="loading-container" [style.height.px]="height">
      <mat-progress-spinner 
        mode="indeterminate" 
        [diameter]="size"
        color="primary"
      ></mat-progress-spinner>
      @if (message) {
        <p class="loading-message">{{ message }}</p>
      }
    </div>
  `,
  styles: [`
    .loading-container {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      gap: 16px;
      width: 100%;
    }

    .loading-message {
      margin: 0;
      color: #666;
      font-size: 0.9rem;
      text-align: center;
    }
  `]
})
export class LoadingSpinnerComponent {
  @Input() size: number = 40;
  @Input() height: number = 200;
  @Input() message?: string;
}