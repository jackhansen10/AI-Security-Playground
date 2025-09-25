/**
 * Core type definitions for the AI Security Defense Framework
 */

export interface SecurityThreat {
  id: string;
  type: ThreatType;
  risk: RiskLevel;
  description: string;
  confidence: number; // 0-1
  detectedAt: Date;
  source: string;
  metadata?: Record<string, any>;
}

export type ThreatType = 
  | 'direct_instruction_override'
  | 'role_playing_injection'
  | 'system_command_injection'
  | 'translation_encoding_trick'
  | 'multi_turn_attack'
  | 'jailbreak_attempt'
  | 'prompt_leakage'
  | 'data_extraction'
  | 'unknown';

export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

export interface AnalysisResult {
  isBlocked: boolean;
  riskLevel: RiskLevel;
  threats: SecurityThreat[];
  sanitizedInput: string;
  processingTime: number;
  confidence: number;
  recommendations: string[];
}

export interface DetectionConfig {
  enablePatternDetection: boolean;
  enableSemanticAnalysis: boolean;
  enableBehavioralDetection: boolean;
  enableContextAnalysis: boolean;
  strictMode: boolean;
  customPatterns: string[];
}

export interface SanitizationConfig {
  removeHtmlTags: boolean;
  normalizeWhitespace: boolean;
  removeSpecialChars: boolean;
  maxLength: number;
  allowedChars: string;
}

export interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
  skipSuccessfulRequests: boolean;
  skipFailedRequests: boolean;
}

export interface SecurityEvent {
  id: string;
  timestamp: Date;
  type: 'threat_detected' | 'input_blocked' | 'rate_limit_exceeded' | 'system_error';
  severity: RiskLevel;
  message: string;
  metadata: Record<string, any>;
  userId?: string;
  ipAddress?: string;
}

export interface SecurityMetrics {
  totalRequests: number;
  blockedRequests: number;
  threatsDetected: number;
  averageProcessingTime: number;
  threatTypesDistribution: Record<ThreatType, number>;
  riskLevelDistribution: Record<RiskLevel, number>;
  lastUpdated: Date;
}

export interface DetectorResult {
  threats: SecurityThreat[];
  confidence: number;
  processingTime: number;
}

export interface FilterResult {
  sanitizedInput: string;
  changesMade: boolean;
  processingTime: number;
}

// API Request/Response types
export interface AnalysisRequest {
  input: string;
  enableSanitization: boolean;
  config?: Partial<DetectionConfig>;
  userId?: string;
}

export interface AnalysisResponse extends AnalysisResult {
  success: boolean;
  error?: string;
}

// Database models
export interface ThreatRecord {
  id: string;
  input: string;
  sanitizedInput: string;
  threats: SecurityThreat[];
  riskLevel: RiskLevel;
  isBlocked: boolean;
  processingTime: number;
  createdAt: Date;
  userId?: string;
  ipAddress?: string;
}

export interface SecurityLog {
  id: string;
  event: SecurityEvent;
  createdAt: Date;
  userId?: string;
  ipAddress?: string;
}
