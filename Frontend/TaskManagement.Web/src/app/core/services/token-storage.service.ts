import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TokenStorageService {
  private readonly tokenKey = 'tm_token';
  private readonly expiryKey = 'tm_token_expiry';

  setToken(token: string, expiresIn?: number): void {
    localStorage.setItem(this.tokenKey, token);
    
    if (expiresIn) {
      const expiryTime = Date.now() + (expiresIn * 1000);
      localStorage.setItem(this.expiryKey, expiryTime.toString());
    }
  }

  getToken(): string | null {
    const token = localStorage.getItem(this.tokenKey);
    
    if (token && this.isTokenExpired()) {
      this.clear();
      return null;
    }
    
    return token;
  }

  isTokenExpired(): boolean {
    const expiry = localStorage.getItem(this.expiryKey);
    if (!expiry) return false;
    
    return Date.now() > parseInt(expiry);
  }

  getTokenExpiry(): number | null {
    const expiry = localStorage.getItem(this.expiryKey);
    return expiry ? parseInt(expiry) : null;
  }

  clear(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.expiryKey);
  }
}


