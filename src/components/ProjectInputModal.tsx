import React, { useState, useEffect } from 'react';
import { 
  X, 
  Github, 
  UploadCloud, 
  FileCode, 
  FolderArchive, 
  AlertCircle, 
  Loader2
} from 'lucide-react';
import { ProjectData, ProjectFile } from '../types';
import { parseGitHubUrl, fetchGitHubRepo } from '../utils/github';
import { parseZipFile } from '../utils/zipParser';

interface ProjectInputModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProject: (project: ProjectData) => void;
  initialMode?: 'github' | 'zip' | 'paste';
}

export const ProjectInputModal: React.FC<ProjectInputModalProps> = ({
  isOpen,
  onClose,
  onSelectProject,
  initialMode = 'github',
}) => {
  const [activeMode, setActiveMode] = useState<'github' | 'zip' | 'paste'>(initialMode);
  
  useEffect(() => {
    if (isOpen && initialMode) {
      setActiveMode(initialMode);
    }
  }, [isOpen, initialMode]);
  
  // GitHub state
  const [githubUrl, setGithubUrl] = useState('');
  const [githubLoading, setGithubLoading] = useState(false);
  const [githubError, setGithubError] = useState('');

  // ZIP state
  const [zipLoading, setZipLoading] = useState(false);
  const [zipError, setZipError] = useState('');

  // Paste state
  const [pastedName, setPastedName] = useState('Pasted Snippet');
  const [pastedFileName, setPastedFileName] = useState('main.js');
  const [pastedContent, setPastedContent] = useState('');

  if (!isOpen) return null;

  const handleGitHubSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setGithubError('');

    const parsed = parseGitHubUrl(githubUrl);
    if (!parsed) {
      setGithubError('Please enter a valid GitHub URL (e.g., https://github.com/owner/repo or owner/repo)');
      return;
    }

    setGithubLoading(true);
    try {
      const { info, files } = await fetchGitHubRepo(parsed.owner, parsed.repo);
      if (!files || files.length === 0) {
        throw new Error('No readable code files found in this repository branch.');
      }

      const newProject: ProjectData = {
        id: `gh-${parsed.owner}-${parsed.repo}`,
        name: `${parsed.owner}/${parsed.repo}`,
        description: info.description || `GitHub Repository ${parsed.owner}/${parsed.repo} (${info.stars} stars)`,
        files,
      };

      onSelectProject(newProject);
      onClose();
    } catch (err: any) {
      setGithubError(err.message || 'Failed to fetch GitHub repository. Check repository visibility or repository name.');
    } finally {
      setGithubLoading(false);
    }
  };

  const handleZipUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setZipError('');
    setZipLoading(true);

    try {
      const { projectName, files } = await parseZipFile(file);
      if (files.length === 0) {
        throw new Error('No valid source code files found in the uploaded ZIP.');
      }

      const newProject: ProjectData = {
        id: `zip-${Date.now()}`,
        name: projectName,
        description: `Uploaded project archive (${files.length} files extracted)`,
        files,
      };

      onSelectProject(newProject);
      onClose();
    } catch (err: any) {
      setZipError(err.message || 'Failed to process ZIP file');
    } finally {
      setZipLoading(false);
    }
  };

  const handlePasteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pastedContent.trim()) return;

    const files: ProjectFile[] = [
      {
        path: pastedFileName || 'index.js',
        name: pastedFileName || 'index.js',
        content: pastedContent,
        size: pastedContent.length,
      },
    ];

    const newProject: ProjectData = {
      id: `paste-${Date.now()}`,
      name: pastedName || 'Pasted Code',
      description: 'Single-file code snippet for AI analysis',
      files,
    };

    onSelectProject(newProject);
    onClose();
  };

  const tabs = [
    { id: 'github' as const, label: 'GitHub Repository', icon: Github },
    { id: 'zip' as const, label: 'Upload ZIP', icon: FolderArchive },
    { id: 'paste' as const, label: 'Paste Code', icon: FileCode },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-start sm:items-center bg-white">
          <div>
            <h2 className="text-base font-bold text-slate-900">Analyze Your Codebase</h2>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
              Connect a GitHub repository, upload your project as a ZIP file, or paste code to get an AI-powered understanding of your codebase.
            </p>
          </div>
          <button
            onClick={onClose}
            id="close-project-modal-btn"
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition shrink-0 ml-3"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Buttons - Evenly Spaced & Balanced */}
        <div className="border-b border-slate-100 bg-slate-50 px-6 pt-2">
          <div className="grid grid-cols-3 gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeMode === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-mode-${tab.id}`}
                  onClick={() => setActiveMode(tab.id)}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-bold rounded-t-xl transition border-b-2 ${
                    isActive
                      ? 'bg-white text-indigo-700 border-indigo-600 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100/70 border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {/* Mode 1: GitHub */}
          {activeMode === 'github' && (
            <form onSubmit={handleGitHubSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  GitHub Repository URL or &quot;owner/repo&quot;
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Github className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      id="github-repo-input"
                      placeholder="e.g. https://github.com/facebook/react or expressjs/express"
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white"
                    />
                  </div>
                  <button
                    type="submit"
                    id="submit-github-btn"
                    disabled={githubLoading || !githubUrl.trim()}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs shrink-0"
                  >
                    {githubLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4" />}
                    <span>Fetch & Analyze</span>
                  </button>
                </div>
              </div>

              {githubError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{githubError}</span>
                </div>
              )}

              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 space-y-1.5">
                <span className="font-bold text-slate-800 block">Repository Import Highlights:</span>
                <ul className="list-disc list-inside space-y-1 text-slate-600 text-[11px]">
                  <li>Fetches public repositories directly via the GitHub REST API without requiring personal access tokens.</li>
                  <li>Intelligently indexes core manifests, controllers, schemas, and architecture files.</li>
                </ul>
              </div>
            </form>
          )}

          {/* Mode 2: ZIP */}
          {activeMode === 'zip' && (
            <div className="space-y-4">
              <div className="border-2 border-dashed border-slate-300 hover:border-indigo-400 rounded-2xl p-8 text-center bg-slate-50 hover:bg-indigo-50/30 transition cursor-pointer relative">
                <input
                  type="file"
                  id="zip-file-upload-input"
                  accept=".zip"
                  onChange={handleZipUpload}
                  disabled={zipLoading}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <div className="flex flex-col items-center space-y-2 pointer-events-none">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-100 flex items-center justify-center text-indigo-600">
                    {zipLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <FolderArchive className="w-6 h-6" />}
                  </div>
                  <span className="text-sm font-bold text-slate-900">
                    {zipLoading ? 'Extracting & Scanning Archive Files...' : 'Drop ZIP archive here or click to browse'}
                  </span>
                  <span className="text-xs text-slate-500">
                    Extracts project source tree directly in the browser (.js, .ts, .py, .java, .go, .rs, .json, etc.)
                  </span>
                </div>
              </div>

              {zipError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{zipError}</span>
                </div>
              )}
            </div>
          )}

          {/* Mode 3: Paste Code */}
          {activeMode === 'paste' && (
            <form onSubmit={handlePasteSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Snippet / Project Name</label>
                  <input
                    type="text"
                    id="paste-project-name"
                    value={pastedName}
                    onChange={(e) => setPastedName(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">File Name</label>
                  <input
                    type="text"
                    id="paste-file-name"
                    value={pastedFileName}
                    onChange={(e) => setPastedFileName(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">Source Code</label>
                <textarea
                  rows={8}
                  id="paste-source-code"
                  placeholder="// Paste your code or architecture file here..."
                  value={pastedContent}
                  onChange={(e) => setPastedContent(e.target.value)}
                  className="w-full p-3 text-xs font-mono bg-slate-900 text-slate-100 border border-slate-800 rounded-xl focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                id="submit-pasted-code-btn"
                disabled={!pastedContent.trim()}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition shadow-xs"
              >
                Analyze Pasted Code
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
