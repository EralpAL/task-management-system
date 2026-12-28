import { Injectable, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { NotificationService } from './notification.service';

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
  statusCode: number;
}

@Injectable({ providedIn: 'root' })
export class ErrorHandlerService {
  private readonly notificationService = inject(NotificationService);

  handle(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      return this.handleHttpError(error);
    }
    
    console.error('Unknown error:', error);
    return 'Bilinmeyen bir hata oluştu';
  }

  private handleHttpError(error: HttpErrorResponse): string {

    switch (error.status) {
      case 0:
        return 'Sunucuya bağlanılamıyor. İnternet bağlantınızı kontrol edin.';
      case 400:
        return this.handleValidationError(error);
      case 401:
        return 'Oturum süreniz dolmuş. Lütfen tekrar giriş yapın.';
      case 403:
        return 'Bu işlem için yetkiniz bulunmuyor.';
      case 404:
        return 'İstenen kaynak bulunamadı.';
      case 409:
        return 'Bu kayıt zaten mevcut.';
      case 422:
        return 'Gönderilen veriler geçersiz.';
      case 500:
        return 'Sunucu hatası oluştu. Lütfen daha sonra tekrar deneyin.';
      case 503:
        return 'Sunucu şu anda bakımda. Lütfen daha sonra tekrar deneyin.';
      default:
        return error.error?.message || `HTTP ${error.status} - ${error.statusText}`;
    }
  }

  private handleValidationError(error: HttpErrorResponse): string {
    const apiError = error.error as ApiError;
    
    if (apiError?.errors) {
      // Handle validation errors from ASP.NET Core
      const validationMessages: string[] = [];
      
      Object.keys(apiError.errors).forEach(field => {
        const fieldErrors = apiError.errors![field];
        validationMessages.push(...fieldErrors);
      });
      
      if (validationMessages.length > 0) {
        return validationMessages.join(' ');
      }
    }
    
    return apiError?.message || 'Gönderilen veriler geçersiz.';
  }

  // Global error handler for unhandled errors
  handleGlobalError(error: any): void {
    console.error('Global error:', error);
    
    const message = this.handle(error);
    this.notificationService.showError(message, 'Tamam', 5000);
  }

  // Specific method for handling API validation errors in forms
  getValidationErrors(error: HttpErrorResponse): Record<string, string[]> {
    if (error.status === 400) {
      const apiError = error.error as ApiError;
      return apiError?.errors || {};
    }
    return {};
  }
}


