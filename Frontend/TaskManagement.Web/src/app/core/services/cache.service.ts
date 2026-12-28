import { Injectable } from '@angular/core';
import { Observable, of, shareReplay, tap } from 'rxjs';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiry: number;
}

@Injectable({
  providedIn: 'root'
})
export class CacheService {
  private cache = new Map<string, CacheEntry<any>>();
  private observableCache = new Map<string, Observable<any>>();
  
  private readonly DEFAULT_EXPIRY = 5 * 60 * 1000; // 5 minutes

  set<T>(key: string, data: T, expiryMs: number = this.DEFAULT_EXPIRY): void {
    const entry: CacheEntry<T> = {
      data,
      timestamp: Date.now(),
      expiry: expiryMs
    };
    
    this.cache.set(key, entry);
  }

  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    
    if (!entry) {
      return null;
    }
    
    // Check if expired
    if (Date.now() - entry.timestamp > entry.expiry) {
      this.cache.delete(key);
      return null;
    }
    
    return entry.data;
  }

  has(key: string): boolean {
    const entry = this.cache.get(key);
    
    if (!entry) {
      return false;
    }
    
    // Check if expired
    if (Date.now() - entry.timestamp > entry.expiry) {
      this.cache.delete(key);
      return false;
    }
    
    return true;
  }

  delete(key: string): void {
    this.cache.delete(key);
    this.observableCache.delete(key);
  }

  clear(): void {
    this.cache.clear();
    this.observableCache.clear();
  }

  // Observable caching with shareReplay
  cacheObservable<T>(
    key: string, 
    observableFactory: () => Observable<T>,
    expiryMs: number = this.DEFAULT_EXPIRY
  ): Observable<T> {
    // Check if we have a cached observable
    if (this.observableCache.has(key) && this.has(key)) {
      return this.observableCache.get(key)!;
    }
    
    // Create new observable with caching
    const observable$ = observableFactory().pipe(
      tap(data => this.set(key, data, expiryMs)),
      shareReplay(1)
    );
    
    this.observableCache.set(key, observable$);
    return observable$;
  }

  // Get cached data or return observable
  getOrFetch<T>(
    key: string,
    fetchFn: () => Observable<T>,
    expiryMs: number = this.DEFAULT_EXPIRY
  ): Observable<T> {
    const cached = this.get<T>(key);
    
    if (cached !== null) {
      return of(cached);
    }
    
    return fetchFn().pipe(
      tap(data => this.set(key, data, expiryMs))
    );
  }

  // Invalidate cache entries by pattern
  invalidateByPattern(pattern: string): void {
    const regex = new RegExp(pattern);
    
    for (const key of this.cache.keys()) {
      if (regex.test(key)) {
        this.delete(key);
      }
    }
  }

  // Get cache statistics
  getStats(): { size: number; entries: string[] } {
    return {
      size: this.cache.size,
      entries: Array.from(this.cache.keys())
    };
  }

  // Clean expired entries
  cleanExpired(): void {
    const now = Date.now();
    
    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > entry.expiry) {
        this.delete(key);
      }
    }
  }
}
