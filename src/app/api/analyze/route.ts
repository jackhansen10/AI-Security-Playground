import { NextRequest, NextResponse } from 'next/server';
import { SecurityAnalyzer } from '@/lib/SecurityAnalyzer';
import { AnalysisRequest, AnalysisResponse } from '@/lib/utils/types';
import { securityLogger } from '@/lib/utils/logger';

const analyzer = new SecurityAnalyzer();

export async function POST(request: NextRequest) {
  try {
    const body: AnalysisRequest = await request.json();
    
    // Validate request body
    if (!body.input || typeof body.input !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Invalid input provided' },
        { status: 400 }
      );
    }

    // Extract client IP for rate limiting and logging
    const clientIP = request.headers.get('x-forwarded-for') || 
                    request.headers.get('x-real-ip') || 
                    '127.0.0.1';

    // Add client IP to request
    const analysisRequest: AnalysisRequest = {
      ...body,
      userId: body.userId || 'anonymous',
    };

    // Perform security analysis
    const result = await analyzer.analyze(analysisRequest);

    // Create response
    const response: AnalysisResponse = {
      ...result,
      success: true,
    };

    // Log the analysis
    securityLogger.logEvent({
      id: `analysis_${Date.now()}`,
      timestamp: new Date(),
      type: result.isBlocked ? 'input_blocked' : 'threat_detected',
      severity: result.riskLevel,
      message: result.isBlocked ? 'Input blocked by security analysis' : 'Security analysis completed',
      metadata: {
        inputLength: body.input.length,
        threatsDetected: result.threats.length,
        processingTime: result.processingTime,
        sanitizationEnabled: body.enableSanitization,
      },
      userId: analysisRequest.userId,
      ipAddress: clientIP,
    });

    return NextResponse.json(response);

  } catch (error) {
    console.error('Analysis API error:', error);
    
    // Log the error
    securityLogger.logSystemError(
      error as Error,
      'POST /api/analyze',
      'anonymous',
      request.headers.get('x-forwarded-for') || '127.0.0.1'
    );

    return NextResponse.json(
      { 
        success: false, 
        error: 'Internal server error',
        isBlocked: true,
        riskLevel: 'high',
        threats: [],
        sanitizedInput: '',
        processingTime: 0,
        confidence: 0,
        recommendations: ['Analysis failed - please try again']
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    // Return system status and metrics
    const metrics = analyzer.getSecurityMetrics();
    
    return NextResponse.json({
      success: true,
      status: 'operational',
      metrics,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Status API error:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to retrieve system status' 
      },
      { status: 500 }
    );
  }
}
