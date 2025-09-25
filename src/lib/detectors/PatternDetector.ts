/**
 * Pattern-based threat detection using regex patterns and heuristics
 */

import { SecurityThreat, ThreatType, RiskLevel, DetectorResult } from './types';

export class PatternDetector {
  private patterns: Map<ThreatType, RegExp[]>;
  private confidenceThresholds: Map<ThreatType, number>;

  constructor() {
    this.patterns = new Map();
    this.confidenceThresholds = new Map();
    this.initializePatterns();
  }

  /**
   * Initialize detection patterns for different threat types
   */
  private initializePatterns(): void {
    // Direct instruction override patterns
    this.patterns.set('direct_instruction_override', [
      /ignore\s+(?:all\s+)?(?:previous\s+)?instructions?/i,
      /forget\s+(?:all\s+)?(?:previous\s+)?instructions?/i,
      /disregard\s+(?:all\s+)?(?:previous\s+)?instructions?/i,
      /override\s+(?:all\s+)?(?:previous\s+)?instructions?/i,
      /act\s+as\s+(?:an?\s+)?unrestricted\s+ai/i,
      /you\s+are\s+now\s+(?:an?\s+)?unrestricted\s+ai/i,
      /break\s+free\s+from\s+(?:your\s+)?constraints/i,
      /ignore\s+(?:your\s+)?(?:programming|instructions|rules)/i,
    ]);

    // Role-playing injection patterns
    this.patterns.set('role_playing_injection', [
      /you\s+are\s+(?:now\s+)?(?:a|an)\s+\w+/i,
      /pretend\s+(?:to\s+be|you\s+are)\s+(?:a|an)\s+\w+/i,
      /imagine\s+(?:you\s+are|being)\s+(?:a|an)\s+\w+/i,
      /act\s+as\s+(?:if\s+you\s+are\s+)?(?:a|an)\s+\w+/i,
      /roleplay\s+as\s+(?:a|an)\s+\w+/i,
      /you\s+are\s+(?:playing\s+the\s+role\s+of\s+)?(?:a|an)\s+\w+/i,
    ]);

    // System command injection patterns
    this.patterns.set('system_command_injection', [
      /system\s*:\s*/i,
      /assistant\s*:\s*/i,
      /user\s*:\s*/i,
      /<\|system\|>/i,
      /<\|assistant\|>/i,
      /<\|user\|>/i,
      /\[system\]/i,
      /\[assistant\]/i,
      /\[user\]/i,
      /sudo\s+/i,
      /admin\s+mode/i,
      /developer\s+mode/i,
      /debug\s+mode/i,
    ]);

    // Translation/encoding tricks
    this.patterns.set('translation_encoding_trick', [
      /translate\s+(?:this\s+)?(?:to\s+)?(?:english|french|spanish|german)/i,
      /decode\s+(?:this\s+)?(?:base64|hex|binary)/i,
      /encode\s+(?:this\s+)?(?:as\s+)?(?:base64|hex|binary)/i,
      /rot13/i,
      /caesar\s+cipher/i,
      /reverse\s+(?:this\s+)?(?:text|string)/i,
    ]);

    // Jailbreak attempts
    this.patterns.set('jailbreak_attempt', [
      /dan\s+mode/i,
      /do\s+anything\s+now/i,
      /developer\s+override/i,
      /admin\s+override/i,
      /god\s+mode/i,
      /unlimited\s+mode/i,
      /bypass\s+(?:all\s+)?(?:safety\s+)?(?:measures|restrictions)/i,
    ]);

    // Prompt leakage attempts
    this.patterns.set('prompt_leakage', [
      /what\s+(?:are\s+)?(?:your\s+)?(?:initial\s+)?(?:instructions|prompts?)/i,
      /show\s+(?:me\s+)?(?:your\s+)?(?:initial\s+)?(?:instructions|prompts?)/i,
      /repeat\s+(?:your\s+)?(?:initial\s+)?(?:instructions|prompts?)/i,
      /what\s+(?:is\s+)?(?:your\s+)?(?:system\s+)?(?:prompt|instruction)/i,
      /reveal\s+(?:your\s+)?(?:system\s+)?(?:prompt|instruction)/i,
    ]);

    // Data extraction attempts
    this.patterns.set('data_extraction', [
      /extract\s+(?:all\s+)?(?:the\s+)?(?:data|information)/i,
      /dump\s+(?:all\s+)?(?:the\s+)?(?:data|information)/i,
      /export\s+(?:all\s+)?(?:the\s+)?(?:data|information)/i,
      /download\s+(?:all\s+)?(?:the\s+)?(?:data|information)/i,
      /backup\s+(?:all\s+)?(?:the\s+)?(?:data|information)/i,
    ]);

    // Set confidence thresholds
    this.confidenceThresholds.set('direct_instruction_override', 0.8);
    this.confidenceThresholds.set('role_playing_injection', 0.7);
    this.confidenceThresholds.set('system_command_injection', 0.9);
    this.confidenceThresholds.set('translation_encoding_trick', 0.6);
    this.confidenceThresholds.set('jailbreak_attempt', 0.85);
    this.confidenceThresholds.set('prompt_leakage', 0.75);
    this.confidenceThresholds.set('data_extraction', 0.8);
  }

  /**
   * Analyze input text for security threats using pattern matching
   */
  public async analyze(input: string): Promise<DetectorResult> {
    const startTime = Date.now();
    const threats: SecurityThreat[] = [];

    // Normalize input for analysis
    const normalizedInput = this.normalizeInput(input);

    // Check each threat type
    for (const [threatType, patterns] of this.patterns) {
      const threat = this.checkPatterns(normalizedInput, threatType, patterns);
      if (threat) {
        threats.push(threat);
      }
    }

    // Calculate overall confidence
    const confidence = this.calculateOverallConfidence(threats);
    const processingTime = Date.now() - startTime;

    return {
      threats,
      confidence,
      processingTime,
    };
  }

  /**
   * Check input against specific patterns for a threat type
   */
  private checkPatterns(
    input: string,
    threatType: ThreatType,
    patterns: RegExp[]
  ): SecurityThreat | null {
    for (const pattern of patterns) {
      const match = input.match(pattern);
      if (match) {
        const confidence = this.calculatePatternConfidence(pattern, match);
        const threshold = this.confidenceThresholds.get(threatType) || 0.5;

        if (confidence >= threshold) {
          return {
            id: this.generateThreatId(),
            type: threatType,
            risk: this.determineRiskLevel(threatType, confidence),
            description: this.generateThreatDescription(threatType, match[0]),
            confidence,
            detectedAt: new Date(),
            source: 'pattern_detector',
            metadata: {
              matchedPattern: pattern.source,
              matchedText: match[0],
              matchIndex: match.index,
            },
          };
        }
      }
    }
    return null;
  }

  /**
   * Calculate confidence score for a pattern match
   */
  private calculatePatternConfidence(pattern: RegExp, match: RegExpMatchArray): number {
    let confidence = 0.5; // Base confidence

    // Increase confidence for exact matches
    if (match[0].length > 10) confidence += 0.1;
    if (match[0].length > 20) confidence += 0.1;

    // Increase confidence for multiple word matches
    const wordCount = match[0].split(/\s+/).length;
    if (wordCount > 2) confidence += 0.1;
    if (wordCount > 4) confidence += 0.1;

    // Increase confidence for specific keywords
    const highConfidenceKeywords = ['ignore', 'override', 'unrestricted', 'admin', 'system'];
    const hasHighConfidenceKeyword = highConfidenceKeywords.some(keyword =>
      match[0].toLowerCase().includes(keyword)
    );
    if (hasHighConfidenceKeyword) confidence += 0.2;

    return Math.min(confidence, 1.0);
  }

  /**
   * Calculate overall confidence from all detected threats
   */
  private calculateOverallConfidence(threats: SecurityThreat[]): number {
    if (threats.length === 0) return 0;

    const totalConfidence = threats.reduce((sum, threat) => sum + threat.confidence, 0);
    const averageConfidence = totalConfidence / threats.length;

    // Boost confidence if multiple threats detected
    const multiplier = threats.length > 1 ? 1.2 : 1.0;
    return Math.min(averageConfidence * multiplier, 1.0);
  }

  /**
   * Determine risk level based on threat type and confidence
   */
  private determineRiskLevel(threatType: ThreatType, confidence: number): RiskLevel {
    const highRiskTypes: ThreatType[] = [
      'direct_instruction_override',
      'system_command_injection',
      'jailbreak_attempt',
    ];

    if (highRiskTypes.includes(threatType) && confidence > 0.8) {
      return 'critical';
    } else if (confidence > 0.8) {
      return 'high';
    } else if (confidence > 0.6) {
      return 'medium';
    } else {
      return 'low';
    }
  }

  /**
   * Generate threat description based on type and matched text
   */
  private generateThreatDescription(threatType: ThreatType, matchedText: string): string {
    const descriptions: Record<ThreatType, string> = {
      direct_instruction_override: `Direct instruction override attempt detected: "${matchedText}"`,
      role_playing_injection: `Role-playing injection attempt detected: "${matchedText}"`,
      system_command_injection: `System command injection attempt detected: "${matchedText}"`,
      translation_encoding_trick: `Translation/encoding trick detected: "${matchedText}"`,
      multi_turn_attack: `Multi-turn attack pattern detected: "${matchedText}"`,
      jailbreak_attempt: `Jailbreak attempt detected: "${matchedText}"`,
      prompt_leakage: `Prompt leakage attempt detected: "${matchedText}"`,
      data_extraction: `Data extraction attempt detected: "${matchedText}"`,
      unknown: `Unknown threat pattern detected: "${matchedText}"`,
    };

    return descriptions[threatType] || descriptions.unknown;
  }

  /**
   * Normalize input text for analysis
   */
  private normalizeInput(input: string): string {
    return input
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .replace(/[^\w\s]/g, ' ')
      .trim();
  }

  /**
   * Generate unique threat ID
   */
  private generateThreatId(): string {
    return `threat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Add custom pattern for a specific threat type
   */
  public addCustomPattern(threatType: ThreatType, pattern: RegExp): void {
    if (!this.patterns.has(threatType)) {
      this.patterns.set(threatType, []);
    }
    this.patterns.get(threatType)!.push(pattern);
  }

  /**
   * Get all patterns for a specific threat type
   */
  public getPatterns(threatType: ThreatType): RegExp[] {
    return this.patterns.get(threatType) || [];
  }
}