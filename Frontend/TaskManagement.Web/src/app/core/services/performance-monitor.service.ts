import { Injectable } from '@angular/core';

interface PerformanceMetric {
  name: string;
  value: number;
  timestamp: number;
  type: 'navigation' | 'resource' | 'measure' | 'custom';
}

@Injectable({
  providedIn: 'root'
})
export class PerformanceMonitorService {
  private metrics: PerformanceMetric[] = [];
  private observers: PerformanceObserver[] = [];

  constructor() {
    this.initializeObservers();
  }

  private initializeObservers(): void {
    if (typeof window === 'undefined' || !window.PerformanceObserver) {
      return;
    }

    try {
      // Navigation timing observer
      const navObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'navigation') {
            const navEntry = entry as PerformanceNavigationTiming;
            this.recordMetric('page_load_time', navEntry.loadEventEnd - navEntry.startTime, 'navigation');
            this.recordMetric('dom_content_loaded', navEntry.domContentLoadedEventEnd - navEntry.startTime, 'navigation');
            this.recordMetric('first_paint', navEntry.loadEventStart - navEntry.startTime, 'navigation');
          }
        }
      });
      navObserver.observe({ entryTypes: ['navigation'] });
      this.observers.push(navObserver);

      // Resource timing observer
      const resourceObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'resource') {
            const resourceEntry = entry as PerformanceResourceTiming;
            this.recordMetric(`resource_${resourceEntry.name}`, resourceEntry.duration, 'resource');
          }
        }
      });
      resourceObserver.observe({ entryTypes: ['resource'] });
      this.observers.push(resourceObserver);

      // Measure observer
      const measureObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'measure') {
            this.recordMetric(entry.name, entry.duration, 'measure');
          }
        }
      });
      measureObserver.observe({ entryTypes: ['measure'] });
      this.observers.push(measureObserver);

    } catch (error) {
      console.warn('Performance monitoring not fully supported:', error);
    }
  }

  // Record custom performance metric
  recordMetric(name: string, value: number, type: PerformanceMetric['type'] = 'custom'): void {
    const metric: PerformanceMetric = {
      name,
      value,
      timestamp: Date.now(),
      type
    };

    this.metrics.push(metric);

    // Keep only last 100 metrics
    if (this.metrics.length > 100) {
      this.metrics = this.metrics.slice(-100);
    }

    // Log significant performance issues
    if (value > 3000 && type === 'navigation') {
      console.warn(`Slow ${name}: ${value}ms`);
    }
  }

  // Start timing a custom operation
  startTiming(name: string): void {
    if (typeof performance !== 'undefined' && performance.mark) {
      performance.mark(`${name}_start`);
    }
  }

  // End timing and record metric
  endTiming(name: string): number {
    if (typeof performance !== 'undefined' && performance.mark && performance.measure) {
      const endMark = `${name}_end`;
      const measureName = `${name}_duration`;
      
      performance.mark(endMark);
      performance.measure(measureName, `${name}_start`, endMark);
      
      const measure = performance.getEntriesByName(measureName)[0];
      if (measure) {
        this.recordMetric(name, measure.duration, 'measure');
        return measure.duration;
      }
    }
    return 0;
  }

  // Time a function execution
  timeFunction<T>(name: string, fn: () => T): T {
    this.startTiming(name);
    const result = fn();
    this.endTiming(name);
    return result;
  }

  // Time an async function execution
  async timeAsyncFunction<T>(name: string, fn: () => Promise<T>): Promise<T> {
    this.startTiming(name);
    try {
      const result = await fn();
      this.endTiming(name);
      return result;
    } catch (error) {
      this.endTiming(name);
      throw error;
    }
  }

  // Get all metrics
  getMetrics(): PerformanceMetric[] {
    return [...this.metrics];
  }

  // Get metrics by type
  getMetricsByType(type: PerformanceMetric['type']): PerformanceMetric[] {
    return this.metrics.filter(metric => metric.type === type);
  }

  // Get average for a specific metric
  getAverageMetric(name: string): number {
    const matchingMetrics = this.metrics.filter(metric => metric.name === name);
    if (matchingMetrics.length === 0) return 0;
    
    const sum = matchingMetrics.reduce((acc, metric) => acc + metric.value, 0);
    return sum / matchingMetrics.length;
  }

  // Get performance summary
  getSummary(): any {
    const summary: any = {
      totalMetrics: this.metrics.length,
      types: {},
      slowOperations: []
    };

    // Group by type
    for (const metric of this.metrics) {
      if (!summary.types[metric.type]) {
        summary.types[metric.type] = {
          count: 0,
          averageValue: 0,
          maxValue: 0
        };
      }
      
      const typeStats = summary.types[metric.type];
      typeStats.count++;
      typeStats.maxValue = Math.max(typeStats.maxValue, metric.value);
    }

    // Calculate averages
    for (const type in summary.types) {
      const typeMetrics = this.metrics.filter(m => m.type === type);
      const sum = typeMetrics.reduce((acc, m) => acc + m.value, 0);
      summary.types[type].averageValue = sum / typeMetrics.length;
    }

    // Find slow operations (>1000ms)
    summary.slowOperations = this.metrics
      .filter(metric => metric.value > 1000)
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);

    return summary;
  }

  // Clear all metrics
  clearMetrics(): void {
    this.metrics = [];
  }

  // Cleanup observers
  destroy(): void {
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];
  }
}
