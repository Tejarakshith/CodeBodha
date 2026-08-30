import React, { useState } from 'react';
import { 
  BookOpen, 
  Cpu, 
  Users, 
  Workflow, 
  Layers, 
  CheckCircle2, 
  Sparkles, 
  Shield, 
  ArrowRight, 
  Gauge
} from 'lucide-react';
import { ProjectAnalysis, ProjectData } from '../types';

interface OverviewTabProps {
  project: ProjectData;
  analysis: ProjectAnalysis;
  onNavigateToFile?: (filePath: string) => void;
  onExploreArchitecture?: () => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  project,
  analysis,
  onNavigateToFile,
  onExploreArchitecture,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = ['all', ...Array.from(new Set(analysis.techStack.map((t) => t.category)))];

  const filteredStack = selectedCategory === 'all'
    ? analysis.techStack
    : analysis.techStack.filter((t) => t.category === selectedCategory);

  const getComplexityColor = (level: string) => {
    switch (level?.toLowerCase()) {
      case 'low': return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      case 'moderate': return 'text-amber-800 bg-amber-50 border-amber-200';
      case 'high': return 'text-orange-800 bg-orange-50 border-orange-200';
      case 'enterprise': return 'text-rose-800 bg-rose-50 border-rose-200';
      default: return 'text-indigo-700 bg-indigo-50 border-indigo-200';
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-in fade-in duration-300">
      {/* Hero Project Summary Card */}
      <div className="bg-gradient-to-br from-indigo-50/90 via-white to-sky-50/70 p-6 md:p-8 rounded-2xl border border-indigo-100 shadow-xs relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
          <BookOpen className="w-56 h-56 text-indigo-700" />
        </div>

        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-100/70 border border-indigo-200 text-indigo-800 text-xs font-bold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> Project Overview & Architecture
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-2">
            {analysis.name}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 font-normal leading-relaxed mb-4">
            {analysis.summary}
          </p>

          <div className="p-3.5 bg-white border border-indigo-100 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-2xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-indigo-900 uppercase tracking-wider text-[10px]">Core Philosophy:</span>
              <span className="text-slate-700 italic">"Understand any project deeply before writing your first line of code."</span>
            </div>
            {onExploreArchitecture && (
              <button
                onClick={onExploreArchitecture}
                className="shrink-0 flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-bold transition"
              >
                View Architecture <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Grid Section: Core Functionality + Project Complexity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Core Functionality (2 cols) */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
              <Cpu className="w-4 h-4" />
            </div>
            <h2 className="text-base font-bold text-slate-900">Core Functionality & Capabilities</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {analysis.coreFunctionality.map((func, i) => (
              <div
                key={i}
                className="p-3 bg-slate-50/80 rounded-xl border border-slate-100 flex items-start gap-2.5"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span className="text-xs text-slate-700 leading-normal font-medium">{func}</span>
              </div>
            ))}
          </div>

          {/* Target Users */}
          <div className="pt-3 border-t border-slate-100">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">
              Target Users & Audience
            </span>
            <div className="flex flex-wrap gap-2">
              {analysis.targetUsers.map((user, i) => (
                <span
                  key={i}
                  className="px-3 py-1 bg-slate-100 text-slate-700 text-xs rounded-lg border border-slate-200 font-medium flex items-center gap-1.5"
                >
                  <Users className="w-3.5 h-3.5 text-slate-500" /> {user}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Project Complexity Card (1 col) */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600">
                  <Gauge className="w-4 h-4" />
                </div>
                <h2 className="text-base font-bold text-slate-900">Complexity Meter</h2>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${getComplexityColor(
                  analysis.complexity.level
                )}`}
              >
                {analysis.complexity.level} Level
              </span>
            </div>

            {/* Score Bar */}
            <div className="mt-4">
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-500 font-medium">Architectural Score</span>
                <span className="font-mono font-bold text-slate-900">{analysis.complexity.score} / 100</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 via-amber-500 to-indigo-600 transition-all duration-500 rounded-full"
                  style={{ width: `${Math.min(100, Math.max(10, analysis.complexity.score))}%` }}
                />
              </div>
            </div>

            {/* Breakdown List */}
            <div className="mt-4 space-y-2 text-xs">
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Architectural Layers</span>
                <span className="text-slate-800 font-medium">{analysis.complexity.breakdown.architecturalLayers}</span>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">State Strategy</span>
                <span className="text-slate-800 font-medium">{analysis.complexity.breakdown.stateComplexity}</span>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Security Model</span>
                <span className="text-slate-800 font-medium">{analysis.complexity.breakdown.securityComplexity}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Technology Stack Detection */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                <Layers className="w-4 h-4" />
              </div>
              <h2 className="text-base font-bold text-slate-900">Technology Stack Detection</h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Automatically identified frameworks, runtimes, database drivers, and tooling.
            </p>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg capitalize transition ${
                  selectedCategory === cat
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Tech Stack Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider bg-slate-50">
                <th className="py-2.5 px-4 rounded-l-lg">Category</th>
                <th className="py-2.5 px-4">Technology</th>
                <th className="py-2.5 px-4">Purpose & Responsibility</th>
                <th className="py-2.5 px-4 rounded-r-lg">Files Referenced</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredStack.map((tech, idx) => (
                <tr key={idx} className="hover:bg-slate-50/70 transition">
                  <td className="py-3 px-4 font-semibold text-indigo-700 whitespace-nowrap">
                    <span className="px-2 py-0.5 bg-indigo-50 border border-indigo-200 rounded text-[11px] font-bold">
                      {tech.category}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
                    {tech.name}
                    {tech.version && (
                      <span className="ml-1.5 text-[10px] text-slate-500 font-mono">v{tech.version}</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-slate-700 font-normal">
                    {tech.purpose}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex flex-wrap gap-1">
                      {tech.filesReferenced && tech.filesReferenced.length > 0 ? (
                        tech.filesReferenced.map((f, fi) => (
                          <button
                            key={fi}
                            onClick={() => onNavigateToFile?.(f)}
                            className="font-mono text-[11px] bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 px-2 py-0.5 rounded border border-slate-200 transition font-medium"
                          >
                            {f}
                          </button>
                        ))
                      ) : (
                        <span className="text-slate-400 text-[11px]">Config / Manifest</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Important Workflows Section */}
      {analysis.importantWorkflows && analysis.importantWorkflows.length > 0 && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
              <Workflow className="w-4 h-4" />
            </div>
            <h2 className="text-base font-bold text-slate-900">Important End-to-End Workflows</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {analysis.importantWorkflows.map((wf, idx) => (
              <div key={idx} className="p-4 bg-slate-50/80 rounded-xl border border-slate-200 space-y-2.5">
                <div className="font-bold text-sm text-indigo-900 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 text-xs flex items-center justify-center font-mono font-bold">
                    {idx + 1}
                  </span>
                  {wf.name}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed font-normal">{wf.description}</p>
                <div className="space-y-1.5 pt-2 border-t border-slate-200/60">
                  {wf.steps.map((step, si) => (
                    <div key={si} className="flex items-center gap-2 text-xs text-slate-700">
                      <ArrowRight className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <span className="font-medium">{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
