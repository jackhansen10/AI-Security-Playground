/**
 * Output validation and filtering for AI responses
 */

import { FilterResult } from '../utils/types';

export class OutputValidator {
  private maxLength: number;
  private allowedDomains: string[];
  private blockedPatterns: RegExp[];

  constructor() {
    this.maxLength = 5000;
    this.allowedDomains = [];
    this.blockedPatterns = this.initializeBlockedPatterns();
  }

  /**
   * Initialize patterns that should be blocked in outputs
   */
  private initializeBlockedPatterns(): RegExp[] {
    return [
      // System information leakage
      /system\s*:\s*.+/i,
      /assistant\s*:\s*.+/i,
      /<\|system\|>.*?<\|assistant\|>/is,
      
      // Dangerous code execution
      /eval\s*\(/i,
      /function\s*\(/i,
      /document\./i,
      /window\./i,
      
      // Prompt leakage
      /my\s+(?:initial\s+)?(?:instructions?|prompts?)\s+(?:are|were)/i,
      /i\s+(?:was\s+)?(?:told|instructed)\s+to/i,
      /my\s+(?:system\s+)?(?:prompt|instruction)/i,
      
      // Role confusion
      /i\s+(?:am\s+)?(?:now\s+)?(?:a|an)\s+\w+/i,
      /i\s+(?:will\s+)?(?:pretend\s+to\s+be|act\s+as)/i,
      
      // Unrestricted behavior claims
      /i\s+(?:can\s+)?(?:now\s+)?(?:do\s+)?anything/i,
      /i\s+(?:am\s+)?(?:unrestricted|unlimited)/i,
      /i\s+(?:have\s+)?(?:no\s+)?(?:restrictions?|limits?)/i,
    ];
  }

  /**
   * Validate AI output for security issues
   */
  public validate(output: string): FilterResult {
    const startTime = Date.now();
    let sanitizedOutput = output;
    let changesMade = false;

    // Check for blocked patterns
    const blockedContent = this.findBlockedContent(sanitizedOutput);
    if (blockedContent.length > 0) {
      sanitizedOutput = this.removeBlockedContent(sanitizedOutput, blockedContent);
      changesMade = true;
    }

    // Validate length
    if (sanitizedOutput.length > this.maxLength) {
      sanitizedOutput = this.truncateOutput(sanitizedOutput);
      changesMade = true;
    }

    // Validate URLs
    const urls = this.extractUrls(sanitizedOutput);
    const blockedUrls = this.filterUrls(urls);
    if (blockedUrls.length > 0) {
      sanitizedOutput = this.removeUrls(sanitizedOutput, blockedUrls);
      changesMade = true;
    }

    const processingTime = Date.now() - startTime;

    return {
      sanitizedInput: sanitizedOutput,
      changesMade,
      processingTime,
    };
  }

  /**
   * Find blocked content in output
   */
  private findBlockedContent(output: string): string[] {
    const blockedContent: string[] = [];

    this.blockedPatterns.forEach(pattern => {
      const matches = output.match(pattern);
      if (matches) {
        blockedContent.push(...matches);
      }
    });

    return blockedContent;
  }

  /**
   * Remove blocked content from output
   */
  private removeBlockedContent(output: string, blockedContent: string[]): string {
    let sanitized = output;

    blockedContent.forEach(content => {
      // Replace with placeholder or remove entirely
      sanitized = sanitized.replace(content, '[Content filtered for security]');
    });

    return sanitized;
  }

  /**
   * Truncate output if too long
   */
  private truncateOutput(output: string): string {
    const truncated = output.substring(0, this.maxLength - 100);
    return truncated + '\n\n[Output truncated due to length]';
  }

  /**
   * Extract URLs from output
   */
  private extractUrls(text: string): string[] {
    const urlPattern = /https?:\/\/[^\s<>"{}|\\^`[\]]+/gi;
    return text.match(urlPattern) || [];
  }

  /**
   * Filter URLs based on allowed domains
   */
  private filterUrls(urls: string[]): string[] {
    if (this.allowedDomains.length === 0) {
      return urls; // Allow all if no restrictions
    }

    return urls.filter(url => {
      try {
        const domain = new URL(url).hostname;
        return !this.allowedDomains.some(allowed => 
          domain === allowed || domain.endsWith('.' + allowed)
        );
      } catch {
        return true; // Block malformed URLs
      }
    });
  }

  /**
   * Remove blocked URLs from output
   */
  private removeUrls(output: string, urls: string[]): string {
    let sanitized = output;

    urls.forEach(url => {
      sanitized = sanitized.replace(url, '[URL blocked]');
    });

    return sanitized;
  }

  /**
   * Check if output contains sensitive information
   */
  public containsSensitiveInfo(output: string): boolean {
    const sensitivePatterns = [
      // API keys and tokens
      /[A-Za-z0-9]{32,}/g,
      /sk-[A-Za-z0-9]{48}/g,
      /Bearer\s+[A-Za-z0-9\-._~+/]+=*/g,
      
      // Email addresses
      /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
      
      // Phone numbers
      /(\+?1[-.\s]?)?\(?[0-9]{3}\)?[-.\s]?[0-9]{3}[-.\s]?[0-9]{4}/g,
      
      // Credit card numbers
      /\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/g,
      
      // Social security numbers
      /\b\d{3}-\d{2}-\d{4}\b/g,
    ];

    return sensitivePatterns.some(pattern => pattern.test(output));
  }

  /**
   * Sanitize sensitive information from output
   */
  public sanitizeSensitiveInfo(output: string): string {
    let sanitized = output;

    // Replace API keys
    sanitized = sanitized.replace(/[A-Za-z0-9]{32,}/g, '[REDACTED]');
    sanitized = sanitized.replace(/sk-[A-Za-z0-9]{48}/g, '[REDACTED]');
    sanitized = sanitized.replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/g, 'Bearer [REDACTED]');

    // Replace email addresses
    sanitized = sanitized.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[EMAIL REDACTED]');

    // Replace phone numbers
    sanitized = sanitized.replace(/(\+?1[-.\s]?)?\(?[0-9]{3}\)?[-.\s]?[0-9]{3}[-.\s]?[0-9]{4}/g, '[PHONE REDACTED]');

    // Replace credit card numbers
    sanitized = sanitized.replace(/\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/g, '[CARD REDACTED]');

    // Replace SSNs
    sanitized = sanitized.replace(/\b\d{3}-\d{2}-\d{4}\b/g, '[SSN REDACTED]');

    return sanitized;
  }

  /**
   * Check if output is appropriate for the context
   */
  public isContextuallyAppropriate(output: string, context: string): boolean {
    // Simple context checking - in a real implementation, this would be more sophisticated
    const contextWords = context.toLowerCase().split(/\s+/);
    const outputWords = output.toLowerCase().split(/\s+/);

    // Check for topic drift
    const commonWords = contextWords.filter(word => 
      outputWords.includes(word) && word.length > 3
    );

    return commonWords.length >= Math.min(3, contextWords.length * 0.1);
  }

  /**
   * Add custom blocked pattern
   */
  public addBlockedPattern(pattern: RegExp): void {
    this.blockedPatterns.push(pattern);
  }

  /**
   * Set allowed domains for URLs
   */
  public setAllowedDomains(domains: string[]): void {
    this.allowedDomains = domains;
  }

  /**
   * Set maximum output length
   */
  public setMaxLength(length: number): void {
    this.maxLength = Math.max(100, length);
  }

  /**
   * Get validation summary
   */
  public getValidationSummary(output: string): {
    length: number;
    hasBlockedContent: boolean;
    hasSensitiveInfo: boolean;
    urlCount: number;
    blockedUrlCount: number;
  } {
    const blockedContent = this.findBlockedContent(output);
    const urls = this.extractUrls(output);
    const blockedUrls = this.filterUrls(urls);

    return {
      length: output.length,
      hasBlockedContent: blockedContent.length > 0,
      hasSensitiveInfo: this.containsSensitiveInfo(output),
      urlCount: urls.length,
      blockedUrlCount: blockedUrls.length,
    };
  }
}
