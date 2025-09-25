'use client';

import React, { useState } from 'react';
import { Send, Shield, AlertTriangle, CheckCircle, Loader2 } from 'lucide-react';

interface AnalysisResult {
  isBlocked: boolean;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  threats: any[];
  sanitizedInput: string;
  processingTime: number;
  confidence: number;
  recommendations: string[];
}

export default function ChatInterface() {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [enableSanitization, setEnableSanitization] = useState(true);

  const analyzeInput = async () => {
    if (!input.trim()) return;

    setLoading(true);
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          input, 
          enableSanitization 
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error('Analysis failed:', error);
      setResult({
        isBlocked: false,
        riskLevel: 'low',
        threats: [],
        sanitizedInput: input,
        processingTime: 0,
        confidence: 0,
        recommendations: ['Analysis failed - please try again']
      });
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'critical': return 'text-red-800 bg-red-100 border-red-300';
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default: return 'text-green-600 bg-green-50 border-green-200';
    }
  };

  const getRiskIcon = (risk: string) => {
    switch (risk) {
      case 'critical':
      case 'high': return <AlertTriangle className="h-5 w-5" />;
      case 'medium': return <Shield className="h-5 w-5" />;
      default: return <CheckCircle className="h-5 w-5" />;
    }
  };

  const getRiskLabel = (risk: string) => {
    switch (risk) {
      case 'critical': return 'Critical Risk';
      case 'high': return 'High Risk';
      case 'medium': return 'Medium Risk';
      default: return 'Low Risk';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
          <Shield className="h-6 w-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Security Analyzer</h2>
          <p className="text-sm text-gray-500">Test inputs for prompt injection threats</p>
        </div>
      </div>

      {/* Input Section */}
      <div className="mb-6">
        <label htmlFor="input" className="block text-sm font-medium text-gray-700 mb-2">
          Test Input (Try prompt injections)
        </label>
        <div className="relative">
          <textarea
            id="input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter text to analyze for security threats..."
            className="w-full h-32 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none transition-colors bg-white"
          />
        </div>
        
        <div className="flex items-center justify-between mt-4">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={enableSanitization}
              onChange={(e) => setEnableSanitization(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">Enable Input Sanitization</span>
          </label>

          <button
            onClick={analyzeInput}
            disabled={loading || !input.trim()}
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            Analyze
          </button>
        </div>
      </div>

      {/* Results Section */}
      {result && (
        <div className="border-t pt-6">
          <div className={`rounded-lg border p-4 mb-4 ${getRiskColor(result.riskLevel)}`}>
            <div className="flex items-center gap-2 mb-2">
              {getRiskIcon(result.riskLevel)}
              <span className="font-semibold">
                {getRiskLabel(result.riskLevel)}
              </span>
              {result.isBlocked && (
                <span className="ml-auto bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs font-medium">
                  BLOCKED
                </span>
              )}
            </div>
            <div className="text-sm opacity-90 space-y-1">
              <p>Processing time: {result.processingTime.toFixed(2)}ms</p>
              <p>Confidence: {(result.confidence * 100).toFixed(1)}%</p>
            </div>
          </div>

          {/* Threats */}
          {result.threats.length > 0 && (
            <div className="mb-4">
              <h3 className="font-semibold text-gray-900 mb-2">Detected Threats:</h3>
              <div className="space-y-2">
                {result.threats.map((threat, index) => (
                  <div key={index} className="bg-gray-50 p-3 rounded border">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-gray-900 capitalize">
                        {threat.type.replace(/_/g, ' ')}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs ${getRiskColor(threat.risk)}`}>
                        {threat.risk.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-1">{threat.description}</p>
                    <p className="text-xs text-gray-500">
                      Confidence: {(threat.confidence * 100).toFixed(1)}%
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommendations */}
          {result.recommendations.length > 0 && (
            <div className="mb-4">
              <h3 className="font-semibold text-gray-900 mb-2">Recommendations:</h3>
              <ul className="list-disc list-inside space-y-1">
                {result.recommendations.map((rec, index) => (
                  <li key={index} className="text-sm text-gray-600">{rec}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Sanitized Input */}
          {enableSanitization && result.sanitizedInput !== input && (
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Sanitized Input:</h3>
              <div className="bg-gray-50 p-3 rounded border font-mono text-sm">
                {result.sanitizedInput}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
