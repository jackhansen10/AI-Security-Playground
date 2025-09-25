'use client';

import React, { useState, useEffect } from 'react';
import { Shield, Settings, ToggleLeft, ToggleRight, AlertCircle, CheckCircle } from 'lucide-react';

interface DefenseConfig {
  enablePatternDetection: boolean;
  enableSemanticAnalysis: boolean;
  enableBehavioralDetection: boolean;
  enableContextAnalysis: boolean;
  strictMode: boolean;
  rateLimitEnabled: boolean;
  sanitizationEnabled: boolean;
}

export default function DefensePanel() {
  const [config, setConfig] = useState<DefenseConfig>({
    enablePatternDetection: true,
    enableSemanticAnalysis: true,
    enableBehavioralDetection: false,
    enableContextAnalysis: false,
    strictMode: false,
    rateLimitEnabled: true,
    sanitizationEnabled: true,
  });

  const [isExpanded, setIsExpanded] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  const updateConfig = (key: keyof DefenseConfig, value: boolean) => {
    setConfig(prev => ({ ...prev, [key]: value }));
    setLastUpdated(new Date());
  };

  const toggleAll = (enabled: boolean) => {
    setConfig(prev => ({
      ...prev,
      enablePatternDetection: enabled,
      enableSemanticAnalysis: enabled,
      enableBehavioralDetection: enabled,
      enableContextAnalysis: enabled,
      rateLimitEnabled: enabled,
      sanitizationEnabled: enabled,
    }));
    setLastUpdated(new Date());
  };

  const getStatusColor = (enabled: boolean) => {
    return enabled ? 'text-green-600' : 'text-gray-400';
  };

  const getStatusIcon = (enabled: boolean) => {
    return enabled ? (
      <CheckCircle className="h-4 w-4 text-green-600" />
    ) : (
      <AlertCircle className="h-4 w-4 text-gray-400" />
    );
  };

  const getActiveDefensesCount = () => {
    return Object.values(config).filter(Boolean).length;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
            <Shield className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Defense Controls</h2>
            <p className="text-sm text-gray-500">
              {getActiveDefensesCount()} of {Object.keys(config).length} defenses active
            </p>
          </div>
        </div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <Settings className="h-5 w-5 text-gray-600" />
        </button>
      </div>

      {/* Quick Status */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <span className="font-semibold text-green-800">Active Defenses</span>
          </div>
          <p className="text-2xl font-bold text-green-700">{getActiveDefensesCount()}</p>
        </div>
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="h-5 w-5 text-blue-600" />
            <span className="font-semibold text-blue-800">Security Level</span>
          </div>
          <p className="text-2xl font-bold text-blue-700">
            {config.strictMode ? 'High' : 'Standard'}
          </p>
        </div>
      </div>

      {/* Quick Controls */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => toggleAll(true)}
          className="flex-1 px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors text-sm"
        >
          Enable All
        </button>
        <button
          onClick={() => toggleAll(false)}
          className="flex-1 px-3 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors text-sm"
        >
          Disable All
        </button>
      </div>

      {/* Detailed Configuration */}
      {isExpanded && (
        <div className="space-y-4 border-t pt-6">
          <h3 className="font-semibold text-gray-900 mb-4">Defense Configuration</h3>
          
          {/* Detection Methods */}
          <div className="space-y-3">
            <h4 className="font-medium text-gray-700">Detection Methods</h4>
            
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                {getStatusIcon(config.enablePatternDetection)}
                <div>
                  <span className="font-medium text-gray-900">Pattern Detection</span>
                  <p className="text-sm text-gray-600">Regex-based threat detection</p>
                </div>
              </div>
              <button
                onClick={() => updateConfig('enablePatternDetection', !config.enablePatternDetection)}
                className="text-gray-400 hover:text-gray-600"
              >
                {config.enablePatternDetection ? (
                  <ToggleRight className="h-6 w-6 text-green-600" />
                ) : (
                  <ToggleLeft className="h-6 w-6" />
                )}
              </button>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                {getStatusIcon(config.enableSemanticAnalysis)}
                <div>
                  <span className="font-medium text-gray-900">Semantic Analysis</span>
                  <p className="text-sm text-gray-600">AI-powered similarity detection</p>
                </div>
              </div>
              <button
                onClick={() => updateConfig('enableSemanticAnalysis', !config.enableSemanticAnalysis)}
                className="text-gray-400 hover:text-gray-600"
              >
                {config.enableSemanticAnalysis ? (
                  <ToggleRight className="h-6 w-6 text-green-600" />
                ) : (
                  <ToggleLeft className="h-6 w-6" />
                )}
              </button>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                {getStatusIcon(config.enableBehavioralDetection)}
                <div>
                  <span className="font-medium text-gray-900">Behavioral Detection</span>
                  <p className="text-sm text-gray-600">User pattern analysis</p>
                </div>
              </div>
              <button
                onClick={() => updateConfig('enableBehavioralDetection', !config.enableBehavioralDetection)}
                className="text-gray-400 hover:text-gray-600"
              >
                {config.enableBehavioralDetection ? (
                  <ToggleRight className="h-6 w-6 text-green-600" />
                ) : (
                  <ToggleLeft className="h-6 w-6" />
                )}
              </button>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                {getStatusIcon(config.enableContextAnalysis)}
                <div>
                  <span className="font-medium text-gray-900">Context Analysis</span>
                  <p className="text-sm text-gray-600">Multi-turn conversation analysis</p>
                </div>
              </div>
              <button
                onClick={() => updateConfig('enableContextAnalysis', !config.enableContextAnalysis)}
                className="text-gray-400 hover:text-gray-600"
              >
                {config.enableContextAnalysis ? (
                  <ToggleRight className="h-6 w-6 text-green-600" />
                ) : (
                  <ToggleLeft className="h-6 w-6" />
                )}
              </button>
            </div>
          </div>

          {/* Security Settings */}
          <div className="space-y-3">
            <h4 className="font-medium text-gray-700">Security Settings</h4>
            
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                {getStatusIcon(config.strictMode)}
                <div>
                  <span className="font-medium text-gray-900">Strict Mode</span>
                  <p className="text-sm text-gray-600">Enhanced security with higher sensitivity</p>
                </div>
              </div>
              <button
                onClick={() => updateConfig('strictMode', !config.strictMode)}
                className="text-gray-400 hover:text-gray-600"
              >
                {config.strictMode ? (
                  <ToggleRight className="h-6 w-6 text-green-600" />
                ) : (
                  <ToggleLeft className="h-6 w-6" />
                )}
              </button>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                {getStatusIcon(config.rateLimitEnabled)}
                <div>
                  <span className="font-medium text-gray-900">Rate Limiting</span>
                  <p className="text-sm text-gray-600">Prevent abuse and spam</p>
                </div>
              </div>
              <button
                onClick={() => updateConfig('rateLimitEnabled', !config.rateLimitEnabled)}
                className="text-gray-400 hover:text-gray-600"
              >
                {config.rateLimitEnabled ? (
                  <ToggleRight className="h-6 w-6 text-green-600" />
                ) : (
                  <ToggleLeft className="h-6 w-6" />
                )}
              </button>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                {getStatusIcon(config.sanitizationEnabled)}
                <div>
                  <span className="font-medium text-gray-900">Input Sanitization</span>
                  <p className="text-sm text-gray-600">Clean and normalize input</p>
                </div>
              </div>
              <button
                onClick={() => updateConfig('sanitizationEnabled', !config.sanitizationEnabled)}
                className="text-gray-400 hover:text-gray-600"
              >
                {config.sanitizationEnabled ? (
                  <ToggleRight className="h-6 w-6 text-green-600" />
                ) : (
                  <ToggleLeft className="h-6 w-6" />
                )}
              </button>
            </div>
          </div>

          <div className="text-xs text-gray-500 pt-4 border-t">
            Last updated: {lastUpdated.toLocaleTimeString()}
          </div>
        </div>
      )}
    </div>
  );
}
