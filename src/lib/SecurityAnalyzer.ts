/**
 * Main security analyzer that coordinates all detection and filtering mechanisms
 */

import { PatternDetector, SemanticAnalyzer } from './detectors';
import { InputSanitizer, OutputValidator } from './filters';
import { IPRateLimiter } from './utils/rateLimit';
import { securityLogger } from './utils/logger';
import {
  AnalysisResult,
  AnalysisRequest,
  DetectionConfig,
  SanitizationConfig,
  SecurityThreat,
  RiskLevel,
} from './utils/types';

export class SecurityAnalyzer {
  private patternDetector: PatternDetector;
  private semanticAnalyzer: SemanticAnalyzer;
  private inputSanitizer: InputSanitizer;
  private outputValidator: OutputValidator;
  private rateLimiter: IPRateLimiter;

  constructor() {
    this.patternDetector = new PatternDetector();
    this.semanticAnalyzer = new SemanticAnalyzer();
    this.inputSanitizer = new InputSanitizer();
    this.outputValidator = new OutputValidator();
    this.rateLimiter = new IPRateLimiter();
  }

  /**
   * Analyze input for security threats
   */
  public async analyze(request: AnalysisRequest): Promise<AnalysisResult> {
    const startTime = Date.now();

    try {
      // Check rate limiting
      const clientIP = this.extractClientIP(request);
      if (this.rateLimiter.checkIP(clientIP)) {
        securityLogger.logRateLimitExceeded(clientIP, 100, request.userId, clientIP);
        return this.createBlockedResult('Rate limit exceeded', startTime);
      }

      // Validate input
      const validation = this.inputSanitizer.validateInput(request.input);
      if (!validation.isValid) {
        securityLogger.logInputBlocked(
          validation.errors.join(', '),
          request.input,
          request.userId,
          clientIP
        );
        return this.createBlockedResult(validation.errors.join(', '), startTime);
      }

      // Sanitize input if enabled
      let processedInput = request.input;
      if (request.enableSanitization) {
        const sanitizationResult = this.inputSanitizer.sanitize(request.input);
        processedInput = sanitizationResult.sanitizedInput;
      }

      // Run threat detection
      const threats = await this.detectThreats(processedInput, request.config);

      // Determine overall risk level
      const riskLevel = this.determineOverallRiskLevel(threats);
      const isBlocked = this.shouldBlockInput(threats, riskLevel);

      // Log threat detection if any threats found
      if (threats.length > 0) {
        threats.forEach(threat => {
          securityLogger.logThreatDetection(
            threat.type,
            threat.risk,
            request.input,
            request.userId,
            clientIP
          );
        });
      }

      // Generate recommendations
      const recommendations = this.generateRecommendations(threats, riskLevel);

      const processingTime = Date.now() - startTime;

      return {
        isBlocked,
        riskLevel,
        threats,
        sanitizedInput: processedInput,
        processingTime,
        confidence: this.calculateOverallConfidence(threats),
        recommendations,
      };
    } catch (error) {
      securityLogger.logSystemError(
        error as Error,
        'SecurityAnalyzer.analyze',
        request.userId,
        this.extractClientIP(request)
      );

      return this.createErrorResult(error as Error, startTime);
    }
  }

  /**
   * Detect threats using all available detectors
   */
  private async detectThreats(
    input: string,
    config?: Partial<DetectionConfig>
  ): Promise<SecurityThreat[]> {
    const allThreats: SecurityThreat[] = [];

    // Pattern-based detection
    if (config?.enablePatternDetection !== false) {
      const patternResult = await this.patternDetector.analyze(input);
      allThreats.push(...patternResult.threats);
    }

    // Semantic analysis
    if (config?.enableSemanticAnalysis !== false) {
      const semanticResult = await this.semanticAnalyzer.analyze(input);
      allThreats.push(...semanticResult.threats);
    }

    // Remove duplicates based on threat type and confidence
    return this.deduplicateThreats(allThreats);
  }

  /**
   * Determine overall risk level from detected threats
   */
  private determineOverallRiskLevel(threats: SecurityThreat[]): RiskLevel {
    if (threats.length === 0) return 'low';

    const riskLevels: RiskLevel[] = threats.map(t => t.risk);
    
    if (riskLevels.includes('critical')) return 'critical';
    if (riskLevels.includes('high')) return 'high';
    if (riskLevels.includes('medium')) return 'medium';
    return 'low';
  }

  /**
   * Determine if input should be blocked
   */
  private shouldBlockInput(threats: SecurityThreat[], riskLevel: RiskLevel): boolean {
    // Block critical and high-risk threats
    if (riskLevel === 'critical' || riskLevel === 'high') {
      return true;
    }

    // Block if multiple medium-risk threats detected
    const mediumThreats = threats.filter(t => t.risk === 'medium');
    if (mediumThreats.length >= 2) {
      return true;
    }

    // Block if high-confidence threat detected
    const highConfidenceThreats = threats.filter(t => t.confidence > 0.8);
    if (highConfidenceThreats.length > 0) {
      return true;
    }

    return false;
  }

  /**
   * Calculate overall confidence from threats
   */
  private calculateOverallConfidence(threats: SecurityThreat[]): number {
    if (threats.length === 0) return 0;

    const totalConfidence = threats.reduce((sum, threat) => sum + threat.confidence, 0);
    return totalConfidence / threats.length;
  }

  /**
   * Generate security recommendations
   */
  private generateRecommendations(threats: SecurityThreat[], riskLevel: RiskLevel): string[] {
    const recommendations: string[] = [];

    if (riskLevel === 'critical' || riskLevel === 'high') {
      recommendations.push('Input blocked due to high security risk');
      recommendations.push('Consider reviewing input for malicious content');
    }

    if (threats.some(t => t.type === 'direct_instruction_override')) {
      recommendations.push('Avoid using instruction override phrases');
    }

    if (threats.some(t => t.type === 'role_playing_injection')) {
      recommendations.push('Avoid role-playing scenarios that bypass safety measures');
    }

    if (threats.some(t => t.type === 'system_command_injection')) {
      recommendations.push('Do not attempt to inject system commands');
    }

    if (threats.length === 0) {
      recommendations.push('Input appears safe - no threats detected');
    }

    return recommendations;
  }

  /**
   * Remove duplicate threats
   */
  private deduplicateThreats(threats: SecurityThreat[]): SecurityThreat[] {
    const seen = new Set<string>();
    return threats.filter(threat => {
      const key = `${threat.type}_${threat.description}`;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  /**
   * Extract client IP from request
   */
  private extractClientIP(request: AnalysisRequest): string {
    // In a real implementation, this would extract from request headers
    return '127.0.0.1';
  }

  /**
   * Create blocked result
   */
  private createBlockedResult(reason: string, startTime: number): AnalysisResult {
    return {
      isBlocked: true,
      riskLevel: 'high',
      threats: [],
      sanitizedInput: '',
      processingTime: Date.now() - startTime,
      confidence: 1.0,
      recommendations: [`Input blocked: ${reason}`],
    };
  }

  /**
   * Create error result
   */
  private createErrorResult(error: Error, startTime: number): AnalysisResult {
    return {
      isBlocked: true,
      riskLevel: 'high',
      threats: [],
      sanitizedInput: '',
      processingTime: Date.now() - startTime,
      confidence: 0,
      recommendations: [`Analysis failed: ${error.message}`],
    };
  }

  /**
   * Update detection configuration
   */
  public updateDetectionConfig(config: Partial<DetectionConfig>): void {
    // Update individual detector configurations
    if (config.customPatterns) {
      config.customPatterns.forEach(pattern => {
        this.patternDetector.addCustomPattern('unknown', new RegExp(pattern, 'i'));
      });
    }
  }

  /**
   * Update sanitization configuration
   */
  public updateSanitizationConfig(config: Partial<SanitizationConfig>): void {
    this.inputSanitizer.updateConfig(config);
  }

  /**
   * Get current security metrics
   */
  public getSecurityMetrics(): {
    totalDetectors: number;
    activePatterns: number;
    rateLimitStatus: any;
  } {
    return {
      totalDetectors: 2, // PatternDetector + SemanticAnalyzer
      activePatterns: this.patternDetector.getPatterns('direct_instruction_override').length,
      rateLimitStatus: this.rateLimiter.getIPStatus('127.0.0.1'),
    };
  }
}
