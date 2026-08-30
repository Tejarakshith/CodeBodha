import React from 'react';
import { 
  FolderGit2, 
  Upload, 
  BookOpen, 
  Code2, 
  Layers, 
  FileText, 
  HelpCircle, 
  MessageSquare, 
  ShieldCheck, 
  Sparkles,
  GitFork
} from 'lucide-react';
import { ExplanationLevel, ProjectData } from '../types';

interface HeaderProps {
  currentProject: ProjectData | null;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  explanationLevel: ExplanationLevel;
  setExplanationLevel: (level: ExplanationLevel) => void;
  onOpenProjectModal: () => void;
  onOpenSecurityModal: () => void;
  isAnalyzing: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentProject,
  activeTab,
  setActiveTab,
  explanationLevel,
  setExplanationLevel,
  onOpenProjectModal,
  onOpenSecurityModal,
  isAnalyzing,
}) => {
  const tabs = [
    { id: 'overview', label: 'Overview & Stack', icon: BookOpen },
    { id: 'files', label: 'File Explorer & AI', icon: Code2 },
    { id: 'architecture', label: 'Architecture & Flow', icon: Layers },
    { id: 'dependencies', label: 'Dependencies', icon: GitFork },
    { id: 'readme', label: 'README Generator', icon: FileText },
    { id: 'interview', label: 'Interview Prep', icon: HelpCircle },
    { id: 'chat', label: 'Codebase Chat', icon: MessageSquare },
  ];

  const hasProject = Boolean(currentProject && currentProject.files && currentProject.files.length > 0);
  const projectName = currentProject?.name || 'No Codebase Loaded';
  const fileCount = currentProject?.files?.length || 0;

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 text-slate-900 shadow-xs">
      {/* Top Brand Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Brand & Project Info */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-700 flex items-center justify-center shadow-indigo-500/20 shadow-md">
              <FolderGit2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-tight text-slate-900">CodeBodha</span>
                <span className="text-[10px] uppercase tracking-wider font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 px-1.5 py-0.5 rounded-md">
                  AI Explorer
                </span>
              </div>
              <p className="text-xs text-slate-500 font-normal hidden sm:block">
                Navigate. Understand. Master any codebase.
              </p>
            </div>
          </div>

          {/* Active project pill & Switch button */}
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenProjectModal}
              id="switch-project-btn"
              className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200/80 border border-slate-200 text-slate-800 rounded-lg transition-colors shadow-2xs"
              title={hasProject ? 'Switch or analyze another repository' : 'Import or analyze a codebase'}
            >
              <Upload className="w-3.5 h-3.5 text-indigo-600" />
              <span className="truncate max-w-[140px] sm:max-w-[200px] font-semibold text-slate-900">
                {projectName}
              </span>
              <span className="text-[10px] bg-white text-slate-600 px-1.5 py-0.5 rounded font-mono border border-slate-200">
                {fileCount} {fileCount === 1 ? 'file' : 'files'}
              </span>
            </button>
          </div>
        </div>

        {/* Global Controls: Explanation Level Selector + Security Audit */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
          {/* Explanation Level Pill */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <span className="text-[11px] font-semibold text-slate-500 px-2 flex items-center gap-1 hidden lg:flex">
              <Sparkles className="w-3 h-3 text-amber-500" /> Level:
            </span>
            {(['beginner', 'developer', 'technical'] as ExplanationLevel[]).map((lvl) => (
              <button
                key={lvl}
                onClick={() => setExplanationLevel(lvl)}
                id={`explanation-level-${lvl}`}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg capitalize transition-all ${
                  explanationLevel === lvl
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          {/* Security & Health Button */}
          <button
            onClick={hasProject ? onOpenSecurityModal : onOpenProjectModal}
            id="open-security-insights-btn"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl transition-colors shadow-2xs"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span className="hidden sm:inline">Health & Security</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex overflow-x-auto no-scrollbar border-t border-slate-200">
        <div className="flex space-x-1 py-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                onClick={() => {
                  if (!hasProject) {
                    onOpenProjectModal();
                  } else {
                    setActiveTab(tab.id);
                  }
                }}
                className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                  isActive && hasProject
                    ? 'bg-indigo-50 text-indigo-700 border-b-2 border-indigo-600 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive && hasProject ? 'text-indigo-600' : 'text-slate-400'}`} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
