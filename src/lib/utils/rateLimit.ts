/**
 * Rate limiting utilities for preventing abuse
 */

import { RateLimitConfig } from './types';

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

export class RateLimiter {
  private store: Map<string, RateLimitEntry>;
  private config: RateLimitConfig;

  constructor(config: Partial<RateLimitConfig> = {}) {
    this.store = new Map();
    this.config = {
      windowMs: 15 * 60 * 1000, // 15 minutes
      maxRequests: 100,
      skipSuccessfulRequests: false,
      skipFailedRequests: false,
      ...config,
    };

    // Clean up expired entries every 5 minutes
    setInterval(() => this.cleanup(), 5 * 60 * 1000);
  }

  /**
   * Check if request should be rate limited
   */
  public isRateLimited(identifier: string): boolean {
    const now = Date.now();
    const entry = this.store.get(identifier);

    if (!entry) {
      // First request for this identifier
      this.store.set(identifier, {
        count: 1,
        resetTime: now + this.config.windowMs,
      });
      return false;
    }

    if (now > entry.resetTime) {
      // Window has expired, reset counter
      this.store.set(identifier, {
        count: 1,
        resetTime: now + this.config.windowMs,
      });
      return false;
    }

    // Check if limit exceeded
    if (entry.count >= this.config.maxRequests) {
      return true;
    }

    // Increment counter
    entry.count++;
    return false;
  }

  /**
   * Record a request (for tracking purposes)
   */
  public recordRequest(identifier: string, success: boolean = true): void {
    const entry = this.store.get(identifier);
    if (!entry) return;

    // Skip counting based on configuration
    if (success && this.config.skipSuccessfulRequests) return;
    if (!success && this.config.skipFailedRequests) return;

    // This is handled in isRateLimited, but we can add additional logic here
  }

  /**
   * Get current rate limit status for an identifier
   */
  public getStatus(identifier: string): {
    remaining: number;
    resetTime: number;
    isLimited: boolean;
  } {
    const entry = this.store.get(identifier);
    const now = Date.now();

    if (!entry || now > entry.resetTime) {
      return {
        remaining: this.config.maxRequests,
        resetTime: now + this.config.windowMs,
        isLimited: false,
      };
    }

    return {
      remaining: Math.max(0, this.config.maxRequests - entry.count),
      resetTime: entry.resetTime,
      isLimited: entry.count >= this.config.maxRequests,
    };
  }

  /**
   * Reset rate limit for an identifier
   */
  public reset(identifier: string): void {
    this.store.delete(identifier);
  }

  /**
   * Clean up expired entries
   */
  private cleanup(): void {
    const now = Date.now();
    for (const [identifier, entry] of this.store.entries()) {
      if (now > entry.resetTime) {
        this.store.delete(identifier);
      }
    }
  }

  /**
   * Get all active rate limit entries
   */
  public getAllEntries(): Map<string, RateLimitEntry> {
    return new Map(this.store);
  }

  /**
   * Update rate limit configuration
   */
  public updateConfig(newConfig: Partial<RateLimitConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  /**
   * Get current configuration
   */
  public getConfig(): RateLimitConfig {
    return { ...this.config };
  }
}

/**
 * IP-based rate limiter
 */
export class IPRateLimiter extends RateLimiter {
  constructor(config?: Partial<RateLimitConfig>) {
    super(config);
  }

  /**
   * Check rate limit for IP address
   */
  public checkIP(ip: string): boolean {
    return this.isRateLimited(`ip:${ip}`);
  }

  /**
   * Get rate limit status for IP
   */
  public getIPStatus(ip: string) {
    return this.getStatus(`ip:${ip}`);
  }
}

/**
 * User-based rate limiter
 */
export class UserRateLimiter extends RateLimiter {
  constructor(config?: Partial<RateLimitConfig>) {
    super(config);
  }

  /**
   * Check rate limit for user ID
   */
  public checkUser(userId: string): boolean {
    return this.isRateLimited(`user:${userId}`);
  }

  /**
   * Get rate limit status for user
   */
  public getUserStatus(userId: string) {
    return this.getStatus(`user:${userId}`);
  }
}

/**
 * Global rate limiter for system-wide limits
 */
export class GlobalRateLimiter extends RateLimiter {
  constructor(config?: Partial<RateLimitConfig>) {
    super(config);
  }

  /**
   * Check global rate limit
   */
  public checkGlobal(): boolean {
    return this.isRateLimited('global');
  }

  /**
   * Get global rate limit status
   */
  public getGlobalStatus() {
    return this.getStatus('global');
  }
}
