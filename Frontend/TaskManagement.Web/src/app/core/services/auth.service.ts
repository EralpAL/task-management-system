import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { AuthResponse, LoginDto, RegisterDto, UserProfile } from '../models/user.models';
import { timer, Observable, tap, catchError, throwError, map } from 'rxjs';
import { NotificationService } from './notification.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly notificationService = inject(NotificationService);
  private autoLogoutTimer?: any;

  readonly isAuthenticated = signal<boolean>(false);
  readonly currentUser = signal<UserProfile | null>(null);

  constructor() {
    // Initialize authentication status
    this.checkInitialAuthStatus();
    this.initAutoLogout();
  }

  private checkInitialAuthStatus(): void {

    const token = localStorage.getItem('accessToken');
    const expiresAt = this.getExpiresAt();

    if (token && expiresAt && Date.now() < expiresAt) {
      this.isAuthenticated.set(true);

    } else {
      // Clear invalid/expired tokens
      this.clearSession();

    }

  }

  login(dto: LoginDto): Observable<AuthResponse> {
    return this.http.post<any>(`${environment.apiUrl}/auth/login`, dto).pipe(
      map(response => {
        const data: AuthResponse = response.data;
        if (!data?.token) throw new Error('Missing session token');
        const expiresAt = Date.parse(data.expiresAt ?? '');
        if (!(expiresAt > Date.now())) throw new Error('Invalid session expiration time');
        this.setSession({ token: data.token, expiresInSeconds: (expiresAt - Date.now()) / 1000 });
        this.currentUser.set(data.user ?? null);
        return data;
      }),
      catchError(error => {

        const errorMsg = this.parseErrorMessage(error);
        this.notificationService.showError(errorMsg, 'OK', 5000);
        return throwError(() => error);
      })
    );
  }

  register(dto: RegisterDto): Observable<AuthResponse> {
    return this.http.post<any>(`${environment.apiUrl}/auth/register`, dto).pipe(
      map(response => {
        // Backend returns ApiResponseDto<AuthResponseDto> - data is in Data field
        const data = response?.Data ?? response?.data ?? response;
        return {
          token: data?.token ?? data?.accessToken ?? data?.Token ?? data?.AccessToken ?? '',
          expiresAt: data?.expiresAt ?? data?.expires,
          refreshToken: data?.refreshToken,
          user: data?.user ?? data?.User
        };
      }),
      catchError(error => {
        const errorMsg = this.parseErrorMessage(error);
        this.notificationService.showError(errorMsg || 'Registration failed. Check your details and try again.', 'OK', 5000);
        return throwError(() => error);
      })
    );
  }

  getCurrentUser(): Observable<UserProfile> {
    return this.http.get<{data: UserProfile}>(`${environment.apiUrl}/auth/profile`).pipe(
      map(response => response.data),
      tap(user => this.currentUser.set(user)),
      catchError(error => {

        return throwError(() => error);
      })
    );
  }

  logout(): void {
    this.clearSession();
    this.router.navigateByUrl('/login');
    this.notificationService.showInfo('Signed out successfully.', 'OK', 3000);

  }

  private clearSession(): void {
    this.clearAutoLogout();
    localStorage.removeItem('accessToken');
    localStorage.removeItem('expiresAt');
    this.isAuthenticated.set(false);
    this.currentUser.set(null);
  }

  private initAutoLogout(): void {
    const token = this.getToken();
    this.isAuthenticated.set(!!token);
    const expiresAt = this.getExpiresAt();
    if (expiresAt) {
      const msLeft = expiresAt - Date.now();
      if (msLeft > 0) {
        this.setupAutoLogout(msLeft / 1000);
      }
    }
  }

  checkAuthStatus(): boolean {
    return this.isLoggedIn();
  }

  setSession(params: { accessToken?: string; token?: string; expiresInSeconds?: number }): void {
    const token = params.accessToken ?? params.token;
    if (!token) {
      throw new Error('Missing session token.');
    }
    const expiresIn = params.expiresInSeconds ?? 86400; // 1 day default
    const expiresAt = Date.now() + expiresIn * 1000;
    localStorage.setItem('accessToken', token);
    localStorage.setItem('expiresAt', String(expiresAt));
    this.isAuthenticated.set(true);
    this.setupAutoLogout(expiresIn);
  }

  getToken(): string | null {
    const token = localStorage.getItem('accessToken');
    const expiresAt = this.getExpiresAt();
    if (!token) return null;
    if (expiresAt && Date.now() > expiresAt) {
      this.logout();
      return null;
    }
    return token;
  }

  isLoggedIn(): boolean {
    const token = localStorage.getItem('accessToken');
    const expiresAt = this.getExpiresAt();
    const loggedIn = !!token && (!expiresAt || Date.now() < expiresAt);
    this.isAuthenticated.set(loggedIn);
    return loggedIn;
  }

  private getExpiresAt(): number | null {
    const val = localStorage.getItem('expiresAt');
    return val ? Number(val) : null;
  }

  private parseErrorMessage(error: any): string {
    if (error?.error) {
      // ASP.NET Core validation errors (ModelState/ProblemDetails)
      if (error.error.errors) {
        const validationErrors: string[] = [];
        Object.keys(error.error.errors).forEach(field => {
          const fieldErrors = error.error.errors[field];
          if (Array.isArray(fieldErrors)) {
            validationErrors.push(...fieldErrors);
          }
        });
        if (validationErrors.length > 0) {
          return validationErrors.join(', ');
        }
      }

      // Single error message
      if (error.error.message || error.error.title) {
        return error.error.message || error.error.title;
      }
    }

    return 'Sign-in failed. Check your credentials and try again.';
  }

  private setupAutoLogout(expiresInSeconds: number): void {
    this.clearAutoLogout();

    const logoutTime = expiresInSeconds * 1000;

    if (logoutTime > 0) {
      this.autoLogoutTimer = timer(logoutTime).subscribe(() => {
        this.logout();
      });
    }
  }

  private clearAutoLogout(): void {
    if (this.autoLogoutTimer) {
      this.autoLogoutTimer.unsubscribe();
      this.autoLogoutTimer = undefined;
    }
  }

}
