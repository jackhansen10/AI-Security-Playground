import ChatInterface from '@/components/ChatInterface'
import DefensePanel from '@/components/DefensePanel'
import ThreatDashboard from '@/components/ThreatDashboard'
import SecurityLogs from '@/components/SecurityLogs'

export default function Home() {
  return (
    <main className="container mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          AI Prompt Injection Defense Framework
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Advanced security framework for detecting and preventing prompt injection attacks. 
          Test your inputs against multiple detection mechanisms and learn about AI security.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="space-y-6">
          <ChatInterface />
          <DefensePanel />
        </div>
        <div className="space-y-6">
          <ThreatDashboard />
          <SecurityLogs />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">About This Framework</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">🔍</span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Detection Systems</h3>
            <p className="text-sm text-gray-600">
              Pattern matching, semantic analysis, and behavioral detection to identify threats.
            </p>
          </div>
          <div className="text-center">
            <div className="bg-green-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">🛡️</span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Defense Mechanisms</h3>
            <p className="text-sm text-gray-600">
              Input sanitization, output validation, and rate limiting for comprehensive protection.
            </p>
          </div>
          <div className="text-center">
            <div className="bg-purple-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">📊</span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Monitoring & Analytics</h3>
            <p className="text-sm text-gray-600">
              Real-time dashboard and security logs for comprehensive threat monitoring.
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
