import React, { useState } from 'react';
import { 
  Sparkles, 
  ChevronDown, 
  ChevronUp, 
  CheckCircle2, 
  Circle, 
  ArrowRight, 
  Award, 
  BrainCircuit,
  FileCode,
  Search,
  Check,
  ListFilter,
  BarChart3
} from 'lucide-react';
import { InterviewQuestion, ProjectAnalysis, ProjectData } from '../types';

interface InterviewTabProps {
  project: ProjectData;
  analysis: ProjectAnalysis;
  onNavigateToFile?: (filePath: string) => void;
}

export const InterviewTab: React.FC<InterviewTabProps> = ({
  project,
  analysis,
  onNavigateToFile,
}) => {
  const [questions, setQuestions] = useState<InterviewQuestion[]>(
    analysis.interviewQuestions || []
  );
  const [expandedId, setExpandedId] = useState<string | null>(
    questions[0]?.id || null
  );
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = ['all', ...Array.from(new Set(questions.map((q) => q.category)))];
  const difficulties = ['all', 'Junior', 'Mid-Level', 'Senior', 'Lead'];

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const togglePracticed = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, userPracticed: !q.userPracticed } : q))
    );
  };

  const expandAll = () => {
    if (expandedId === 'ALL') {
      setExpandedId(null);
    } else {
      setExpandedId('ALL');
    }
  };

  const filteredQuestions = questions.filter((q) => {
    const matchDiff = selectedDifficulty === 'all' || q.difficulty === selectedDifficulty;
    const matchCat = selectedCategory === 'all' || q.category === selectedCategory;
    const matchSearch = !searchQuery.trim() || 
      q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.suggestedAnswer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (q.keyTalkingPoints && q.keyTalkingPoints.some(p => p.toLowerCase().includes(searchQuery.toLowerCase())));
    return matchDiff && matchCat && matchSearch;
  });

  const masteredCount = questions.filter((q) => q.userPracticed).length;
  const progressPercent = questions.length > 0 ? Math.round((masteredCount / questions.length) * 100) : 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-in fade-in duration-300">
      {/* Top Banner & Progress Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Banner (2 cols) */}
        <div className="lg:col-span-2 p-6 bg-gradient-to-br from-indigo-50/80 via-white to-sky-50/60 rounded-2xl border border-indigo-100 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-700">
                <BrainCircuit className="w-5 h-5" />
              </div>
              <h2 className="text-base font-bold text-slate-900">Codebase-Specific Technical Interview Generator</h2>
            </div>
            <span className="text-xs font-bold font-mono px-2.5 py-1 bg-indigo-600 text-white rounded-full shadow-2xs">
              {questions.length} Questions Formulated
            </span>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Prepare to ace technical rounds for this repository. Questions scale dynamically with codebase complexity (minimum 15 questions), covering architectural trade-offs, security, query optimization, and real-world failure modes.
          </p>

          <div className="flex flex-wrap gap-2 pt-1 text-xs">
            <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 font-semibold">
              Architecture & System Design
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 font-semibold">
              Security & Auth Guarding
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
              Scale, Concurrency & Caching
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
              Reliability & Edge Cases
            </span>
          </div>
        </div>

        {/* Practice Progress (1 col) */}
        <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-500" /> Interview Readiness
              </span>
              <span className="text-xs font-bold font-mono text-indigo-600">{progressPercent}%</span>
            </div>
            <div className="mt-3">
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-300 rounded-full"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
            <p className="text-[11px] text-slate-500 mt-2 font-medium">
              {masteredCount} of {questions.length} questions practiced and mastered.
            </p>
          </div>

          <div className="text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-100 mt-3 flex items-center justify-between">
            <span>Click any question to view model answers and talking points.</span>
            <button
              onClick={expandAll}
              className="text-indigo-600 hover:text-indigo-800 font-semibold underline text-[11px] ml-2 shrink-0"
            >
              {expandedId === 'ALL' ? 'Collapse All' : 'Expand All'}
            </button>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
        {/* Search Bar */}
        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search interview topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white"
          />
        </div>

        {/* Category & Difficulty Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Category Dropdown/Pills */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-500 font-semibold">Category:</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-xs text-slate-800 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500 font-medium"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'all' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>

          {/* Difficulty Selector */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-500 font-semibold">Difficulty:</span>
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-xs text-slate-800 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500 font-medium"
            >
              {difficulties.map((diff) => (
                <option key={diff} value={diff}>
                  {diff === 'all' ? 'All Difficulties' : diff}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Questions Count Indicator */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-1">
        <span>Showing <strong className="text-slate-800 font-mono">{filteredQuestions.length}</strong> of <strong className="text-slate-800 font-mono">{questions.length}</strong> questions</span>
        <span>Requirement: Minimum 15 questions generated per project</span>
      </div>

      {/* Questions Accordion List */}
      <div className="space-y-3.5">
        {filteredQuestions.map((q, idx) => {
          const isExpanded = expandedId === 'ALL' || expandedId === q.id;
          return (
            <div
              key={q.id}
              className={`rounded-2xl border transition-all overflow-hidden bg-white ${
                isExpanded
                  ? 'border-indigo-400 shadow-md ring-2 ring-indigo-50'
                  : 'border-slate-200 hover:border-slate-300 shadow-2xs'
              }`}
            >
              {/* Question Header */}
              <div
                onClick={() => toggleExpand(q.id)}
                className="p-5 flex items-start justify-between gap-4 cursor-pointer select-none"
              >
                <div className="flex items-start gap-3.5">
                  <button
                    onClick={(e) => togglePracticed(q.id, e)}
                    className="mt-0.5 text-slate-400 hover:text-indigo-600 transition shrink-0"
                    title={q.userPracticed ? 'Mark as unpracticed' : 'Mark as mastered'}
                  >
                    {q.userPracticed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-300 hover:text-slate-400" />
                    )}
                  </button>

                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
                        Q{idx + 1}
                      </span>
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                        {q.category}
                      </span>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md ${
                          q.difficulty === 'Lead'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : q.difficulty === 'Senior'
                            ? 'bg-purple-50 text-purple-700 border border-purple-200'
                            : q.difficulty === 'Mid-Level'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        {q.difficulty}
                      </span>
                      {q.userPracticed && (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded flex items-center gap-1">
                          <Check className="w-3 h-3" /> Mastered
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                      {q.question}
                    </h3>
                  </div>
                </div>

                <div className="shrink-0 text-slate-400 mt-1">
                  {isExpanded ? <ChevronUp className="w-5 h-5 text-indigo-600" /> : <ChevronDown className="w-5 h-5" />}
                </div>
              </div>

              {/* Expandable Model Answer & Talking Points */}
              {isExpanded && (
                <div className="px-5 pb-6 pt-2 border-t border-slate-100 space-y-4 bg-slate-50/40">
                  {/* Suggested Answer */}
                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-indigo-900 uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> Comprehensive Model Answer
                    </span>
                    <div className="p-4 bg-white rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-700 leading-relaxed font-normal shadow-2xs">
                      {q.suggestedAnswer}
                    </div>
                  </div>

                  {/* Key Talking Points */}
                  {q.keyTalkingPoints && q.keyTalkingPoints.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                        Key Talking Points to Emphasize
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.keyTalkingPoints.map((point, pi) => (
                          <div
                            key={pi}
                            className="p-2.5 bg-white rounded-lg border border-slate-200 text-xs text-slate-700 flex items-start gap-2 shadow-2xs"
                          >
                            <ArrowRight className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                            <span className="font-medium">{point}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Relevant Files in Codebase */}
                  {q.relevantFiles && q.relevantFiles.length > 0 && (
                    <div className="space-y-1.5 pt-2 border-t border-slate-200">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                        Direct File References in Codebase
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {q.relevantFiles.map((file, fi) => (
                          <button
                            key={fi}
                            onClick={() => onNavigateToFile?.(file)}
                            className="font-mono text-xs bg-white hover:bg-indigo-50 text-indigo-700 hover:text-indigo-900 px-2.5 py-1 rounded-lg border border-slate-200 hover:border-indigo-200 transition flex items-center gap-1.5 shadow-2xs font-medium"
                          >
                            <FileCode className="w-3.5 h-3.5 text-indigo-600" />
                            <span>{file}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
