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
    return 'An unknown error occurred.';
  }

  private handleHttpError(error: HttpErrorResponse): string {

    switch (error.status) {
      case 0:
        return 'Cannot reach the server. Check your internet connection.';
      case 400:
        return this.handleValidationError(error);
      case 401:
        return 'Your session has expired. Please sign in again.';
      case 403:
        return 'You do not have permission to do this.';
      case 404:
        return 'The requested resource was not found.';
      case 409:
        return 'This record already exists.';
      case 422:
        return 'The submitted data is invalid.';
      case 500:
        return 'Server error. Try again later.';
      case 503:
        return 'The server is undergoing maintenance. Try again later.';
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
    
    return apiError?.message || 'The submitted data is invalid.';
  }

  // Global error handler for unhandled errors
  handleGlobalError(error: any): void {
    console.error('Global error:', error);
    
    const message = this.handle(error);
    this.notificationService.showError(message, 'OK', 5000);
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
