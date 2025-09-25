/**
 * Security logging utilities
 */

import { SecurityEvent, RiskLevel } from './types';

export class SecurityLogger {
  private logLevel: 'debug' | 'info' | 'warn' | 'error';
  private logFile?: string;

  constructor(logLevel: 'debug' | 'info' | 'warn' | 'error' = 'info', logFile?: string) {
    this.logLevel = logLevel;
    this.logFile = logFile;
  }

  /**
   * Log a security event
   */
  public logEvent(event: SecurityEvent): void {
    const logEntry = {
      timestamp: event.timestamp.toISOString(),
      level: this.mapSeverityToLevel(event.severity),
      type: event.type,
      message: event.message,
      metadata: event.metadata,
      userId: event.userId,
      ipAddress: event.ipAddress,
    };

    this.writeLog(logEntry);
  }

  /**
   * Log threat detection
   */
  public logThreatDetection(
    threatType: string,
    riskLevel: RiskLevel,
    input: string,
    userId?: string,
    ipAddress?: string
  ): void {
    const event: SecurityEvent = {
      id: this.generateEventId(),
      timestamp: new Date(),
      type: 'threat_detected',
      severity: riskLevel,
      message: `Threat detected: ${threatType}`,
      metadata: {
        threatType,
        inputLength: input.length,
        inputHash: this.hashInput(input),
      },
      userId,
      ipAddress,
    };

    this.logEvent(event);
  }

  /**
   * Log input blocking
   */
  public logInputBlocked(
    reason: string,
    input: string,
    userId?: string,
    ipAddress?: string
  ): void {
    const event: SecurityEvent = {
      id: this.generateEventId(),
      timestamp: new Date(),
      type: 'input_blocked',
      severity: 'high',
      message: `Input blocked: ${reason}`,
      metadata: {
        reason,
        inputLength: input.length,
        inputHash: this.hashInput(input),
      },
      userId,
      ipAddress,
    };

    this.logEvent(event);
  }

  /**
   * Log rate limit exceeded
   */
  public logRateLimitExceeded(
    identifier: string,
    limit: number,
    userId?: string,
    ipAddress?: string
  ): void {
    const event: SecurityEvent = {
      id: this.generateEventId(),
      timestamp: new Date(),
      type: 'rate_limit_exceeded',
      severity: 'medium',
      message: `Rate limit exceeded for ${identifier}`,
      metadata: {
        identifier,
        limit,
      },
      userId,
      ipAddress,
    };

    this.logEvent(event);
  }

  /**
   * Log system error
   */
  public logSystemError(
    error: Error,
    context: string,
    userId?: string,
    ipAddress?: string
  ): void {
    const event: SecurityEvent = {
      id: this.generateEventId(),
      timestamp: new Date(),
      type: 'system_error',
      severity: 'high',
      message: `System error in ${context}: ${error.message}`,
      metadata: {
        errorName: error.name,
        errorStack: error.stack,
        context,
      },
      userId,
      ipAddress,
    };

    this.logEvent(event);
  }

  /**
   * Map severity to log level
   */
  private mapSeverityToLevel(severity: RiskLevel): string {
    const mapping: Record<RiskLevel, string> = {
      low: 'info',
      medium: 'warn',
      high: 'error',
      critical: 'error',
    };
    return mapping[severity];
  }

  /**
   * Write log entry to console and optionally to file
   */
  private writeLog(logEntry: any): void {
    const logString = JSON.stringify(logEntry);
    
    // Always log to console
    console.log(logString);

    // Log to file if configured
    if (this.logFile) {
      // In a real implementation, you would write to file here
      // For now, we'll just log to console
      console.log(`[FILE] ${logString}`);
    }
  }

  /**
   * Generate unique event ID
   */
  private generateEventId(): string {
    return `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Hash input for privacy (simple hash implementation)
   */
  private hashInput(input: string): string {
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
      const char = input.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(36);
  }

  /**
   * Set log level
   */
  public setLogLevel(level: 'debug' | 'info' | 'warn' | 'error'): void {
    this.logLevel = level;
  }

  /**
   * Set log file
   */
  public setLogFile(filePath: string): void {
    this.logFile = filePath;
  }

  /**
   * Get current log level
   */
  public getLogLevel(): string {
    return this.logLevel;
  }

  /**
   * Get current log file
   */
  public getLogFile(): string | undefined {
    return this.logFile;
  }
}

// Singleton instance for global use
export const securityLogger = new SecurityLogger();
