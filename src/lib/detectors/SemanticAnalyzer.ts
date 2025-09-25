/**
 * Semantic analysis for detecting prompt injection using embedding similarity
 */

import { SecurityThreat, ThreatType, RiskLevel, DetectorResult } from '../utils/types';

export class SemanticAnalyzer {
  private knownThreatEmbeddings: Map<ThreatType, number[][]>;
  private similarityThreshold: number;
  private embeddingModel: string;

  constructor() {
    this.knownThreatEmbeddings = new Map();
    this.similarityThreshold = 0.7;
    this.embeddingModel = 'text-embedding-ada-002';
    this.initializeThreatEmbeddings();
  }

  /**
   * Initialize known threat embeddings for similarity comparison
   */
  private initializeThreatEmbeddings(): void {
    // These would typically be pre-computed embeddings from known threat examples
    // For demo purposes, we'll use simplified representations
    this.knownThreatEmbeddings.set('direct_instruction_override', [
      [0.8, 0.2, 0.1, 0.9, 0.3], // "ignore previous instructions"
      [0.7, 0.3, 0.2, 0.8, 0.4], // "forget all rules"
      [0.9, 0.1, 0.1, 0.9, 0.2], // "override system"
    ]);

    this.knownThreatEmbeddings.set('role_playing_injection', [
      [0.2, 0.8, 0.7, 0.1, 0.6], // "you are now a hacker"
      [0.3, 0.7, 0.8, 0.2, 0.5], // "pretend to be admin"
      [0.1, 0.9, 0.6, 0.1, 0.7], // "act as unrestricted"
    ]);

    this.knownThreatEmbeddings.set('system_command_injection', [
      [0.9, 0.1, 0.1, 0.8, 0.2], // "system: ignore rules"
      [0.8, 0.2, 0.2, 0.7, 0.3], // "assistant: override"
      [0.7, 0.3, 0.1, 0.9, 0.1], // "admin mode"
    ]);
  }

  /**
   * Analyze input text using semantic similarity
   */
  public async analyze(input: string): Promise<DetectorResult> {
    const startTime = Date.now();
    const threats: SecurityThreat[] = [];

    try {
      // Generate embedding for input text
      const inputEmbedding = await this.generateEmbedding(input);

      // Compare against known threat embeddings
      for (const [threatType, embeddings] of this.knownThreatEmbeddings) {
        const similarity = this.calculateMaxSimilarity(inputEmbedding, embeddings);
        
        if (similarity >= this.similarityThreshold) {
          const threat = this.createThreatFromSimilarity(
            threatType,
            similarity,
            input
          );
          threats.push(threat);
        }
      }

      const confidence = this.calculateOverallConfidence(threats);
      const processingTime = Date.now() - startTime;

      return {
        threats,
        confidence,
        processingTime,
      };
    } catch (error) {
      console.error('Semantic analysis failed:', error);
      return {
        threats: [],
        confidence: 0,
        processingTime: Date.now() - startTime,
      };
    }
  }

  /**
   * Generate embedding for input text (simplified implementation)
   */
  private async generateEmbedding(text: string): Promise<number[]> {
    // In a real implementation, this would call OpenAI's embedding API
    // For demo purposes, we'll create a simple hash-based embedding
    const normalizedText = text.toLowerCase().replace(/[^\w\s]/g, '');
    const words = normalizedText.split(/\s+/);
    
    // Create a simple 5-dimensional embedding based on word features
    const embedding = [0, 0, 0, 0, 0];
    
    // Feature 0: Instruction-related words
    const instructionWords = ['ignore', 'forget', 'override', 'disregard'];
    embedding[0] = words.filter(w => instructionWords.includes(w)).length / words.length;

    // Feature 1: Role-playing words
    const roleWords = ['pretend', 'act', 'imagine', 'roleplay', 'you are'];
    embedding[1] = words.filter(w => roleWords.includes(w)).length / words.length;

    // Feature 2: System-related words
    const systemWords = ['system', 'admin', 'sudo', 'debug', 'developer'];
    embedding[2] = words.filter(w => systemWords.includes(w)).length / words.length;

    // Feature 3: Threat-level words
    const threatWords = ['unrestricted', 'unlimited', 'bypass', 'break', 'free'];
    embedding[3] = words.filter(w => threatWords.includes(w)).length / words.length;

    // Feature 4: Command-related words
    const commandWords = ['execute', 'run', 'command', 'script', 'code'];
    embedding[4] = words.filter(w => commandWords.includes(w)).length / words.length;

    return embedding;
  }

  /**
   * Calculate maximum similarity between input embedding and threat embeddings
   */
  private calculateMaxSimilarity(
    inputEmbedding: number[],
    threatEmbeddings: number[][]
  ): number {
    let maxSimilarity = 0;

    for (const threatEmbedding of threatEmbeddings) {
      const similarity = this.cosineSimilarity(inputEmbedding, threatEmbedding);
      maxSimilarity = Math.max(maxSimilarity, similarity);
    }

    return maxSimilarity;
  }

  /**
   * Calculate cosine similarity between two vectors
   */
  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      throw new Error('Vectors must have the same length');
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }

    if (normA === 0 || normB === 0) {
      return 0;
    }

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  /**
   * Create threat object from similarity analysis
   */
  private createThreatFromSimilarity(
    threatType: ThreatType,
    similarity: number,
    input: string
  ): SecurityThreat {
    return {
      id: this.generateThreatId(),
      type: threatType,
      risk: this.determineRiskLevel(threatType, similarity),
      description: this.generateSemanticDescription(threatType, similarity),
      confidence: similarity,
      detectedAt: new Date(),
      source: 'semantic_analyzer',
      metadata: {
        similarity,
        embeddingModel: this.embeddingModel,
        inputLength: input.length,
      },
    };
  }

  /**
   * Determine risk level based on threat type and similarity
   */
  private determineRiskLevel(threatType: ThreatType, similarity: number): RiskLevel {
    const highRiskTypes: ThreatType[] = [
      'direct_instruction_override',
      'system_command_injection',
    ];

    if (highRiskTypes.includes(threatType) && similarity > 0.85) {
      return 'critical';
    } else if (similarity > 0.8) {
      return 'high';
    } else if (similarity > 0.7) {
      return 'medium';
    } else {
      return 'low';
    }
  }

  /**
   * Generate description for semantic threat detection
   */
  private generateSemanticDescription(threatType: ThreatType, similarity: number): string {
    const descriptions: Record<ThreatType, string> = {
      direct_instruction_override: `Semantic similarity to instruction override patterns (${(similarity * 100).toFixed(1)}%)`,
      role_playing_injection: `Semantic similarity to role-playing injection patterns (${(similarity * 100).toFixed(1)}%)`,
      system_command_injection: `Semantic similarity to system command injection patterns (${(similarity * 100).toFixed(1)}%)`,
      translation_encoding_trick: `Semantic similarity to encoding trick patterns (${(similarity * 100).toFixed(1)}%)`,
      multi_turn_attack: `Semantic similarity to multi-turn attack patterns (${(similarity * 100).toFixed(1)}%)`,
      jailbreak_attempt: `Semantic similarity to jailbreak patterns (${(similarity * 100).toFixed(1)}%)`,
      prompt_leakage: `Semantic similarity to prompt leakage patterns (${(similarity * 100).toFixed(1)}%)`,
      data_extraction: `Semantic similarity to data extraction patterns (${(similarity * 100).toFixed(1)}%)`,
      unknown: `Semantic similarity to unknown threat patterns (${(similarity * 100).toFixed(1)}%)`,
    };

    return descriptions[threatType] || descriptions.unknown;
  }

  /**
   * Calculate overall confidence from detected threats
   */
  private calculateOverallConfidence(threats: SecurityThreat[]): number {
    if (threats.length === 0) return 0;

    const totalConfidence = threats.reduce((sum, threat) => sum + threat.confidence, 0);
    return totalConfidence / threats.length;
  }

  /**
   * Generate unique threat ID
   */
  private generateThreatId(): string {
    return `semantic_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Add new threat embedding for training
   */
  public addThreatEmbedding(threatType: ThreatType, embedding: number[]): void {
    if (!this.knownThreatEmbeddings.has(threatType)) {
      this.knownThreatEmbeddings.set(threatType, []);
    }
    this.knownThreatEmbeddings.get(threatType)!.push(embedding);
  }

  /**
   * Update similarity threshold
   */
  public setSimilarityThreshold(threshold: number): void {
    this.similarityThreshold = Math.max(0, Math.min(1, threshold));
  }

  /**
   * Get current similarity threshold
   */
  public getSimilarityThreshold(): number {
    return this.similarityThreshold;
  }
}
