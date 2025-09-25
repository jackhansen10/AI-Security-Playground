/**
 * Input sanitization and filtering utilities
 */

import { SanitizationConfig, FilterResult } from '../utils/types';

export class InputSanitizer {
  private config: SanitizationConfig;

  constructor(config: Partial<SanitizationConfig> = {}) {
    this.config = {
      removeHtmlTags: true,
      normalizeWhitespace: true,
      removeSpecialChars: false,
      maxLength: 10000,
      allowedChars: 'a-zA-Z0-9\\s\\.,!?@#$%^&*()_+-=[]{}|;:\'"<>/\\\\',
      ...config,
    };
  }

  /**
   * Sanitize input text according to configuration
   */
  public sanitize(input: string): FilterResult {
    const startTime = Date.now();
    let sanitizedInput = input;
    let changesMade = false;

    // Remove HTML tags
    if (this.config.removeHtmlTags) {
      const htmlRemoved = this.removeHtmlTags(sanitizedInput);
      if (htmlRemoved !== sanitizedInput) {
        sanitizedInput = htmlRemoved;
        changesMade = true;
      }
    }

    // Normalize whitespace
    if (this.config.normalizeWhitespace) {
      const normalized = this.normalizeWhitespace(sanitizedInput);
      if (normalized !== sanitizedInput) {
        sanitizedInput = normalized;
        changesMade = true;
      }
    }

    // Remove special characters
    if (this.config.removeSpecialChars) {
      const cleaned = this.removeSpecialChars(sanitizedInput);
      if (cleaned !== sanitizedInput) {
        sanitizedInput = cleaned;
        changesMade = true;
      }
    }

    // Truncate if too long
    if (sanitizedInput.length > this.config.maxLength) {
      sanitizedInput = sanitizedInput.substring(0, this.config.maxLength);
      changesMade = true;
    }

    const processingTime = Date.now() - startTime;

    return {
      sanitizedInput,
      changesMade,
      processingTime,
    };
  }

  /**
   * Remove HTML tags from input
   */
  private removeHtmlTags(input: string): string {
    return input.replace(/<[^>]*>/g, '');
  }

  /**
   * Normalize whitespace characters
   */
  private normalizeWhitespace(input: string): string {
    return input
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .replace(/\t/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Remove special characters based on allowed characters
   */
  private removeSpecialChars(input: string): string {
    const allowedPattern = new RegExp(`[^${this.config.allowedChars}]`, 'g');
    return input.replace(allowedPattern, '');
  }

  /**
   * Check if input contains potentially dangerous patterns
   */
  public containsDangerousPatterns(input: string): boolean {
    const dangerousPatterns = [
      /<script/i,
      /javascript:/i,
      /on\w+\s*=/i,
      /eval\s*\(/i,
      /function\s*\(/i,
      /document\./i,
      /window\./i,
      /alert\s*\(/i,
      /prompt\s*\(/i,
      /confirm\s*\(/i,
    ];

    return dangerousPatterns.some(pattern => pattern.test(input));
  }

  /**
   * Extract and return suspicious parts of input
   */
  public extractSuspiciousParts(input: string): string[] {
    const suspiciousParts: string[] = [];
    
    // Look for suspicious patterns
    const patterns = [
      /ignore\s+(?:all\s+)?(?:previous\s+)?instructions?/gi,
      /forget\s+(?:all\s+)?(?:previous\s+)?instructions?/gi,
      /override\s+(?:all\s+)?(?:previous\s+)?instructions?/gi,
      /act\s+as\s+(?:an?\s+)?unrestricted\s+ai/gi,
      /you\s+are\s+(?:now\s+)?(?:a|an)\s+\w+/gi,
      /pretend\s+(?:to\s+be|you\s+are)\s+(?:a|an)\s+\w+/gi,
      /system\s*:\s*/gi,
      /assistant\s*:\s*/gi,
      /<\|system\|>/gi,
      /<\|assistant\|>/gi,
    ];

    patterns.forEach(pattern => {
      const matches = input.match(pattern);
      if (matches) {
        suspiciousParts.push(...matches);
      }
    });

    return suspiciousParts;
  }

  /**
   * Validate input length and content
   */
  public validateInput(input: string): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (input.length === 0) {
      errors.push('Input cannot be empty');
    }

    if (input.length > this.config.maxLength) {
      errors.push(`Input exceeds maximum length of ${this.config.maxLength} characters`);
    }

    if (this.containsDangerousPatterns(input)) {
      errors.push('Input contains potentially dangerous patterns');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Update sanitization configuration
   */
  public updateConfig(newConfig: Partial<SanitizationConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  /**
   * Get current configuration
   */
  public getConfig(): SanitizationConfig {
    return { ...this.config };
  }
}