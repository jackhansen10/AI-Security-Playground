'use client';

import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Activity, Shield, AlertTriangle, TrendingUp } from 'lucide-react';

interface ThreatData {
  type: string;
  count: number;
  risk: 'low' | 'medium' | 'high' | 'critical';
}

interface SecurityMetrics {
  totalRequests: number;
  blockedRequests: number;
  threatsDetected: number;
  averageProcessingTime: number;
  threatTypesDistribution: Record<string, number>;
  riskLevelDistribution: Record<string, number>;
  lastUpdated: Date;
}

export default function ThreatDashboard() {
  const [metrics, setMetrics] = useState<SecurityMetrics>({
    totalRequests: 0,
    blockedRequests: 0,
    threatsDetected: 0,
    averageProcessingTime: 0,
    threatTypesDistribution: {},
    riskLevelDistribution: {},
    lastUpdated: new Date(),
  });

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading metrics
    const loadMetrics = async () => {
      setIsLoading(true);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock data - in real implementation, this would come from API
      setMetrics({
        totalRequests: 1247,
        blockedRequests: 89,
        threatsDetected: 156,
        averageProcessingTime: 23.4,
        threatTypesDistribution: {
          'Direct Instruction Override': 45,
          'Role Playing Injection': 32,
          'System Command Injection': 28,
          'Jailbreak Attempt': 23,
          'Prompt Leakage': 18,
          'Data Extraction': 10,
        },
        riskLevelDistribution: {
          'Low': 67,
          'Medium': 45,
          'High': 32,
          'Critical': 12,
        },
        lastUpdated: new Date(),
      });
      
      setIsLoading(false);
    };

    loadMetrics();
  }, []);

  const threatTypesData = Object.entries(metrics.threatTypesDistribution).map(([type, count]) => ({
    type,
    count,
  }));

  const riskLevelData = Object.entries(metrics.riskLevelDistribution).map(([risk, count]) => ({
    risk,
    count,
    color: getRiskColor(risk),
  }));

  const pieColors = ['#10B981', '#F59E0B', '#EF4444', '#DC2626'];

  function getRiskColor(risk: string): string {
    switch (risk.toLowerCase()) {
      case 'low': return '#10B981';
      case 'medium': return '#F59E0B';
      case 'high': return '#EF4444';
      case 'critical': return '#DC2626';
      default: return '#6B7280';
    }
  }

  const blockRate = metrics.totalRequests > 0 ? (metrics.blockedRequests / metrics.totalRequests) * 100 : 0;
  const threatRate = metrics.totalRequests > 0 ? (metrics.threatsDetected / metrics.totalRequests) * 100 : 0;

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center gap-3 mb-6">
          <Activity className="h-8 w-8 text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-900">Threat Dashboard</h2>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
          <Activity className="h-6 w-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Threat Dashboard</h2>
          <p className="text-sm text-gray-500">Real-time security monitoring</p>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="h-5 w-5 text-blue-600" />
            <span className="font-semibold text-blue-800">Total Requests</span>
          </div>
          <p className="text-2xl font-bold text-blue-700">{metrics.totalRequests.toLocaleString()}</p>
        </div>

        <div className="bg-red-50 p-4 rounded-lg border border-red-200">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="h-5 w-5 text-red-600" />
            <span className="font-semibold text-red-800">Blocked Requests</span>
          </div>
          <p className="text-2xl font-bold text-red-700">{metrics.blockedRequests}</p>
          <p className="text-sm text-red-600">{blockRate.toFixed(1)}% block rate</p>
        </div>

        <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="h-5 w-5 text-orange-600" />
            <span className="font-semibold text-orange-800">Threats Detected</span>
          </div>
          <p className="text-2xl font-bold text-orange-700">{metrics.threatsDetected}</p>
          <p className="text-sm text-orange-600">{threatRate.toFixed(1)}% threat rate</p>
        </div>

        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          <div className="flex items-center gap-2 mb-2">
            <Activity className="h-5 w-5 text-green-600" />
            <span className="font-semibold text-green-800">Avg Processing</span>
          </div>
          <p className="text-2xl font-bold text-green-700">{metrics.averageProcessingTime.toFixed(1)}ms</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Threat Types Distribution */}
        <div>
          <h3 className="font-semibold text-gray-900 mb-4">Threat Types Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={threatTypesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="type" 
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  fontSize={12}
                />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Risk Level Distribution */}
        <div>
          <h3 className="font-semibold text-gray-900 mb-4">Risk Level Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={riskLevelData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ risk, count }) => `${risk}: ${count}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {riskLevelData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="mt-8">
        <h3 className="font-semibold text-gray-900 mb-4">Recent Activity</h3>
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Last threat detected:</span>
              <span className="font-medium">2 minutes ago</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Last blocked request:</span>
              <span className="font-medium">5 minutes ago</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Dashboard updated:</span>
              <span className="font-medium">{metrics.lastUpdated.toLocaleTimeString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
