import React from 'react';
import { 
  Github, 
  FolderArchive, 
  FileCode, 
  ArrowRight,
  Sparkles,
  Layers,
  HelpCircle,
  ShieldCheck,
  Code2
} from 'lucide-react';

interface EmptyStateProps {
  onSelectOption: (mode: 'github' | 'zip' | 'paste') => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ onSelectOption }) => {
  const options = [
    {
      id: 'github' as const,
      title: 'Connect GitHub Repository',
      description: 'Analyze any public repository directly by entering its URL or owner/repo path.',
      icon: Github,
      tag: 'GitHub URL',
      buttonText: 'Connect GitHub',
      buttonClass: 'bg-indigo-600 hover:bg-indigo-700 text-white',
      badgeBg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    },
    {
      id: 'zip' as const,
      title: 'Upload Project ZIP',
      description: 'Upload a compressed folder of your source code to unpack and analyze in-browser.',
      icon: FolderArchive,
      tag: 'Local Archive',
      buttonText: 'Upload ZIP',
      buttonClass: 'bg-slate-900 hover:bg-slate-800 text-white',
      badgeBg: 'bg-slate-100 text-slate-700 border-slate-200',
    },
    {
      id: 'paste' as const,
      title: 'Paste Code or Snippet',
      description: 'Paste source code or configuration files to instantly inspect logic and structure.',
      icon: FileCode,
      tag: 'Raw Code',
      buttonText: 'Paste Code',
      buttonClass: 'bg-slate-900 hover:bg-slate-800 text-white',
      badgeBg: 'bg-slate-100 text-slate-700 border-slate-200',
    },
  ];

  const features = [
    {
      icon: Layers,
      title: 'Architecture & Visual Flow',
      desc: 'Layered component maps and end-to-end request lifecycle paths.',
    },
    {
      icon: Code2,
      title: '3-Tier File Explanations',
      desc: 'Beginner, Developer, and Technical depth with inline file citations.',
    },
    {
      icon: HelpCircle,
      title: 'Architectural Interview Prep',
      desc: 'Codebase-specific interview questions spanning Junior to Lead levels.',
    },
    {
      icon: ShieldCheck,
      title: 'Security & Dependency Audits',
      desc: 'Automated vulnerability detection, permission checks, and tech stack mapping.',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto py-8 sm:py-12 px-4 space-y-12">
      {/* Hero Intro */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
          <span>AI Codebase Intelligence</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Ready to understand your codebase?
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Import a GitHub repository, upload a project ZIP, or paste your code to begin AI-powered analysis.
        </p>
      </div>

      {/* 3 Main Import Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {options.map((opt) => {
          const Icon = opt.icon;
          return (
            <div
              key={opt.id}
              id={`empty-card-${opt.id}`}
              onClick={() => onSelectOption(opt.id)}
              className="bg-white rounded-2xl border border-slate-200 hover:border-indigo-500 hover:shadow-md transition-all p-6 flex flex-col justify-between cursor-pointer group space-y-5"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200 group-hover:bg-indigo-50 group-hover:border-indigo-200 flex items-center justify-center text-slate-700 group-hover:text-indigo-600 transition">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border ${opt.badgeBg}`}>
                    {opt.tag}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition">
                    {opt.title}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {opt.description}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <button
                  type="button"
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-2xs ${opt.buttonClass}`}
                >
                  <span>{opt.buttonText}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Feature Capabilities Grid */}
      <div className="border-t border-slate-200/80 pt-10">
        <div className="text-center mb-6">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            What CodeBodha Analyzes
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="p-4 bg-white/70 rounded-xl border border-slate-200/80 space-y-2"
              >
                <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                  <Icon className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-bold text-slate-900">{feat.title}</h4>
                <p className="text-[11px] text-slate-500 leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
