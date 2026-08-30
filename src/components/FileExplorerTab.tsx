import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Folder, 
  FolderOpen, 
  FileCode, 
  Search, 
  Sparkles, 
  Copy, 
  Check, 
  ChevronRight, 
  ChevronDown, 
  FileText,
  Boxes,
  Cpu,
  Layers,
  ArrowRightLeft,
  ShieldAlert,
  Loader2,
  RefreshCw,
  ChevronsDown,
  ChevronsUp
} from 'lucide-react';
import { ExplanationLevel, FileExplanation, FileTreeNode, ProjectData, ProjectFile } from '../types';
import { buildFileTree, formatFileSize } from '../utils/fileTree';

interface FileExplorerTabProps {
  project: ProjectData;
  explanationLevel: ExplanationLevel;
  setExplanationLevel: (lvl: ExplanationLevel) => void;
  selectedFilePath?: string;
  onSelectFile?: (filePath: string) => void;
}

export const FileExplorerTab: React.FC<FileExplorerTabProps> = ({
  project,
  explanationLevel,
  setExplanationLevel,
  selectedFilePath,
  onSelectFile,
}) => {
  const [activeFilePath, setActiveFilePath] = useState<string>(
    selectedFilePath || project.files[0]?.path || ''
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);
  const [explaining, setExplaining] = useState(false);
  const [currentExplanation, setCurrentExplanation] = useState<FileExplanation | null>(null);

  // In-memory cache for explanations across files and levels to ensure instant switching on large repos
  const explanationCache = useRef<Record<string, FileExplanation>>({});

  // Build tree
  const tree = useMemo(() => buildFileTree(project.files), [project.files]);

  // Initialize expanded folders
  useEffect(() => {
    const defaultExpanded: Record<string, boolean> = {};
    const expandTopLevel = (nodes: FileTreeNode[], depth: number) => {
      for (const node of nodes) {
        if (node.type === 'directory') {
          // Auto-expand top 2 levels by default for large projects
          if (depth <= 2) {
            defaultExpanded[node.path] = true;
          }
          if (node.children) expandTopLevel(node.children, depth + 1);
        }
      }
    };
    expandTopLevel(tree, 0);
    setExpandedFolders(defaultExpanded);
  }, [project.id, tree]);

  // Update active file if selected from outside
  useEffect(() => {
    if (selectedFilePath && selectedFilePath !== activeFilePath) {
      setActiveFilePath(selectedFilePath);
      // Auto expand parent directory of selected file
      const parts = selectedFilePath.split('/');
      if (parts.length > 1) {
        let current = '';
        const newExpanded: Record<string, boolean> = {};
        for (let i = 0; i < parts.length - 1; i++) {
          current = current ? `${current}/${parts[i]}` : parts[i];
          newExpanded[current] = true;
        }
        setExpandedFolders((prev) => ({ ...prev, ...newExpanded }));
      }
    }
  }, [selectedFilePath]);

  const activeFile = project.files.find((f) => f.path === activeFilePath) || project.files[0];

  // Request or compute AI file explanation with caching
  useEffect(() => {
    if (!activeFile) return;

    const cacheKey = `${project.id}_${activeFile.path}_${explanationLevel}`;
    if (explanationCache.current[cacheKey]) {
      setCurrentExplanation(explanationCache.current[cacheKey]);
      setExplaining(false);
      return;
    }

    let isMounted = true;
    setExplaining(true);

    const fetchExplanation = async () => {
      try {
        const res = await fetch('/api/explain-file', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            file: activeFile,
            allFiles: project.files,
            level: explanationLevel,
            projectContext: project.description,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          explanationCache.current[cacheKey] = data;
          if (isMounted) setCurrentExplanation(data);
        }
      } catch (err) {
        console.error('File explanation error:', err);
      } finally {
        if (isMounted) setExplaining(false);
      }
    };

    fetchExplanation();

    return () => {
      isMounted = false;
    };
  }, [activeFile?.path, explanationLevel, project.id]);

  const toggleFolder = (folderPath: string) => {
    setExpandedFolders((prev) => ({
      ...prev,
      [folderPath]: !prev[folderPath],
    }));
  };

  const expandAllFolders = () => {
    const allExpanded: Record<string, boolean> = {};
    const recurse = (nodes: FileTreeNode[]) => {
      for (const node of nodes) {
        if (node.type === 'directory') {
          allExpanded[node.path] = true;
          if (node.children) recurse(node.children);
        }
      }
    };
    recurse(tree);
    setExpandedFolders(allExpanded);
  };

  const collapseAllFolders = () => {
    setExpandedFolders({});
  };

  const handleCopyCode = () => {
    if (!activeFile) return;
    navigator.clipboard.writeText(activeFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSelect = (path: string) => {
    setActiveFilePath(path);
    onSelectFile?.(path);
  };

  // Render tree node recursive component
  const renderTreeNode = (node: FileTreeNode, depth = 0) => {
    if (searchQuery.trim()) {
      const matches = node.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        node.path.toLowerCase().includes(searchQuery.toLowerCase());
      if (!matches && node.type === 'file') return null;
    }

    if (node.type === 'directory') {
      const isExpanded = expandedFolders[node.path] ?? false;
      return (
        <div key={node.path} className="select-none">
          <div
            onClick={() => toggleFolder(node.path)}
            style={{ paddingLeft: `${depth * 12 + 8}px` }}
            className="flex items-center gap-1.5 py-1.5 px-2 hover:bg-slate-100 rounded-lg cursor-pointer text-xs font-semibold text-slate-700 transition"
          >
            {isExpanded ? (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            )}
            {isExpanded ? (
              <FolderOpen className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
            ) : (
              <Folder className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
            )}
            <span className="truncate">{node.name}</span>
          </div>
          {isExpanded && node.children && (
            <div>{node.children.map((child) => renderTreeNode(child, depth + 1))}</div>
          )}
        </div>
      );
    }

    const isSelected = activeFilePath === node.path;
    return (
      <div
        key={node.path}
        onClick={() => handleSelect(node.path)}
        style={{ paddingLeft: `${depth * 12 + 18}px` }}
        className={`flex items-center justify-between py-1.5 px-2 rounded-lg cursor-pointer text-xs transition select-none ${
          isSelected
            ? 'bg-indigo-50 text-indigo-700 font-bold border border-indigo-200 shadow-2xs'
            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
        }`}
      >
        <div className="flex items-center gap-2 truncate">
          <FileCode className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-indigo-600' : 'text-slate-400'}`} />
          <span className="truncate">{node.name}</span>
        </div>
        {node.size && (
          <span className="text-[10px] text-slate-400 font-mono pl-1 shrink-0">
            {formatFileSize(node.size)}
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-7xl mx-auto pb-12 animate-in fade-in duration-300">
      {/* Sidebar: File Tree (3 cols) */}
      <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col h-[700px] overflow-hidden">
        {/* Search & Header */}
        <div className="p-3.5 border-b border-slate-100 space-y-2.5 bg-slate-50/50">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Project Files
            </span>
            <div className="flex items-center gap-1">
              <span className="text-[10px] font-mono bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-bold border border-indigo-100">
                {project.files.length} files
              </span>
            </div>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search in files..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {/* Expand / Collapse Controls */}
          <div className="flex items-center justify-between text-[11px] pt-1 text-slate-500">
            <span>Directory Tree</span>
            <div className="flex items-center gap-2">
              <button
                onClick={expandAllFolders}
                className="hover:text-indigo-600 flex items-center gap-0.5 text-[10px] font-semibold transition"
                title="Expand all folders"
              >
                <ChevronsDown className="w-3 h-3" /> Expand
              </button>
              <span className="text-slate-300">|</span>
              <button
                onClick={collapseAllFolders}
                className="hover:text-indigo-600 flex items-center gap-0.5 text-[10px] font-semibold transition"
                title="Collapse all folders"
              >
                <ChevronsUp className="w-3 h-3" /> Collapse
              </button>
            </div>
          </div>
        </div>

        {/* Tree Content */}
        <div className="flex-1 p-2 overflow-y-auto space-y-0.5">
          {tree.map((node) => renderTreeNode(node, 0))}
        </div>
      </div>

      {/* Center: Code Viewer (5 cols) */}
      <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col h-[700px] overflow-hidden">
        {/* File Header Bar */}
        <div className="p-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2 truncate">
            <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
            <span className="text-xs font-bold font-mono text-slate-900 truncate">
              {activeFile?.path || 'No file selected'}
            </span>
            {activeFile && (
              <span className="text-[10px] font-mono text-slate-400 bg-white border border-slate-200 px-1.5 py-0.5 rounded shrink-0">
                {formatFileSize(activeFile.size || activeFile.content.length)}
              </span>
            )}
          </div>

          <button
            onClick={handleCopyCode}
            className="flex items-center gap-1 text-[11px] font-semibold bg-white hover:bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md border border-slate-200 transition shadow-2xs shrink-0"
            title="Copy file contents"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-500" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        {/* Code Content Area with Line Numbers */}
        <div className="flex-1 bg-slate-900 text-slate-100 overflow-auto font-mono text-xs p-4 leading-relaxed select-text">
          {activeFile ? (
            <pre className="overflow-x-auto text-[12px]">
              <code>
                {activeFile.content.split('\n').map((line, idx) => (
                  <div key={idx} className="table-row">
                    <span className="table-cell pr-4 text-slate-500 select-none text-right w-8 text-[11px]">
                      {idx + 1}
                    </span>
                    <span className="table-cell text-slate-200 whitespace-pre">{line || ' '}</span>
                  </div>
                ))}
              </code>
            </pre>
          ) : (
            <div className="flex items-center justify-center h-full text-slate-500">
              Select a file from the explorer to preview
            </div>
          )}
        </div>
      </div>

      {/* Right: AI File Explanation Engine (4 cols) */}
      <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col h-[700px] overflow-hidden">
        {/* AI Header & Level Selector */}
        <div className="p-3.5 border-b border-slate-100 flex flex-col gap-2 bg-gradient-to-r from-indigo-50/60 to-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                AI File Insight
              </h3>
            </div>
            {explaining && (
              <span className="flex items-center gap-1 text-[11px] text-indigo-600 font-semibold">
                <Loader2 className="w-3 h-3 animate-spin" /> Analyzing...
              </span>
            )}
          </div>

          {/* Level Switcher */}
          <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
            {(['beginner', 'developer', 'technical'] as ExplanationLevel[]).map((lvl) => (
              <button
                key={lvl}
                onClick={() => setExplanationLevel(lvl)}
                className={`flex-1 py-1 text-[11px] font-bold rounded capitalize transition ${
                  explanationLevel === lvl
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        {/* Explanation Body */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 text-xs">
          {explaining && !currentExplanation ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-3 text-slate-500">
              <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
              <p className="text-xs">Formulating {explanationLevel} breakdown with Gemini AI...</p>
            </div>
          ) : currentExplanation ? (
            <>
              {/* Purpose */}
              <div className="space-y-1">
                <span className="font-bold text-slate-500 uppercase text-[10px] tracking-wider block">
                  Why This File Exists
                </span>
                <p className="text-slate-800 leading-relaxed font-normal bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                  {currentExplanation.purpose}
                </p>
              </div>

              {/* Application Role */}
              <div className="space-y-1">
                <span className="font-bold text-slate-500 uppercase text-[10px] tracking-wider block">
                  Role in Application Workflow
                </span>
                <p className="text-slate-700 leading-relaxed bg-indigo-50/50 p-2.5 rounded-xl border border-indigo-100 text-[11px]">
                  {currentExplanation.applicationRole}
                </p>
              </div>

              {/* Key Functions / Exports */}
              {currentExplanation.importantFunctions && currentExplanation.importantFunctions.length > 0 && (
                <div className="space-y-1.5">
                  <span className="font-bold text-slate-500 uppercase text-[10px] tracking-wider block">
                    Important Functions & Handlers
                  </span>
                  <div className="space-y-1.5">
                    {currentExplanation.importantFunctions.map((fn, idx) => (
                      <div key={idx} className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                        <div className="font-mono font-bold text-indigo-700 text-[11px]">
                          {fn.name}
                        </div>
                        <p className="text-slate-600 text-[11px] leading-normal">{fn.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Internal Step-by-Step Logic */}
              {currentExplanation.internalLogic && currentExplanation.internalLogic.length > 0 && (
                <div className="space-y-1.5">
                  <span className="font-bold text-slate-500 uppercase text-[10px] tracking-wider block">
                    Execution & Data Flow
                  </span>
                  <div className="space-y-1 bg-slate-50 p-2.5 rounded-xl border border-slate-200/80">
                    {currentExplanation.internalLogic.map((step, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-slate-700 text-[11px]">
                        <span className="w-4 h-4 rounded-full bg-indigo-100 text-indigo-700 text-[10px] flex items-center justify-center shrink-0 font-bold mt-0.5">
                          {idx + 1}
                        </span>
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Security & Performance Considerations */}
              {currentExplanation.securityOrPerfNotes && (
                <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200 space-y-1">
                  <span className="font-bold text-amber-900 uppercase text-[10px] tracking-wider block flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-700" /> Security & Performance Notes
                  </span>
                  <p className="text-amber-800 text-[11px] leading-relaxed">
                    {currentExplanation.securityOrPerfNotes}
                  </p>
                </div>
              )}
            </>
          ) : (
            <div className="text-center text-slate-400 py-12">
              No explanation available for this file.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
