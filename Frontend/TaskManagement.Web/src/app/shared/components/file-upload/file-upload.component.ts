import { Component, Input, Output, EventEmitter, signal } from '@angular/core';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatCard, MatCardContent } from '@angular/material/card';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatTooltip } from '@angular/material/tooltip';
import { MatChip } from '@angular/material/chips';

export interface FileAttachment {
  id: string;
  name: string;
  size: number;
  type: string;
  url?: string;
  uploadProgress?: number;
  uploading?: boolean;
  error?: string;
}

@Component({
  selector: 'app-file-upload',
  standalone: true,
  imports: [
    MatIconButton,
    MatIcon,
    MatCard,
    MatCardContent,
    MatProgressBar,
    MatTooltip
  ],
  template: `
    <div class="file-upload-container">
      <div class="upload-area" 
           [class.dragover]="isDragOver()"
           (dragover)="onDragOver($event)"
           (dragleave)="onDragLeave($event)"
           (drop)="onDrop($event)"
           (click)="fileInput.click()">
        <div class="upload-content">
          <mat-icon class="upload-icon">cloud_upload</mat-icon>
          <p class="upload-text">
            Dosyaları buraya sürükleyin veya <strong>tıklayın</strong>
          </p>
          <p class="upload-hint">
            Maksimum {{ maxSizeMB }}MB, {{ allowedTypes.join(', ') }} formatları desteklenir
          </p>
        </div>
        
        <input 
          #fileInput
          type="file" 
          [multiple]="multiple"
          [accept]="allowedTypes.join(',')"
          (change)="onFileSelect($event)"
          style="display: none"
        />
      </div>

      @if (attachments().length > 0) {
        <div class="attachments-list">
          <h4>Eklenen Dosyalar ({{ attachments().length }})</h4>
          
          @for (file of attachments(); track file.id) {
            <mat-card class="attachment-card" [class.uploading]="file.uploading">
              <mat-card-content>
                <div class="attachment-info">
                  <div class="file-icon-name">
                    <mat-icon class="file-icon">{{ getFileIcon(file.type) }}</mat-icon>
                    <div class="file-details">
                      <span class="file-name" [matTooltip]="file.name">{{ file.name }}</span>
                      <span class="file-size">{{ formatFileSize(file.size) }}</span>
                    </div>
                  </div>
                  
                  <div class="attachment-actions">
                    @if (file.uploading) {
                      <mat-progress-bar 
                        mode="determinate" 
                        [value]="file.uploadProgress || 0"
                        class="upload-progress"
                      ></mat-progress-bar>
                      <span class="upload-status">{{ file.uploadProgress || 0 }}%</span>
                    } @else {
                      @if (file.url) {
                        <button mat-icon-button 
                                (click)="downloadFile(file)"
                                matTooltip="İndir">
                          <mat-icon>download</mat-icon>
                        </button>
                      }
                      <button mat-icon-button 
                              (click)="removeFile(file)"
                              matTooltip="Kaldır"
                              class="delete-button">
                        <mat-icon>delete</mat-icon>
                      </button>
                    }
                  </div>
                </div>
                
                @if (file.error) {
                  <div class="error-message">
                    <mat-icon>error</mat-icon>
                    {{ file.error }}
                  </div>
                }
              </mat-card-content>
            </mat-card>
          }
        </div>
      }

      @if (uploadError()) {
        <div class="upload-error">
          <mat-icon>error</mat-icon>
          {{ uploadError() }}
        </div>
      }
    </div>
  `,
  styles: [`
    .file-upload-container {
      width: 100%;
    }

    .upload-area {
      border: 2px dashed #ccc;
      border-radius: 8px;
      padding: 40px 20px;
      text-align: center;
      cursor: pointer;
      transition: all 0.3s ease;
      background-color: #fafafa;
    }

    .upload-area:hover {
      border-color: #1976d2;
      background-color: #f3f9ff;
    }

    .upload-area.dragover {
      border-color: #1976d2;
      background-color: #e3f2fd;
      transform: scale(1.02);
    }

    .upload-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
    }

    .upload-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: #999;
    }

    .upload-text {
      margin: 0;
      font-size: 1.1rem;
      color: #333;
    }

    .upload-hint {
      margin: 0;
      font-size: 0.9rem;
      color: #666;
    }

    .attachments-list {
      margin-top: 24px;
    }

    .attachments-list h4 {
      margin: 0 0 16px 0;
      font-size: 1rem;
      font-weight: 500;
      color: #333;
    }

    .attachment-card {
      margin-bottom: 8px;
      transition: all 0.2s ease;
    }

    .attachment-card.uploading {
      background-color: #f3f9ff;
      border-left: 4px solid #1976d2;
    }

    .attachment-info {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
    }

    .file-icon-name {
      display: flex;
      align-items: center;
      gap: 12px;
      flex: 1;
      min-width: 0;
    }

    .file-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
      color: #666;
    }

    .file-details {
      display: flex;
      flex-direction: column;
      min-width: 0;
      flex: 1;
    }

    .file-name {
      font-weight: 500;
      color: #333;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 300px;
    }

    .file-size {
      font-size: 0.8rem;
      color: #666;
    }

    .attachment-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .upload-progress {
      width: 100px;
    }

    .upload-status {
      font-size: 0.8rem;
      color: #1976d2;
      font-weight: 500;
      min-width: 35px;
    }

    .delete-button {
      color: #f44336;
    }

    .error-message {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #f44336;
      font-size: 0.8rem;
      margin-top: 8px;
      padding: 4px 0;
    }

    .error-message mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
    }

    .upload-error {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #f44336;
      background-color: #ffebee;
      border: 1px solid #ffcdd2;
      border-radius: 4px;
      padding: 12px;
      margin-top: 16px;
    }

    .upload-error mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    /* Dark theme support */
    :host-context(.dark-theme) .upload-area {
      background-color: #2c2c2c;
      border-color: #555;
    }

    :host-context(.dark-theme) .upload-area:hover {
      background-color: #1a237e;
      border-color: #3f51b5;
    }

    :host-context(.dark-theme) .upload-area.dragover {
      background-color: #1a237e;
    }

    :host-context(.dark-theme) .attachment-card.uploading {
      background-color: #1a237e;
    }

    @media (max-width: 768px) {
      .upload-area {
        padding: 30px 16px;
      }

      .attachment-info {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
      }

      .attachment-actions {
        align-self: flex-end;
      }

      .file-name {
        max-width: 250px;
      }
    }
  `]
})
export class FileUploadComponent {
  @Input() multiple = true;
  @Input() maxSizeMB = 10;
  @Input() allowedTypes = ['.pdf', '.doc', '.docx', '.txt', '.jpg', '.jpeg', '.png', '.gif'];
  @Input() existingAttachments: FileAttachment[] = [];

  @Output() filesChanged = new EventEmitter<FileAttachment[]>();
  @Output() fileUploaded = new EventEmitter<FileAttachment>();
  @Output() fileRemoved = new EventEmitter<FileAttachment>();

  protected readonly attachments = signal<FileAttachment[]>([]);
  protected readonly isDragOver = signal(false);
  protected readonly uploadError = signal<string | null>(null);

  ngOnInit(): void {
    this.attachments.set([...this.existingAttachments]);
  }

  ngOnChanges(): void {
    this.attachments.set([...this.existingAttachments]);
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver.set(false);
    
    const files = Array.from(event.dataTransfer?.files || []);
    this.handleFiles(files);
  }

  onFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files || []);
    this.handleFiles(files);
    
    // Reset input
    input.value = '';
  }

  private handleFiles(files: File[]): void {
    this.uploadError.set(null);
    
    for (const file of files) {
      if (!this.validateFile(file)) {
        continue;
      }

      const attachment: FileAttachment = {
        id: this.generateId(),
        name: file.name,
        size: file.size,
        type: file.type || this.getFileTypeFromName(file.name),
        uploading: true,
        uploadProgress: 0
      };

      // Add to list
      const current = this.attachments();
      this.attachments.set([...current, attachment]);

      // Simulate upload
      this.simulateUpload(attachment, file);
    }

    this.emitFilesChanged();
  }

  private validateFile(file: File): boolean {
    // Check file size
    if (file.size > this.maxSizeMB * 1024 * 1024) {
      this.uploadError.set(`Dosya boyutu ${this.maxSizeMB}MB'dan büyük olamaz: ${file.name}`);
      return false;
    }

    // Check file type
    const extension = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!this.allowedTypes.includes(extension)) {
      this.uploadError.set(`Desteklenmeyen dosya türü: ${file.name}`);
      return false;
    }

    return true;
  }

  private simulateUpload(attachment: FileAttachment, file: File): void {
    // Simulate upload progress
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 30;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        
        // Update attachment
        const current = this.attachments();
        const updated = current.map(a => 
          a.id === attachment.id 
            ? { 
                ...a, 
                uploading: false, 
                uploadProgress: 100,
                url: URL.createObjectURL(file) // In real app, this would be server URL
              }
            : a
        );
        this.attachments.set(updated);
        
        // Emit upload complete
        const completedAttachment = updated.find(a => a.id === attachment.id);
        if (completedAttachment) {
          this.fileUploaded.emit(completedAttachment);
        }
      } else {
        // Update progress
        const current = this.attachments();
        const updated = current.map(a => 
          a.id === attachment.id ? { ...a, uploadProgress: Math.round(progress) } : a
        );
        this.attachments.set(updated);
      }
    }, 200);
  }

  removeFile(attachment: FileAttachment): void {
    const current = this.attachments();
    const updated = current.filter(a => a.id !== attachment.id);
    this.attachments.set(updated);
    
    // Clean up URL if exists
    if (attachment.url && attachment.url.startsWith('blob:')) {
      URL.revokeObjectURL(attachment.url);
    }
    
    this.fileRemoved.emit(attachment);
    this.emitFilesChanged();
  }

  downloadFile(attachment: FileAttachment): void {
    if (!attachment.url) return;
    
    const link = document.createElement('a');
    link.href = attachment.url;
    link.download = attachment.name;
    link.click();
  }

  getFileIcon(type: string): string {
    if (type.startsWith('image/')) return 'image';
    if (type.includes('pdf')) return 'picture_as_pdf';
    if (type.includes('word') || type.includes('document')) return 'description';
    if (type.includes('spreadsheet') || type.includes('excel')) return 'table_chart';
    if (type.includes('presentation') || type.includes('powerpoint')) return 'slideshow';
    if (type.includes('text')) return 'article';
    if (type.includes('zip') || type.includes('archive')) return 'archive';
    return 'attach_file';
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }

  private getFileTypeFromName(filename: string): string {
    const extension = filename.split('.').pop()?.toLowerCase();
    const typeMap: Record<string, string> = {
      'pdf': 'application/pdf',
      'doc': 'application/msword',
      'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'txt': 'text/plain',
      'jpg': 'image/jpeg',
      'jpeg': 'image/jpeg',
      'png': 'image/png',
      'gif': 'image/gif'
    };
    
    return typeMap[extension || ''] || 'application/octet-stream';
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  private emitFilesChanged(): void {
    this.filesChanged.emit(this.attachments());
  }
}
