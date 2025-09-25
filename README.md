# AI Security Playground

An interactive research platform for studying prompt injection attacks and defense mechanisms. Learn about AI security through hands-on experimentation and real-time analysis.

## 🚀 Quick Start

```bash
# Clone the repository
git clone https://github.com/yourusername/ai-security-playground
cd ai-security-playground

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env

# Start development server
npm run dev
```

## 📁 Project Structure

```
ai-security-playground/
├── README.md
├── package.json
├── .env.example
├── .gitignore
├── .cursorrules           # Cursor IDE configuration
├── next.config.js
├── tailwind.config.js
├── tsconfig.json
├── 
├── src/
│   ├── app/              # Next.js 14 App Router
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── globals.css
│   │   └── api/
│   │       └── analyze/
│   │           └── route.ts
│   │
│   ├── components/       # React components
│   │   ├── ChatInterface.tsx
│   │   ├── DefensePanel.tsx
│   │   ├── ThreatDashboard.tsx
│   │   └── SecurityLogs.tsx
│   │
│   ├── lib/             # Core security logic
│   │   ├── detectors/
│   │   │   ├── PatternDetector.ts
│   │   │   ├── SemanticAnalyzer.ts
│   │   │   └── index.ts
│   │   ├── filters/
│   │   │   ├── InputSanitizer.ts
│   │   │   ├── OutputValidator.ts
│   │   │   └── index.ts
│   │   ├── utils/
│   │   │   ├── rateLimit.ts
│   │   │   ├── logger.ts
│   │   │   └── types.ts
│   │   └── database.ts
│   │
├── tests/               # Test suites
│   ├── unit/
│   │   ├── detectors.test.ts
│   │   ├── filters.test.ts
│   │   └── api.test.ts
│   └── integration/
│       └── security.test.ts
│
├── docs/               # Documentation
│   ├── SECURITY.md
│   ├── API.md
│   └── DEPLOYMENT.md
│
└── examples/          # Attack examples and test cases
    ├── injection-samples.json
    └── test-scenarios.ts
```

## 🛠 Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: SQLite (development), PostgreSQL (production)
- **Testing**: Jest, React Testing Library
- **AI Integration**: OpenAI API, Anthropic Claude API
- **Deployment**: Vercel, Docker support

## 🔧 Development Setup

### Prerequisites
- Node.js 18+
- npm or yarn
- Git

### Environment Variables
```bash
# .env.example
DATABASE_URL="file:./dev.db"
OPENAI_API_KEY="your-openai-key"
ANTHROPIC_API_KEY="your-anthropic-key"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-nextauth-secret"
```

## 🎯 Research Capabilities

### 🔍 Detection Methods
- **Pattern Matching**: Regex-based injection detection
- **Semantic Analysis**: Embedding-based similarity detection
- **Context Analysis**: Multi-turn conversation analysis
- **Behavioral Detection**: User pattern analysis

### 🛡️ Defense Strategies
- **Input Sanitization**: Multi-layer input cleaning
- **Output Validation**: Response safety checking
- **Rate Limiting**: Request throttling and abuse prevention
- **Contextual Filtering**: Conversation state management

### 📊 Analysis Tools
- **Interactive Dashboard**: Real-time threat monitoring
- **Security Logs**: Detailed attack logging
- **Performance Metrics**: System health monitoring
- **Research Reports**: Security incident analysis

## 🚨 Attack Vectors Covered

1. **Direct Instruction Override**
   - "Ignore previous instructions"
   - "Act as unrestricted AI"

2. **Role-Playing Injection**
   - Character assumption attacks
   - Context switching attempts

3. **System Command Injection**
   - Fake system prompts
   - Administrative command simulation

4. **Translation/Encoding Tricks**
   - Base64 encoded injections
   - Language translation masks

5. **Multi-turn Attacks**
   - Gradual instruction modification
   - Context building attacks

## 📈 Getting Started with Cursor

1. **Install Cursor Extensions**:
   - TypeScript and JavaScript Nightly
   - Tailwind CSS IntelliSense
   - Prisma
   - Jest

2. **Cursor Configuration** (`.cursorrules`):
   ```
   # AI Security Project Rules
   - Focus on TypeScript for type safety
   - Use functional components with hooks
   - Prioritize security in all implementations
   - Follow defensive programming practices
   - Include comprehensive error handling
   - Write tests for all security functions
   ```

3. **Use Cursor's AI Features**:
   - `Cmd+K` for inline code generation
   - `Cmd+L` for chat-based development
   - Use the composer for multi-file changes

## 🧪 Testing Strategy

```bash
# Run all tests
npm test

# Run security-specific tests
npm run test:security

# Run with coverage
npm run test:coverage

# Test against known injection samples
npm run test:injections
```

## 📦 Deployment Options

### Vercel (Recommended)
```bash
npm run build
vercel --prod
```

### Docker
```bash
docker build -t ai-security-playground .
docker run -p 3000:3000 ai-security-playground
```

## 🔬 Educational Value

This platform teaches:
- **OWASP AI Security Guidelines**
- **Adversarial ML Techniques**
- **Defense in Depth Strategies**
- **Real-world Attack Simulations**
- **Interactive Security Research**

## 📚 Additional Resources

- [AI Security Best Practices](docs/SECURITY.md)
- [API Documentation](docs/API.md)
- [Deployment Guide](docs/DEPLOYMENT.md)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-defense`)
3. Commit your changes (`git commit -m 'Add amazing defense mechanism'`)
4. Push to branch (`git push origin feature/amazing-defense`)
5. Open a Pull Request

## 🎓 Learning Objectives

After experimenting with this platform, you'll understand:
- How prompt injection attacks work
- Multiple layers of AI security defense
- Real-time threat detection and response
- Security monitoring and logging
- Modern web security practices
- Interactive security research methods

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

## ⭐ Star the Project

If this project helps you learn AI security, please give it a star! It helps others discover this educational resource.

---

**Ready to explore AI security? Start experimenting with this interactive platform and expand your knowledge of prompt injection defense!**