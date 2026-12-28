import { Component, Input, Output, EventEmitter, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCard, MatCardContent, MatCardHeader } from '@angular/material/card';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatDivider } from '@angular/material/divider';
import { MatMenuModule } from '@angular/material/menu';
import { DatePipe } from '@angular/common';

export interface Comment {
  id: string;
  content: string;
  author: {
    id: string;
    name: string;
    avatar?: string;
  };
  createdAt: string;
  updatedAt?: string;
  edited?: boolean;
}

@Component({
  selector: 'app-comment-section',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCard,
    MatCardContent,
    MatFormField,
    MatLabel,
    MatInput,
    MatButton,
    MatIconButton,
    MatIcon,
    MatMenuModule,
    DatePipe
  ],
  template: `
    <div class="comment-section">
      <div class="section-header">
        <h3>Yorumlar ({{ comments.length }})</h3>
      </div>

      <!-- Add Comment Form -->
      <mat-card class="add-comment-card">
        <mat-card-content>
          <form [formGroup]="commentForm" (ngSubmit)="addComment()" class="comment-form">
            <div class="comment-input-container">
              <div class="user-avatar">
                <mat-icon class="avatar-icon">account_circle</mat-icon>
              </div>
              <mat-form-field appearance="outline" class="comment-input">
                <mat-label>Yorum yazın...</mat-label>
                <textarea 
                  matInput 
                  formControlName="content"
                  placeholder="Yorumunuzu buraya yazın"
                  rows="3"
                  [class.focused]="isCommentFocused()"
                  (focus)="setCommentFocused(true)"
                  (blur)="setCommentFocused(false)"
                ></textarea>
              </mat-form-field>
            </div>
            
            @if (isCommentFocused() || commentForm.get('content')?.value) {
              <div class="comment-actions">
                <button 
                  mat-button 
                  type="button" 
                  (click)="cancelComment()"
                >
                  İptal
                </button>
                <button 
                  mat-raised-button 
                  color="primary" 
                  type="submit"
                  [disabled]="commentForm.invalid || isSubmitting()"
                >
                  @if (isSubmitting()) {
                    <ng-container>
                      <mat-icon>hourglass_empty</mat-icon>
                      Gönderiliyor...
                    </ng-container>
                  } @else {
                    <ng-container>
                      <mat-icon>send</mat-icon>
                      Yorum Ekle
                    </ng-container>
                  }
                </button>
              </div>
            }
          </form>
        </mat-card-content>
      </mat-card>

      <!-- Comments List -->
      @if (comments.length === 0) {
        <div class="no-comments">
          <mat-icon class="no-comments-icon">chat_bubble_outline</mat-icon>
          <p>Henüz yorum yok. İlk yorumu siz yazın!</p>
        </div>
      } @else {
        <div class="comments-list">
          @for (comment of comments; track comment.id) {
            <mat-card class="comment-card">
              <mat-card-content>
                <div class="comment-header">
                  <div class="comment-author">
                    <div class="author-avatar">
                      @if (comment.author.avatar) {
                        <img [src]="comment.author.avatar" [alt]="comment.author.name" class="avatar-img">
                      } @else {
                        <mat-icon class="avatar-icon">account_circle</mat-icon>
                      }
                    </div>
                    <div class="author-info">
                      <span class="author-name">{{ comment.author.name }}</span>
                      <span class="comment-date">
                        {{ comment.createdAt | date:'dd MMM yyyy, HH:mm' }}
                        @if (comment.edited) {
                          <span class="edited-label">(düzenlendi)</span>
                        }
                      </span>
                    </div>
                  </div>
                  
                  <button 
                    mat-icon-button 
                    [matMenuTriggerFor]="commentMenu"
                    class="comment-menu-trigger"
                  >
                    <mat-icon>more_vert</mat-icon>
                  </button>
                  
                  <mat-menu #commentMenu="matMenu">
                    <button mat-menu-item (click)="editComment(comment)">
                      <mat-icon>edit</mat-icon>
                      Düzenle
                    </button>
                    <button mat-menu-item (click)="deleteComment(comment)" class="delete-action">
                      <mat-icon>delete</mat-icon>
                      Sil
                    </button>
                  </mat-menu>
                </div>
                
                @if (editingCommentId() === comment.id) {
                  <form [formGroup]="editForm" (ngSubmit)="saveEdit()" class="edit-form">
                    <mat-form-field appearance="outline" class="edit-input">
                      <textarea 
                        matInput 
                        formControlName="content"
                        rows="3"
                      ></textarea>
                    </mat-form-field>
                    <div class="edit-actions">
                      <button mat-button type="button" (click)="cancelEdit()">İptal</button>
                      <button mat-raised-button color="primary" type="submit" [disabled]="editForm.invalid">
                        Kaydet
                      </button>
                    </div>
                  </form>
                } @else {
                  <div class="comment-content">
                    <p>{{ comment.content }}</p>
                  </div>
                }
              </mat-card-content>
            </mat-card>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .comment-section {
      width: 100%;
    }

    .section-header {
      margin-bottom: 20px;
    }

    .section-header h3 {
      margin: 0;
      font-size: 1.2rem;
      font-weight: 500;
      color: #333;
    }

    .add-comment-card {
      margin-bottom: 24px;
    }

    .comment-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .comment-input-container {
      display: flex;
      gap: 12px;
      align-items: flex-start;
    }

    .user-avatar, .author-avatar {
      flex-shrink: 0;
    }

    .avatar-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
      color: #666;
    }

    .avatar-img {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      object-fit: cover;
    }

    .comment-input {
      flex: 1;
    }

    .comment-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      margin-left: 52px;
    }

    .comment-actions button {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .no-comments {
      text-align: center;
      padding: 40px 20px;
      color: #666;
    }

    .no-comments-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      margin-bottom: 16px;
      opacity: 0.5;
    }

    .no-comments p {
      margin: 0;
      font-size: 1rem;
    }

    .comments-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .comment-card {
      transition: all 0.2s ease;
    }

    .comment-card:hover {
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }

    .comment-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 12px;
    }

    .comment-author {
      display: flex;
      gap: 12px;
      align-items: center;
    }

    .author-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .author-name {
      font-weight: 500;
      color: #333;
      font-size: 0.95rem;
    }

    .comment-date {
      font-size: 0.8rem;
      color: #666;
    }

    .edited-label {
      font-style: italic;
      color: #999;
    }

    .comment-menu-trigger {
      opacity: 0.6;
      transition: opacity 0.2s ease;
    }

    .comment-card:hover .comment-menu-trigger {
      opacity: 1;
    }

    .comment-content {
      margin-left: 52px;
    }

    .comment-content p {
      margin: 0;
      line-height: 1.5;
      color: #333;
      white-space: pre-wrap;
    }

    .edit-form {
      margin-left: 52px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .edit-input {
      width: 100%;
    }

    .edit-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
    }

    .delete-action {
      color: #f44336 !important;
    }

    /* Dark theme support */
    :host-context(.dark-theme) .section-header h3 {
      color: #e0e0e0;
    }

    :host-context(.dark-theme) .author-name {
      color: #e0e0e0;
    }

    :host-context(.dark-theme) .comment-content p {
      color: #e0e0e0;
    }

    :host-context(.dark-theme) .no-comments {
      color: #b0b0b0;
    }

    @media (max-width: 768px) {
      .comment-input-container {
        flex-direction: column;
        gap: 8px;
      }

      .comment-actions {
        margin-left: 0;
      }

      .comment-content,
      .edit-form {
        margin-left: 0;
        margin-top: 8px;
      }

      .comment-author {
        flex-direction: row;
        gap: 8px;
      }

      .avatar-icon,
      .avatar-img {
        width: 32px;
        height: 32px;
        font-size: 32px;
      }
    }
  `]
})
export class CommentSectionComponent {
  @Input({ required: true }) comments: Comment[] = [];
  @Input() currentUserId?: string;

  @Output() commentAdded = new EventEmitter<string>();
  @Output() commentEdited = new EventEmitter<{ id: string; content: string }>();
  @Output() commentDeleted = new EventEmitter<string>();

  private readonly fb = FormBuilder.prototype.nonNullable || new FormBuilder();

  protected readonly isCommentFocused = signal(false);
  protected readonly isSubmitting = signal(false);
  protected readonly editingCommentId = signal<string | null>(null);

  commentForm = this.fb.group({
    content: ['', [Validators.required, Validators.minLength(1)]]
  });

  editForm = this.fb.group({
    content: ['', [Validators.required, Validators.minLength(1)]]
  });

  setCommentFocused(focused: boolean): void {
    this.isCommentFocused.set(focused);
  }

  addComment(): void {
    if (this.commentForm.invalid) return;

    this.isSubmitting.set(true);
    const content = this.commentForm.get('content')?.value?.trim();
    
    if (!content) {
      this.isSubmitting.set(false);
      return;
    }

    // Simulate API call
    setTimeout(() => {
      this.commentAdded.emit(content);
      this.commentForm.reset();
      this.setCommentFocused(false);
      this.isSubmitting.set(false);
    }, 500);
  }

  cancelComment(): void {
    this.commentForm.reset();
    this.setCommentFocused(false);
  }

  editComment(comment: Comment): void {
    this.editingCommentId.set(comment.id);
    this.editForm.patchValue({
      content: comment.content
    });
  }

  saveEdit(): void {
    if (this.editForm.invalid) return;

    const commentId = this.editingCommentId();
    const content = this.editForm.get('content')?.value?.trim();
    
    if (!commentId || !content) return;

    this.commentEdited.emit({
      id: commentId,
      content: content
    });

    this.cancelEdit();
  }

  cancelEdit(): void {
    this.editingCommentId.set(null);
    this.editForm.reset();
  }

  deleteComment(comment: Comment): void {
    if (confirm(`"${comment.author.name}" kullanıcısının yorumunu silmek istediğinizden emin misiniz?`)) {
      this.commentDeleted.emit(comment.id);
    }
  }
}
