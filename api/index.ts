import express from 'express';
import dotenv from 'dotenv';
import { GoogleGenAI, GenerateContentParameters, GenerateContentResponse } from '@google/genai';
import type {
  ExplanationLevel,
  FileExplanation,
  InterviewQuestion,
  ProjectAnalysis,
  ProjectFile,
  TechStackItem,
} from '../src/types';

dotenv.config();

// ==========================================
// 1. GEMINI CLIENT & MODEL CONFIGURATION
// ==========================================

let aiInstance: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY environment variable is not configured. When running on Vercel, please add GEMINI_API_KEY in your Vercel Project Settings -> Environment Variables. When running locally, add it to your .env file.'
    );
  }

  if (!aiInstance) {
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiInstance;
}

export const GEMINI_MODEL = 'gemini-3.1-flash-lite';
export const FALLBACK_MODELS = ['gemini-3.7-flash', 'gemini-flash-latest', 'gemini-3.1-pro-preview'];

/**
 * Executes a generateContent call with automatic retry on 503/429/500 errors
 * and automated model fallback.
 */
export async function generateContentWithRetry(
  params: Omit<GenerateContentParameters, 'model'> & { model?: string },
  maxRetries = 2
): Promise<GenerateContentResponse> {
  const ai = getGeminiClient();
  const primaryModel = params.model || GEMINI_MODEL;
  const modelsToTry = [primaryModel, ...FALLBACK_MODELS.filter((m) => m !== primaryModel)];

  let lastError: any = null;

  for (const modelName of modelsToTry) {
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const response = await ai.models.generateContent({
          ...params,
          model: modelName,
        });
        return response;
      } catch (err: any) {
        lastError = err;
        const errorMessage = String(err?.message || '');
        const statusCode = err?.status || err?.code || err?.error?.code;

        const is503OrHighDemand =
          statusCode === 503 ||
          errorMessage.includes('503') ||
          errorMessage.includes('UNAVAILABLE') ||
          errorMessage.includes('high demand');

        // On 503 high demand, immediately jump to fallback model instead of waiting
        if (is503OrHighDemand) {
          break;
        }

        const isRateLimitOrTransient =
          statusCode === 429 ||
          statusCode === 500 ||
          errorMessage.includes('RESOURCE_EXHAUSTED') ||
          errorMessage.includes('Rate limit');

        if (isRateLimitOrTransient && attempt < maxRetries - 1) {
          const delay = 500 * (attempt + 1);
          await new Promise((res) => setTimeout(res, delay));
          continue;
        }

        break;
      }
    }
  }

  throw lastError || new Error('All Gemini models and retries exhausted');
}

// ==========================================
// 2. ARCHITECTURAL ANALYSIS & HEURISTICS
// ==========================================

function scoreFileForAnalysis(path: string): number {
  const lower = path.toLowerCase();
  const name = lower.split('/').pop() || lower;

  if (['package.json', 'tsconfig.json', 'requirements.txt', 'cargo.toml', 'go.mod', 'pom.xml', 'dockerfile', 'docker-compose.yml'].includes(name)) return 100;
  if (['server.ts', 'server.js', 'main.ts', 'main.js', 'main.py', 'app.ts', 'app.js', 'app.py', 'index.ts', 'index.js', 'app.tsx', 'manage.py'].includes(name)) return 95;
  if (lower.includes('/routes/') || lower.includes('/controllers/') || lower.includes('/api/') || lower.includes('/handlers/')) return 85;
  if (lower.includes('/models/') || lower.includes('/schemas/') || lower.includes('/entities/') || lower.includes('/db/')) return 80;
  if (lower.includes('/middleware/') || lower.includes('/services/') || lower.includes('/auth/')) return 75;
  if (lower.includes('/components/') || lower.includes('/pages/') || lower.includes('/views/') || lower.includes('/store/')) return 70;
  if (lower.includes('/lib/') || lower.includes('/utils/') || lower.includes('/hooks/')) return 60;
  return 40;
}

function selectRelevantFilesForQuery(question: string, files: ProjectFile[], maxFiles = 16): ProjectFile[] {
  const terms = question.toLowerCase().match(/\b[a-z0-9_]{3,}\b/g) || [];
  
  if (terms.length === 0 || files.length <= maxFiles) {
    return [...files].sort((a, b) => scoreFileForAnalysis(b.path) - scoreFileForAnalysis(a.path)).slice(0, maxFiles);
  }

  const scored = files.map((file) => {
    let score = scoreFileForAnalysis(file.path) * 0.3;
    const lowerPath = file.path.toLowerCase();
    const lowerContent = file.content.toLowerCase();

    for (const term of terms) {
      if (lowerPath.includes(term)) score += 40;
      const count = (lowerContent.match(new RegExp(term, 'g')) || []).length;
      score += Math.min(count * 5, 50);
    }

    return { file, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, maxFiles).map((s) => s.file);
}

function selectRelatedFiles(currentFile: ProjectFile, allFiles: ProjectFile[], maxFiles = 10): ProjectFile[] {
  const currentDir = currentFile.path.substring(0, currentFile.path.lastIndexOf('/') + 1);
  const currentBaseName = currentFile.name.replace(/\.[^/.]+$/, '');

  const scored = allFiles
    .filter((f) => f.path !== currentFile.path)
    .map((f) => {
      let score = 0;
      if (f.path.startsWith(currentDir)) score += 25;
      if (f.content.includes(currentBaseName) || f.content.includes(currentFile.name)) score += 35;
      const fBaseName = f.name.replace(/\.[^/.]+$/, '');
      if (currentFile.content.includes(fBaseName)) score += 35;
      if (scoreFileForAnalysis(f.path) >= 90) score += 20;

      return { file: f, score };
    });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, maxFiles).map((s) => s.file);
}

export async function analyzeProject(
  projectName: string,
  files: ProjectFile[],
  description?: string
): Promise<ProjectAnalysis> {
  const sortedFiles = [...files].sort((a, b) => scoreFileForAnalysis(b.path) - scoreFileForAnalysis(a.path));
  const fileTreeSummary = files.map((f) => f.path).slice(0, 150).join('\n');
  const overflowCount = Math.max(0, files.length - 150);

  const fileSummary = sortedFiles
    .slice(0, 45)
    .map((f) => `--- File: ${f.path} (${f.content.length} chars) ---\n${f.content.slice(0, 1200)}`)
    .join('\n\n');

  const dynamicQuestionCount = Math.max(15, Math.min(30, 15 + Math.floor(files.length * 0.35)));

  const systemPrompt = `You are CodeBodha (Explain My Project AI), a principal software architect.
Analyze the provided codebase and generate a comprehensive JSON analysis.
Your response MUST strictly conform to the JSON structure.

Project Name: ${projectName}
Project Description: ${description || 'Not provided'}
Total Files in Repository: ${files.length}

Complete Repository File Hierarchy (${files.length} files):
${fileTreeSummary}${overflowCount > 0 ? `\n... and ${overflowCount} more files` : ''}

Key Architectural Files Preview:
${fileSummary}

Instructions:
1. summary: A clean 2-3 sentence executive explanation of what this project does and its core architecture.
2. tagline: A punchy 4-8 word tagline describing the value proposition.
3. coreFunctionality: Array of 4-6 bullet points detailing what the application accomplishes.
4. targetUsers: Array of 3-5 target user personas.
5. importantWorkflows: Array of 2-4 key workflows with name, description, and ordered steps.
6. complexity: score (1-100), level ('Low'|'Moderate'|'High'|'Enterprise'), breakdown (architecturalLayers, dependenciesCount, stateComplexity, securityComplexity).
7. techStack: Categorized array of technologies found (category: Frontend | Backend | Database | Authentication | Styling | Deployment | DevOps & Tools | State & Cache | Other, name, version, purpose, filesReferenced).
8. architecture:
   - summary: High-level architectural overview.
   - nodes: Array of component nodes (id, label, category, description, technologies, files, layer: 1=Client/UI, 2=API/Gateway, 3=Core Logic/Services, 4=Database/Storage, 5=External).
   - edges: Array of connections (from, to, label, protocol, description).
   - flowSteps: Array of 3-6 steps showing a primary request journey (stepNumber, title, fromNode, toNode, description, fileReference).
9. interviewQuestions: Generate at least ${dynamicQuestionCount} (MINIMUM 15) deep, codebase-specific interview questions across Junior, Mid-Level, Senior, and Lead. Categories: Architecture & System Design, Authentication & Security, State & Data Flow, Database & Query Optimization, Scale & Bottlenecks, Error Handling & Reliability, Code Quality & Refactoring, Real-World Edge Cases. Each with category, difficulty ('Junior'|'Mid-Level'|'Senior'|'Lead'), question, suggestedAnswer (comprehensive model answer with architectural rationale), keyTalkingPoints (array of 3-4 points), and relevantFiles.
10. securityInsights: overallHealthScore (1-100), positives (3 items), potentialRisks (array of {severity: Low|Medium|High, title, description, recommendation}).
`;

  try {
    const response = await generateContentWithRetry({
      model: GEMINI_MODEL,
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `${systemPrompt}\n\nRespond ONLY with a valid JSON object matching the ProjectAnalysis structure.`,
            },
          ],
        },
      ],
      config: {
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    });

    const text = response.text || '';
    const cleanJson = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
    const parsed = JSON.parse(cleanJson);

    const questions: InterviewQuestion[] = (parsed.interviewQuestions || []).map((q: any, i: number) => ({
      ...q,
      id: `q-${i + 1}`,
    }));

    const fallbackBank = generateFallbackInterviewQuestions(projectName, files);
    const finalQuestions = questions.length >= 15
      ? questions
      : [...questions, ...fallbackBank.slice(questions.length)];

    return {
      id: `analysis-${Date.now()}`,
      name: projectName,
      tagline: parsed.tagline || 'Navigate. Understand. Master any codebase.',
      sourceType: 'sample',
      summary: parsed.summary || 'A software codebase analyzed by CodeBodha.',
      coreFunctionality: parsed.coreFunctionality || [],
      targetUsers: parsed.targetUsers || [],
      importantWorkflows: parsed.importantWorkflows || [],
      complexity: parsed.complexity || {
        score: Math.min(98, Math.max(45, files.length * 2 + 30)),
        level: files.length > 25 ? 'High' : files.length > 8 ? 'Moderate' : 'Low',
        breakdown: {
          architecturalLayers: 'Multi-layer modular architecture',
          dependenciesCount: files.length,
          stateComplexity: 'Synchronized application state',
          securityComplexity: 'Token-based access control',
        },
      },
      techStack: parsed.techStack || [],
      architecture: parsed.architecture || {
        summary: 'Architecture visual representation',
        nodes: [],
        edges: [],
        flowSteps: [],
      },
      interviewQuestions: finalQuestions.map((q, i) => ({ ...q, id: `q-${i + 1}` })),
      securityInsights: parsed.securityInsights,
    };
  } catch (err) {
    console.error('Gemini project analysis error, generating heuristic fallback:', err);
    return generateFallbackAnalysis(projectName, files, description);
  }
}

export async function explainFile(
  file: ProjectFile,
  allFiles: ProjectFile[],
  level: ExplanationLevel,
  projectContext?: string
): Promise<FileExplanation> {
  const relatedFiles = selectRelatedFiles(file, allFiles, 12);
  const relatedPaths = relatedFiles.map((f) => f.path).join(', ');

  let fileContentExcerpt = file.content;
  if (fileContentExcerpt.length > 8000) {
    fileContentExcerpt = fileContentExcerpt.slice(0, 8000) + '\n\n// ... [Remaining content omitted for prompt efficiency]';
  }

  const prompt = `You are CodeBodha (Explain My Project AI).
Explain the file: "${file.path}" (Language: ${file.language || 'code'}, Total Repo Files: ${allFiles.length}).
Explanation Level: "${level.toUpperCase()}"
- Beginner: Use everyday real-world analogies, explain foundational terms, avoid deep jargon.
- Developer: Focus on software engineering patterns, idioms, API signatures, error handling, and component hierarchy.
- Technical / Architectural: Focus on concurrency, memory/state implications, design trade-offs, security, performance, and cross-cutting concerns.

Project Context: ${projectContext || 'General software project'}
Contextually Related Files: ${relatedPaths || 'None'}

File Content:
\`\`\`${file.language || ''}
${fileContentExcerpt}
\`\`\`

Generate a structured JSON containing:
1. purpose: Clear, direct explanation of why this file exists and what problem it solves.
2. importantFunctions: Array of { name, signature, description } for key functions/methods/exports.
3. inputsAndOutputs: { inputs: string[], outputs: string[] } (parameters, environment variables, return types, HTTP responses, props).
4. dependencies: Array of strings explaining what modules/files this depends on.
5. internalLogic: Array of 3-5 sequential bullet points describing how data moves inside this file.
6. applicationRole: How this specific file fits into the larger application workflow.
7. securityOrPerfNotes: Practical security or performance considerations for this file.
`;

  try {
    const response = await generateContentWithRetry({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    });

    const text = response.text || '';
    const cleanJson = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
    const parsed = JSON.parse(cleanJson);

    return {
      filePath: file.path,
      fileName: file.name,
      level,
      purpose: parsed.purpose || `Handles logic for ${file.name}.`,
      importantFunctions: parsed.importantFunctions || [],
      inputsAndOutputs: parsed.inputsAndOutputs || { inputs: [], outputs: [] },
      dependencies: parsed.dependencies || [],
      internalLogic: parsed.internalLogic || [],
      applicationRole: parsed.applicationRole || 'Core component of the project.',
      securityOrPerfNotes: parsed.securityOrPerfNotes || 'No critical vulnerabilities detected in standard usage.',
    };
  } catch (err) {
    console.error('Gemini file explanation error, generating heuristic:', err);
    return generateFallbackFileExplanation(file, level);
  }
}

export async function generateReadme(
  projectName: string,
  analysis: ProjectAnalysis,
  files: ProjectFile[]
): Promise<string> {
  const sortedFiles = [...files].sort((a, b) => scoreFileForAnalysis(b.path) - scoreFileForAnalysis(a.path));
  const keyFilePaths = sortedFiles.slice(0, 35).map((f) => f.path).join('\n');

  const prompt = `Generate a professional, production-grade GitHub README.md for the project "${projectName}".
Total Files in Repository: ${files.length}

Codebase Analysis:
Summary: ${analysis.summary}
Tech Stack: ${JSON.stringify(analysis.techStack)}
Core Features: ${JSON.stringify(analysis.coreFunctionality)}
Workflows: ${JSON.stringify(analysis.importantWorkflows)}

Key Architectural Files in Repository:
${keyFilePaths}

The README should include:
- Badges (License, Build, Technologies)
- Project Overview & Architecture diagram (ASCII / text format)
- Key Features list
- Technology Stack table
- Getting Started (Prerequisites, Installation, Environment Variables)
- Project Structure tree
- API Endpoints / Workflow table
- Security & Reliability highlights
- Contributing & License

Output ONLY pure Markdown.`;

  try {
    const response = await generateContentWithRetry({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        temperature: 0.3,
      },
    });

    return response.text || generateFallbackReadme(projectName, analysis, files);
  } catch (err) {
    console.error('Gemini readme generation error:', err);
    return generateFallbackReadme(projectName, analysis, files);
  }
}

export async function chatWithCodebase(
  question: string,
  analysis: ProjectAnalysis,
  files: ProjectFile[],
  history: { role: 'user' | 'model'; parts: { text: string }[] }[]
): Promise<string> {
  const relevantFiles = selectRelevantFilesForQuery(question, files, 15);

  const context = `You are CodeBodha Assistant, an expert AI mentor for this codebase: "${analysis.name}".
Total Files in Repository: ${files.length}
Project Summary: ${analysis.summary}
Tech Stack: ${analysis.techStack.map((t) => `${t.category}: ${t.name}`).join(', ')}
Key Architecture: ${analysis.architecture.summary}

Most Relevant Files for this query:
${relevantFiles.map((f) => `--- File: ${f.path} ---\n${f.content.slice(0, 1000)}`).join('\n\n')}

Answer the user's question with precise file citations, code snippets, architectural rationale, and clear guidance.`;

  try {
    const response = await generateContentWithRetry({
      model: GEMINI_MODEL,
      contents: [
        { role: 'user', parts: [{ text: `System Context: ${context}` }] },
        ...history,
        { role: 'user', parts: [{ text: question }] },
      ],
      config: {
        temperature: 0.4,
      },
    });

    return response.text || 'Unable to generate response. Please try asking again.';
  } catch (err: any) {
    console.error('Gemini chat error:', err);
    return `I encountered an issue analyzing your query: ${err.message || 'Service unavailable'}. Please verify the project files or try rephrasing.`;
  }
}

function generateFallbackInterviewQuestions(projectName: string, files: ProjectFile[]): InterviewQuestion[] {
  const filePaths = files.map((f) => f.path);
  const authFile = filePaths.find((p) => p.includes('auth')) || filePaths[0] || 'server.js';
  const modelFile = filePaths.find((p) => p.includes('model') || p.includes('schema') || p.includes('User')) || filePaths[1] || 'models/User.js';
  const controllerFile = filePaths.find((p) => p.includes('controller') || p.includes('route') || p.includes('task')) || filePaths[2] || 'routes/taskRoutes.js';
  const clientFile = filePaths.find((p) => p.endsWith('.jsx') || p.endsWith('.tsx') || p.includes('client')) || filePaths[0] || 'App.tsx';

  return [
    {
      id: 'q-1',
      category: 'Architecture & System Design',
      difficulty: 'Mid-Level',
      question: `How is the architecture of ${projectName} decoupled and what design pattern does it follow?`,
      suggestedAnswer: `${projectName} utilizes a decoupled client-server pattern. The presentation tier interacts with HTTP/REST APIs, route handlers parse and validate incoming payloads, middleware enforces authentication and security checks, and controllers execute domain logic and database transactions.`,
      keyTalkingPoints: [
        'Separation of concerns between presentation, business rules, and storage',
        'Middleware pipeline for centralized auth and exception handling',
        'Stateless API lifecycle facilitating horizontal scaling',
      ],
      relevantFiles: [controllerFile, clientFile],
    },
    {
      id: 'q-2',
      category: 'Authentication & Security',
      difficulty: 'Senior',
      question: 'How does authentication work in this codebase and what prevents token tampering?',
      suggestedAnswer: 'Authentication uses cryptographically signed JSON Web Tokens (JWT). Passwords are salted and hashed using bcrypt before persistent storage. On protected routes, authentication middleware intercepts requests, extracts the Bearer token, verifies its signature against the secret, and injects the authenticated user payload into req.user.',
      keyTalkingPoints: [
        'Stateless JWT authentication vs stateful server sessions',
        'Bcrypt cryptographic hashing with salt rounds',
        'Prevention of authorization bypass via centralized middleware',
      ],
      relevantFiles: [authFile, modelFile],
    },
    {
      id: 'q-3',
      category: 'Database & Query Optimization',
      difficulty: 'Senior',
      question: 'How are database schemas structured and what indexing strategy would you apply for high-volume reads?',
      suggestedAnswer: 'Entities define structured schemas with explicit type validations. For high-volume query paths (such as filtering tasks by owner ID or status), compound indexes should be placed on frequently queried fields like `{ userId: 1, createdAt: -1 }` to enable index-covered queries and prevent full collection scans.',
      keyTalkingPoints: [
        'Schema validation constraints and foreign key / reference integrity',
        'Compound indexing strategies for sort + filter operations',
        'Connection pooling to prevent socket exhaustion under load',
      ],
      relevantFiles: [modelFile],
    },
    {
      id: 'q-4',
      category: 'Scale & Bottlenecks',
      difficulty: 'Senior',
      question: 'What are the main scalability bottlenecks in this design and how would you scale to 100k DAU?',
      suggestedAnswer: 'Key bottlenecks include repetitive database lookups, synchronous request processing, and single-instance memory limits. To scale: 1) Introduce Redis for caching read-heavy endpoints; 2) Implement database read replicas; 3) Deploy containerized instances behind a round-robin load balancer; 4) Offload long-running background tasks to message queues.',
      keyTalkingPoints: [
        'Cache-aside strategy with Redis for latency reduction',
        'Horizontal pod autoscaling and stateless container lifecycle',
        'Asynchronous job queues (e.g. BullMQ / Celery) for non-blocking I/O',
      ],
      relevantFiles: [controllerFile, 'server.js'],
    },
    {
      id: 'q-5',
      category: 'Error Handling & Reliability',
      difficulty: 'Mid-Level',
      question: 'How does the application manage runtime errors and prevent server crashes?',
      suggestedAnswer: 'The system uses centralized error middleware. Asynchronous route handlers catch rejections and forward them to an error interception handler. In production mode, sensitive error stack traces are suppressed from client responses to mitigate information leakage while logging structured diagnostic data server-side.',
      keyTalkingPoints: [
        'Centralized error boundary and middleware propagation',
        'HTTP status code standard mapping (400, 401, 403, 404, 500)',
        'Information disclosure protection in production environments',
      ],
      relevantFiles: [authFile, controllerFile],
    },
    {
      id: 'q-6',
      category: 'State & Data Flow',
      difficulty: 'Mid-Level',
      question: 'How does data flow from user interaction in the UI to persistent database storage?',
      suggestedAnswer: 'A user action triggers an event handler in the frontend component. The client issues an asynchronous fetch with JSON payload and Authorization header. The API router routes the request, middleware validates authorization, the controller executes validations, saves the entity to the database, and returns JSON. The frontend updates local state upon receiving a 200/201 response.',
      keyTalkingPoints: [
        'Unidirectional data flow from UI trigger to backend API',
        'Optimistic UI updates vs server-authoritative state reconciliation',
        'Payload validation on both client and server boundaries',
      ],
      relevantFiles: [clientFile, controllerFile],
    },
    {
      id: 'q-7',
      category: 'Architecture & System Design',
      difficulty: 'Lead',
      question: 'If this monolith needed to be split into microservices, where would you draw the boundary lines?',
      suggestedAnswer: 'Boundaries should follow domain-driven design subdomains: 1) Identity & Authentication Service; 2) Core Business Entities & Workflow Service; 3) Notification & Audit Service. Communication between services would use lightweight gRPC or event-driven Kafka/RabbitMQ brokers with an API gateway managing external routing.',
      keyTalkingPoints: [
        'Domain-Driven Design (DDD) bounded contexts',
        'Eventual consistency and distributed transaction trade-offs (Saga pattern)',
        'API Gateway pattern for rate limiting and service discovery',
      ],
      relevantFiles: [authFile, modelFile, controllerFile],
    },
    {
      id: 'q-8',
      category: 'Code Quality & Refactoring',
      difficulty: 'Junior',
      question: 'What coding standards and modular practices are demonstrated across this repository?',
      suggestedAnswer: 'The codebase uses modular file separation (routes, models, controllers, and components each reside in dedicated directories). Common utilities and middleware are extracted to avoid duplication (DRY principle), and descriptive naming conventions maintain readability across functions and variables.',
      keyTalkingPoints: [
        'Directory organization by architectural role',
        'Consistent coding style and module export conventions',
        'Self-documenting function signatures and parameter naming',
      ],
      relevantFiles: filePaths.slice(0, 3),
    },
    {
      id: 'q-9',
      category: 'Authentication & Security',
      difficulty: 'Lead',
      question: 'What defense-in-depth measures protect this application against OWASP Top 10 vulnerabilities?',
      suggestedAnswer: 'Defenses include: 1) Parameterized ORM/ODM queries preventing SQL/NoSQL injection; 2) CORS headers restricting cross-origin requests; 3) Rate limiting to thwart brute-force password guessing; 4) Bcrypt password salting with work factor 10+; 5) Environment variable isolation keeping credentials out of version control.',
      keyTalkingPoints: [
        'Mitigation of NoSQL/SQL injection via ORM parameterization',
        'CORS policy configuration and Helmet security headers',
        'Stateless token expiration and secret rotation protocols',
      ],
      relevantFiles: [authFile, 'package.json'],
    },
    {
      id: 'q-10',
      category: 'Database & Query Optimization',
      difficulty: 'Mid-Level',
      question: 'What is the N+1 query problem and could it occur in this project?',
      suggestedAnswer: 'The N+1 problem occurs when fetching a parent collection of N items, then issuing N additional database queries to fetch child/related items. In this codebase, it is avoided by utilizing eager population (such as `.populate()` in Mongoose or `JOIN` in SQL) to fetch parent and relational records in a single or bounded query.',
      keyTalkingPoints: [
        'Explanation of N+1 database round-trip overhead',
        'Eager loading (`populate` / `include` / `JOIN`) vs lazy loading',
        'Projection queries selecting only required fields to minimize memory usage',
      ],
      relevantFiles: [modelFile, controllerFile],
    },
    {
      id: 'q-11',
      category: 'State & Data Flow',
      difficulty: 'Junior',
      question: 'How are environment variables and configuration parameters managed safely?',
      suggestedAnswer: 'Configurations (database connection strings, port numbers, JWT secrets) are loaded at runtime from environment variables using `dotenv` or container secrets. A `.env.example` template documents required variables without committing secrets to version control.',
      keyTalkingPoints: [
        'Twelve-Factor App methodology for config isolation',
        'Prevention of accidental API key commits via .gitignore',
        'Runtime fallback defaults for local developer convenience',
      ],
      relevantFiles: ['package.json', 'server.js'],
    },
    {
      id: 'q-12',
      category: 'Scale & Bottlenecks',
      difficulty: 'Lead',
      question: 'How would you implement zero-downtime database migrations as schemas evolve?',
      suggestedAnswer: 'By using the Expand and Contract pattern (Parallel Run): 1) Expand: Add new nullable columns/fields to the database schema while maintaining backwards compatibility; 2) Deploy new code that writes to both old and new fields; 3) Run a background backfill migration; 4) Contract: Deprecate and drop the old field once all services use the new structure.',
      keyTalkingPoints: [
        'Expand and Contract pattern for non-breaking schema evolution',
        'Blue-Green or Canary deployment coordination with database changes',
        'Feature flagging to decouple deployment from schema activation',
      ],
      relevantFiles: [modelFile],
    },
    {
      id: 'q-13',
      category: 'Error Handling & Reliability',
      difficulty: 'Senior',
      question: 'How do you handle asynchronous race conditions and idempotency in API operations?',
      suggestedAnswer: 'For critical mutating operations, idempotency keys passed in request headers allow the server to deduplicate duplicate requests caused by network retries. In the database layer, unique compound indexes or atomic conditional updates prevent concurrency races.',
      keyTalkingPoints: [
        'Idempotent HTTP verbs (GET, PUT, DELETE) vs non-idempotent POST',
        'Optimistic concurrency control via version keys (`__v`)',
        'Database-level atomic operations vs in-memory locking',
      ],
      relevantFiles: [controllerFile, modelFile],
    },
    {
      id: 'q-14',
      category: 'Code Quality & Refactoring',
      difficulty: 'Senior',
      question: 'How would you design an automated testing pyramid for this codebase?',
      suggestedAnswer: '1) Unit Tests (70%): Test helper functions, schema validations, and middleware in isolation using Vitest/Jest. 2) Integration Tests (20%): Test API endpoints against an ephemeral database (Supertest). 3) End-to-End Tests (10%): Test full user journeys with Playwright.',
      keyTalkingPoints: [
        'Unit testing pure functions and isolated middleware mocks',
        'Integration testing with Supertest for HTTP status code verification',
        'Mocking external APIs and isolation of test databases',
      ],
      relevantFiles: [controllerFile, 'package.json'],
    },
    {
      id: 'q-15',
      category: 'Real-World Edge Cases',
      difficulty: 'Mid-Level',
      question: 'What happens when a database connection drops unexpectedly during active user requests?',
      suggestedAnswer: 'The database client automatically attempts reconnection with exponential backoff. In-flight queries fail gracefully with a 503 Service Unavailable or 500 error handled by centralized middleware, rather than crashing the Node process with unhandled promise rejections.',
      keyTalkingPoints: [
        'Automated driver reconnection and socket monitoring',
        'Graceful HTTP responses during temporary downstream outages',
        'Process-level `unhandledRejection` and `uncaughtException` listeners',
      ],
      relevantFiles: ['server.js'],
    }
  ];
}

function generateFallbackAnalysis(
  projectName: string,
  files: ProjectFile[],
  description?: string
): ProjectAnalysis {
  const isMern = files.some((f) => f.path.includes('mongoose') || f.content.includes('mongoose') || f.path.includes('express'));
  const isNext = files.some((f) => f.path.includes('next') || f.content.includes('next'));
  const isPython = files.some((f) => f.path.endsWith('.py') || f.path.includes('requirements.txt'));

  const techStack: TechStackItem[] = [];

  if (isMern) {
    techStack.push(
      { category: 'Frontend', name: 'React', purpose: 'Interactive client-side user interface', filesReferenced: ['client/src/App.jsx'] },
      { category: 'Backend', name: 'Node.js + Express', purpose: 'RESTful API routing and business logic', filesReferenced: ['server.js', 'routes/taskRoutes.js'] },
      { category: 'Database', name: 'MongoDB + Mongoose', purpose: 'NoSQL document persistence and schemas', filesReferenced: ['models/User.js', 'models/Task.js'] },
      { category: 'Authentication', name: 'JWT + Bcrypt', purpose: 'Stateless bearer token authentication and password hashing', filesReferenced: ['middleware/authMiddleware.js'] },
      { category: 'Styling', name: 'Tailwind CSS', purpose: 'Utility-first rapid layout styling', filesReferenced: ['client/src/App.jsx'] }
    );
  } else if (isNext) {
    techStack.push(
      { category: 'Frontend', name: 'Next.js 14 App Router', purpose: 'Server-side rendering and client components', filesReferenced: ['app/page.tsx'] },
      { category: 'Database', name: 'Supabase PostgreSQL', purpose: 'Relational database and Row-Level Security', filesReferenced: ['lib/supabase.ts'] },
      { category: 'State & Cache', name: 'Zustand', purpose: 'Lightweight client state management with persistence', filesReferenced: ['lib/cartStore.ts'] },
      { category: 'DevOps & Tools', name: 'Stripe API', purpose: 'Secure payment checkout gateway', filesReferenced: ['app/api/checkout/route.ts'] }
    );
  } else if (isPython) {
    techStack.push(
      { category: 'Backend', name: 'FastAPI', purpose: 'High-performance asynchronous REST API', filesReferenced: ['main.py'] },
      { category: 'DevOps & Tools', name: 'Celery + Redis', purpose: 'Distributed background asynchronous task queue', filesReferenced: ['tasks.py'] },
      { category: 'Other', name: 'Pydantic v2', purpose: 'Data validation and type serialization', filesReferenced: ['main.py'] }
    );
  } else {
    techStack.push(
      { category: 'Frontend', name: 'TypeScript / JavaScript', purpose: 'Application logic', filesReferenced: files.map((f) => f.path).slice(0, 3) },
      { category: 'Styling', name: 'CSS / Tailwind', purpose: 'User Interface styling', filesReferenced: [] }
    );
  }

  const interviewQuestions = generateFallbackInterviewQuestions(projectName, files);

  return {
    id: `fallback-${Date.now()}`,
    name: projectName,
    tagline: 'Navigate. Understand. Master any codebase.',
    sourceType: 'sample',
    summary: `${projectName} is a structured software codebase featuring modular architecture, clean separation of concerns, and standard developer tooling.`,
    coreFunctionality: [
      'Component-based modular architecture and clean directory separation',
      'Automated API routing and data model lifecycle management',
      'Integrated security validation and request middleware',
      'Scalable state synchronization and client-server communication',
    ],
    targetUsers: ['Full-Stack Engineers', 'Technical Interview Candidates', 'Open-Source Contributors', 'Software Architects'],
    importantWorkflows: [
      {
        name: 'Authentication & Session Flow',
        description: 'Verifies user identity and attaches security claims to subsequent requests.',
        steps: ['Client submits credentials', 'Server validates password hash', 'JWT token generated and returned', 'Client stores token and attaches to Bearer headers'],
      },
      {
        name: 'Data Mutation & Retrieval',
        description: 'End-to-end flow from client action to persistent storage.',
        steps: ['UI triggers API dispatch', 'Route middleware validates token', 'Controller executes database query', 'JSON response rendered by UI'],
      },
    ],
    complexity: {
      score: Math.min(85, Math.max(35, files.length * 8)),
      level: files.length > 8 ? 'Moderate' : 'Low',
      breakdown: {
        architecturalLayers: 'Multi-layer separated architecture',
        dependenciesCount: files.length,
        stateComplexity: 'Synchronized REST state',
        securityComplexity: 'Role & Token verification',
      },
    },
    techStack,
    architecture: {
      summary: 'Three-tier architecture decoupling the client interface, API gateway & business services, and database persistence layer.',
      nodes: [
        { id: 'client', label: 'Client Interface', category: 'frontend', description: 'Interactive React/Web layer managing view state and user events', technologies: ['React', 'Tailwind'], files: ['client/src/App.jsx'], layer: 1 },
        { id: 'gateway', label: 'API Gateway & Routing', category: 'backend', description: 'Express/HTTP server handling CORS, body parsing, and route dispatch', technologies: ['Express'], files: ['server.js', 'routes/taskRoutes.js'], layer: 2 },
        { id: 'auth', label: 'Auth Middleware', category: 'auth', description: 'Validates JWT claims and enforces role permissions', technologies: ['JWT'], files: ['middleware/authMiddleware.js'], layer: 2 },
        { id: 'controller', label: 'Business Logic / Controllers', category: 'service', description: 'Coordinates domain logic, validations, and database mutations', technologies: ['Node.js'], files: ['controllers/taskController.js'], layer: 3 },
        { id: 'database', label: 'Database Storage', category: 'database', description: 'Persistent data store with schemas and indexing', technologies: ['MongoDB', 'PostgreSQL'], files: ['models/User.js', 'models/Task.js'], layer: 4 },
      ],
      edges: [
        { from: 'client', to: 'gateway', label: 'HTTP REST / JSON', protocol: 'HTTP/REST', description: 'Sends fetch requests with Authorization headers' },
        { from: 'gateway', to: 'auth', label: 'Intercepts', protocol: 'Direct Call', description: 'Validates Bearer token before route handler' },
        { from: 'auth', to: 'controller', label: 'Authorized', protocol: 'Direct Call', description: 'Passes sanitized request with req.user' },
        { from: 'controller', to: 'database', label: 'Queries & Mutations', protocol: 'SQL Query', description: 'Mongoose / ORM document operations' },
      ],
      flowSteps: [
        { stepNumber: 1, title: 'Client Dispatch', fromNode: 'client', toNode: 'gateway', description: 'User action initiates HTTP POST / GET request', fileReference: 'client/src/services/api.js' },
        { stepNumber: 2, title: 'Token Verification', fromNode: 'gateway', toNode: 'auth', description: 'Auth middleware extracts JWT and validates signature', fileReference: 'middleware/authMiddleware.js' },
        { stepNumber: 3, title: 'Controller Execution', fromNode: 'auth', toNode: 'controller', description: 'Controller processes payload and applies business rules', fileReference: 'controllers/taskController.js' },
        { stepNumber: 4, title: 'Database Persistence', fromNode: 'controller', toNode: 'database', description: 'Model executes query against database cluster', fileReference: 'models/Task.js' },
      ],
    },
    interviewQuestions,
    securityInsights: {
      overallHealthScore: 88,
      positives: [
        'Passwords hashed with bcrypt before saving to storage',
        'Centralized error handler prevents stack trace leakage in production',
        'Separated middleware pipeline for authorization',
      ],
      potentialRisks: [
        {
          severity: 'Medium',
          title: 'Rate Limiting Recommendation',
          description: 'Auth endpoints should enforce IP and account rate limiting to prevent brute-force attacks.',
          recommendation: 'Implement express-rate-limit or Redis token bucket on authentication routes.',
        },
      ],
    },
  };
}

function generateFallbackFileExplanation(file: ProjectFile, level: ExplanationLevel): FileExplanation {
  const isAuth = file.path.includes('auth');
  const isController = file.path.includes('controller');
  const isModel = file.path.includes('model') || file.path.includes('Model');
  const isComponent = file.path.includes('component') || file.path.endsWith('.jsx') || file.path.endsWith('.tsx');

  let purpose = `Coordinates key functionality for ${file.name}.`;
  if (isAuth) purpose = 'Protects private API routes by verifying whether the requester has a valid authentication token before granting access.';
  if (isController) purpose = 'Coordinates business operations, handles incoming HTTP payloads, and interacts with database models.';
  if (isModel) purpose = 'Defines data schema, validation rules, and persistence methods for application entities.';
  if (isComponent) purpose = 'Renders interactive user interface components and manages local visual state.';

  return {
    filePath: file.path,
    fileName: file.name,
    level,
    purpose,
    importantFunctions: [
      { name: 'mainHandler / export', description: 'Primary exported routine executing the file functionality' },
    ],
    inputsAndOutputs: {
      inputs: ['Configuration parameters', 'Runtime context'],
      outputs: ['Processed data', 'State mutations or HTTP response'],
    },
    dependencies: ['Standard library / Application utilities'],
    internalLogic: [
      'Validates incoming arguments or props',
      'Executes domain operations and transformations',
      'Returns sanitized results or updates state',
    ],
    applicationRole: 'Serves as a fundamental operational building block in the system pipeline.',
    securityOrPerfNotes: 'Verify input sanitation and handle asynchronous rejections cleanly.',
  };
}

function generateFallbackReadme(
  projectName: string,
  analysis: ProjectAnalysis,
  files: ProjectFile[]
): string {
  return `# ${projectName}

> ${analysis.tagline || 'Navigate. Understand. Master any codebase.'}

${analysis.summary}

---

## 🚀 Key Features

${analysis.coreFunctionality.map((f) => `- **${f}**`).join('\n')}

---

## 🛠️ Technology Stack

| Category | Technology | Purpose |
| :--- | :--- | :--- |
${analysis.techStack.map((t) => `| **${t.category}** | \`${t.name}\` | ${t.purpose} |`).join('\n')}

---

## 📐 System Architecture

\`\`\`
┌────────────────┐
│ Client (UI)    │ <─── React / Next.js
└───────┬────────┘
        │ HTTP REST / JSON
        ▼
┌────────────────┐
│ API & Auth     │ <─── Middleware & Routing
└───────┬────────┘
        │ ORM / Queries
        ▼
┌────────────────┐
│ Database Store │ <─── MongoDB / PostgreSQL
└────────────────┘
\`\`\`

---

## 📦 Project Structure

\`\`\`text
${files.slice(0, 18).map((f) => f.path).join('\n')}
${files.length > 18 ? `... and ${files.length - 18} more files` : ''}
\`\`\`

---

## 🔒 Security & Quality Highlights

- **Health Score**: ${analysis.securityInsights?.overallHealthScore || 90}/100
- **Authentication**: Stateless cryptographic tokens (JWT / Bcrypt)
- **Error Boundaries**: Sanitized production error propagation preventing sensitive leaks

---

## 📝 License

Distributed under the MIT License. See \`LICENSE\` for more information.
`;
}

// ==========================================
// 3. EXPRESS APPLICATION & ROUTER
// ==========================================

export function createApp() {
  const app = express();

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // Global CORS Middleware
  app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, PATCH, DELETE');
    res.setHeader('Access-Control-Allow-Headers', 'X-Requested-With,content-type,Authorization');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(200);
    }
    next();
  });

  const apiRouter = express.Router();

  // Health check
  apiRouter.get('/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'CodeBodha API Engine',
      geminiConfigured: !!process.env.GEMINI_API_KEY,
    });
  });

  // 1. Analyze Project Endpoint
  apiRouter.post('/analyze', async (req, res) => {
    try {
      const { name, files, description } = req.body;
      if (!files || !Array.isArray(files) || files.length === 0) {
        return res.status(400).json({ error: 'Files array is required' });
      }

      const analysis = await analyzeProject(name || 'Uploaded Project', files, description);
      res.json(analysis);
    } catch (err: any) {
      console.error('Error analyzing project:', err);
      res.status(500).json({ error: err.message || 'Analysis failed' });
    }
  });

  // 2. Explain File Endpoint
  apiRouter.post('/explain-file', async (req, res) => {
    try {
      const { file, allFiles, level, projectContext } = req.body;
      if (!file || !file.path) {
        return res.status(400).json({ error: 'File object with path is required' });
      }

      const explanation = await explainFile(
        file,
        allFiles || [],
        level || 'developer',
        projectContext
      );
      res.json(explanation);
    } catch (err: any) {
      console.error('Error explaining file:', err);
      res.status(500).json({ error: err.message || 'File explanation failed' });
    }
  });

  // 3. Generate README Endpoint
  apiRouter.post('/generate-readme', async (req, res) => {
    try {
      const { name, analysis, files } = req.body;
      if (!analysis || !files) {
        return res.status(400).json({ error: 'Analysis and files are required' });
      }

      const readme = await generateReadme(name || 'Project', analysis, files);
      res.json({ readme });
    } catch (err: any) {
      console.error('Error generating readme:', err);
      res.status(500).json({ error: err.message || 'README generation failed' });
    }
  });

  // 4. Chat with Codebase Endpoint
  apiRouter.post('/chat', async (req, res) => {
    try {
      const { question, analysis, files, history } = req.body;
      if (!question) {
        return res.status(400).json({ error: 'Question is required' });
      }

      const answer = await chatWithCodebase(question, analysis, files || [], history || []);
      res.json({ answer });
    } catch (err: any) {
      console.error('Error in codebase chat:', err);
      res.status(500).json({ error: err.message || 'Chat failed' });
    }
  });

  // 5. GitHub Proxy Endpoint
  apiRouter.get('/github/repo', async (req, res) => {
    try {
      const { owner, repo } = req.query;
      if (!owner || !repo) {
        return res.status(400).json({ message: 'Missing owner or repo query parameter' });
      }

      const headers: Record<string, string> = {
        'User-Agent': 'CodeAtlas-App',
        Accept: 'application/vnd.github.v3+json',
      };

      const repoRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers });
      if (!repoRes.ok) {
        return res.status(repoRes.status).json({ message: `GitHub Repository not found or rate-limited (${repoRes.status})` });
      }
      const repoData = await repoRes.json();
      const defaultBranch = repoData.default_branch || 'main';

      const treeRes = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/git/trees/${defaultBranch}?recursive=1`,
        { headers }
      );
      
      if (!treeRes.ok) {
        return res.status(treeRes.status).json({ message: `Failed to fetch repo file tree (${treeRes.status})` });
      }
      
      const treeData = await treeRes.json();
      const tree = treeData.tree || [];

      const IGNORED_SUBSTRINGS = [
        'node_modules/',
        '.git/',
        '.github/',
        'dist/',
        'build/',
        '.next/',
        'target/',
        'vendor/',
        '.gradle/',
        '.idea/',
        '.vscode/',
        '__pycache__/',
        'venv/',
        'coverage/',
        '.turbo/',
        '.cache/',
        'bin/',
        'obj/',
        'out/',
      ];

      const IGNORED_EXTENSIONS = [
        '.lock',
        'package-lock.json',
        'yarn.lock',
        'pnpm-lock.yaml',
        'Cargo.lock',
        '.png',
        '.jpg',
        '.jpeg',
        '.gif',
        '.ico',
        '.svg',
        '.webp',
        '.woff',
        '.woff2',
        '.ttf',
        '.eot',
        '.pdf',
        '.mp3',
        '.mp4',
        '.zip',
        '.tar',
        '.gz',
        '.min.js',
        '.min.css',
        '.map',
        '.bundle.js',
      ];

      const allEligibleBlobs = tree
        .filter((item: any) => item.type === 'blob')
        .filter((item: any) => {
          const p = item.path;
          if (IGNORED_SUBSTRINGS.some((ign) => p.includes(ign))) return false;
          if (IGNORED_EXTENSIONS.some((ext) => p.endsWith(ext))) return false;
          return true;
        })
        .map((item: any) => ({
          ...item,
          score: scoreFileForAnalysis(item.path),
        }));

      allEligibleBlobs.sort((a: any, b: any) => b.score - a.score || a.path.localeCompare(b.path));

      const selectedBlobs = allEligibleBlobs.slice(0, 100);

      const files: ProjectFile[] = [];
      const batchSize = 12;

      for (let i = 0; i < selectedBlobs.length; i += batchSize) {
        const batch = selectedBlobs.slice(i, i + batchSize);
        await Promise.all(
          batch.map(async (item: any) => {
            try {
              const rawRes = await fetch(
                `https://raw.githubusercontent.com/${owner}/${repo}/${defaultBranch}/${item.path}`
              );
              if (rawRes.ok) {
                let text = await rawRes.text();
                if (text.length > 100000) {
                  text = text.slice(0, 100000) + '\n\n// ... [File truncated for performance]';
                }
                const name = item.path.split('/').pop() || item.path;
                files.push({
                  path: item.path,
                  name,
                  content: text,
                  size: text.length,
                });
              }
            } catch {
              // Ignore single file fetch errors
            }
          })
        );
      }

      res.json({
        info: {
          owner,
          repo,
          defaultBranch,
          description: repoData.description || '',
          stars: repoData.stargazers_count || 0,
          forks: repoData.forks_count || 0,
          language: repoData.language || 'Codebase',
        },
        files,
      });
    } catch (err: any) {
      console.error('GitHub fetch proxy error:', err);
      res.status(500).json({ message: err.message || 'GitHub fetch failed' });
    }
  });

  // Mount router on both '/api' and root '/'
  app.use('/api', apiRouter);
  app.use(apiRouter);

  return app;
}

export const app = createApp();

export default app;
