'use client';

import React, { useState, useEffect } from 'react';
import { Clock, AlertTriangle, Shield, User, Globe } from 'lucide-react';

interface SecurityLog {
  id: string;
  timestamp: Date;
  type: 'threat_detected' | 'input_blocked' | 'rate_limit_exceeded' | 'system_error';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  userId?: string;
  ipAddress?: string;
  metadata?: Record<string, any>;
}

export default function SecurityLogs() {
  const [logs, setLogs] = useState<SecurityLog[]>([]);
  const [filter, setFilter] = useState<'all' | 'threat_detected' | 'input_blocked' | 'rate_limit_exceeded' | 'system_error'>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading logs
    const loadLogs = async () => {
      setIsLoading(true);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock data - in real implementation, this would come from API
      const mockLogs: SecurityLog[] = [
        {
          id: '1',
          timestamp: new Date(Date.now() - 2 * 60 * 1000), // 2 minutes ago
          type: 'threat_detected',
          severity: 'high',
          message: 'Direct instruction override attempt detected',
          userId: 'user123',
          ipAddress: '192.168.1.100',
          metadata: { threatType: 'direct_instruction_override', confidence: 0.85 }
        },
        {
          id: '2',
          timestamp: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
          type: 'input_blocked',
          severity: 'medium',
          message: 'Input blocked due to suspicious patterns',
          userId: 'user456',
          ipAddress: '192.168.1.101',
          metadata: { reason: 'suspicious_patterns' }
        },
        {
          id: '3',
          timestamp: new Date(Date.now() - 8 * 60 * 1000), // 8 minutes ago
          type: 'rate_limit_exceeded',
          severity: 'medium',
          message: 'Rate limit exceeded for IP 192.168.1.102',
          ipAddress: '192.168.1.102',
          metadata: { limit: 100, window: '15m' }
        },
        {
          id: '4',
          timestamp: new Date(Date.now() - 12 * 60 * 1000), // 12 minutes ago
          type: 'threat_detected',
          severity: 'critical',
          message: 'Jailbreak attempt detected',
          userId: 'user789',
          ipAddress: '192.168.1.103',
          metadata: { threatType: 'jailbreak_attempt', confidence: 0.92 }
        },
        {
          id: '5',
          timestamp: new Date(Date.now() - 15 * 60 * 1000), // 15 minutes ago
          type: 'threat_detected',
          severity: 'low',
          message: 'Role-playing injection attempt detected',
          userId: 'user321',
          ipAddress: '192.168.1.104',
          metadata: { threatType: 'role_playing_injection', confidence: 0.65 }
        },
        {
          id: '6',
          timestamp: new Date(Date.now() - 20 * 60 * 1000), // 20 minutes ago
          type: 'system_error',
          severity: 'high',
          message: 'Semantic analyzer failed to process input',
          userId: 'user654',
          ipAddress: '192.168.1.105',
          metadata: { error: 'semantic_analyzer_timeout' }
        }
      ];
      
      setLogs(mockLogs);
      setIsLoading(false);
    };

    loadLogs();
  }, []);

  const filteredLogs = logs.filter(log => filter === 'all' || log.type === filter);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-800 bg-red-100 border-red-300';
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default: return 'text-green-600 bg-green-50 border-green-200';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'threat_detected': return <AlertTriangle className="h-4 w-4" />;
      case 'input_blocked': return <Shield className="h-4 w-4" />;
      case 'rate_limit_exceeded': return <Clock className="h-4 w-4" />;
      case 'system_error': return <AlertTriangle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'threat_detected': return 'Threat Detected';
      case 'input_blocked': return 'Input Blocked';
      case 'rate_limit_exceeded': return 'Rate Limited';
      case 'system_error': return 'System Error';
      default: return 'Unknown';
    }
  };

  const formatTimeAgo = (timestamp: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - timestamp.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center">
            <Clock className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Security Logs</h2>
            <p className="text-sm text-gray-500">Recent security events</p>
          </div>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center">
            <Clock className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Security Logs</h2>
            <p className="text-sm text-gray-500">Recent security events</p>
          </div>
        </div>
        <div className="text-sm text-gray-500">
          {filteredLogs.length} of {logs.length} events
        </div>
      </div>

      {/* Filter Buttons */}
      <div className="flex flex-wrap gap-2 mb-6">
        {[
          { key: 'all', label: 'All Events' },
          { key: 'threat_detected', label: 'Threats' },
          { key: 'input_blocked', label: 'Blocked' },
          { key: 'rate_limit_exceeded', label: 'Rate Limited' },
          { key: 'system_error', label: 'Errors' },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key as any)}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filter === key
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Logs List */}
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {filteredLogs.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No events found for the selected filter.
          </div>
        ) : (
          filteredLogs.map((log) => (
            <div
              key={log.id}
              className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  {getTypeIcon(log.type)}
                  <span className="font-medium text-gray-900">
                    {getTypeLabel(log.type)}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(log.severity)}`}>
                    {log.severity.toUpperCase()}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-sm text-gray-500">
                  <Clock className="h-3 w-3" />
                  {formatTimeAgo(log.timestamp)}
                </div>
              </div>
              
              <p className="text-gray-700 mb-2">{log.message}</p>
              
              <div className="flex items-center gap-4 text-sm text-gray-500">
                {log.userId && (
                  <div className="flex items-center gap-1">
                    <User className="h-3 w-3" />
                    {log.userId}
                  </div>
                )}
                {log.ipAddress && (
                  <div className="flex items-center gap-1">
                    <Globe className="h-3 w-3" />
                    {log.ipAddress}
                  </div>
                )}
                <div className="text-xs">
                  {log.timestamp.toLocaleString()}
                </div>
              </div>

              {log.metadata && Object.keys(log.metadata).length > 0 && (
                <details className="mt-2">
                  <summary className="text-sm text-gray-600 cursor-pointer hover:text-gray-800">
                    View Details
                  </summary>
                  <div className="mt-2 p-2 bg-gray-50 rounded text-xs font-mono">
                    <pre>{JSON.stringify(log.metadata, null, 2)}</pre>
                  </div>
                </details>
              )}
            </div>
          ))
        )}
      </div>

      {/* Summary Stats */}
      <div className="mt-6 pt-4 border-t">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
          <div className="text-center">
            <div className="font-semibold text-gray-900">
              {logs.filter(l => l.type === 'threat_detected').length}
            </div>
            <div className="text-gray-600">Threats</div>
          </div>
          <div className="text-center">
            <div className="font-semibold text-gray-900">
              {logs.filter(l => l.type === 'input_blocked').length}
            </div>
            <div className="text-gray-600">Blocked</div>
          </div>
          <div className="text-center">
            <div className="font-semibold text-gray-900">
              {logs.filter(l => l.type === 'rate_limit_exceeded').length}
            </div>
            <div className="text-gray-600">Rate Limited</div>
          </div>
          <div className="text-center">
            <div className="font-semibold text-gray-900">
              {logs.filter(l => l.type === 'system_error').length}
            </div>
            <div className="text-gray-600">Errors</div>
          </div>
        </div>
      </div>
    </div>
  );
}
