export type ExplanationLevel = 'beginner' | 'developer' | 'technical';

export interface ProjectFile {
  path: string;
  name: string;
  content: string;
  size?: number;
  language?: string;
}

export interface FileTreeNode {
  name: string;
  path: string;
  type: 'file' | 'directory';
  children?: FileTreeNode[];
  size?: number;
  language?: string;
}

export interface TechStackItem {
  category: string;
  name: string;
  version?: string;
  purpose: string;
  filesReferenced: string[];
}

export interface ArchitectureNode {
  id: string;
  label: string;
  category: string;
  description: string;
  technologies?: string[];
  files?: string[];
  filePath?: string;
  layer?: number; // 1: Client/UI, 2: API/Routing, 3: Core Logic/Services, 4: Data/DB, 5: External
  connections?: string[];
}

export interface ArchitectureEdge {
  from: string;
  to: string;
  label: string;
  protocol?: string;
  description?: string;
}

export interface ArchitectureFlowStep {
  stepNumber: number;
  title?: string;
  from?: string;
  fromNode?: string;
  to?: string;
  toNode?: string;
  action?: string;
  description?: string;
  payload?: string;
  fileReference?: string;
}

export interface ProjectArchitecture {
  summary: string;
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
  flowSteps: ArchitectureFlowStep[];
}

export interface FileExplanation {
  filePath: string;
  fileName: string;
  level: ExplanationLevel;
  purpose: string;
  importantFunctions: {
    name: string;
    signature?: string;
    description: string;
  }[];
  inputsAndOutputs?: {
    inputs: string[];
    outputs: string[];
  };
  dependencies?: string[];
  internalLogic: string[];
  applicationRole: string;
  securityOrPerfNotes?: string;
}

export interface InterviewQuestion {
  id: string;
  category: string;
  difficulty: 'Junior' | 'Mid-Level' | 'Senior' | 'Lead' | string;
  question: string;
  suggestedAnswer: string;
  keyTalkingPoints: string[];
  relevantFiles: string[];
  userPracticed?: boolean;
}

export interface DependencyLink {
  source: string;
  target: string;
  type: 'import' | 'api-call' | 'data-model' | 'config';
}

export interface ProjectAnalysis {
  id: string;
  name: string;
  tagline: string;
  sourceType: 'github' | 'zip' | 'paste' | 'sample';
  sourceUrl?: string;
  summary: string;
  coreFunctionality: string[];
  targetUsers: string[];
  importantWorkflows: {
    name: string;
    description: string;
    steps: string[];
  }[];
  complexity: {
    score: number; // 1-100
    level: 'Low' | 'Moderate' | 'High' | 'Enterprise';
    breakdown: {
      architecturalLayers: string;
      dependenciesCount?: number;
      stateComplexity: string;
      securityComplexity: string;
    };
  };
  techStack: TechStackItem[];
  architecture: ProjectArchitecture;
  interviewQuestions: InterviewQuestion[];
  generatedReadme?: string;
  securityInsights?: {
    overallHealthScore: number;
    positives: string[];
    potentialRisks: {
      severity: 'Low' | 'Medium' | 'High';
      title: string;
      description: string;
      recommendation: string;
    }[];
  };
}

export interface ProjectData {
  id: string;
  name: string;
  description: string;
  files: ProjectFile[];
  sourceUrl?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}
