import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Copy, 
  Check, 
  Download, 
  Sparkles, 
  RefreshCw, 
  Eye, 
  Code,
  Loader2
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { ProjectAnalysis, ProjectData } from '../types';

interface ReadmeTabProps {
  project: ProjectData;
  analysis: ProjectAnalysis;
}

export const ReadmeTab: React.FC<ReadmeTabProps> = ({ project, analysis }) => {
  const [readmeContent, setReadmeContent] = useState<string>(
    analysis.generatedReadme || ''
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [viewMode, setViewMode] = useState<'preview' | 'raw'>('preview');
  const [copied, setCopied] = useState(false);

  // Generate initial README if not present
  useEffect(() => {
    if (!readmeContent) {
      handleGenerate();
    }
  }, [project.id]);

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch('/api/generate-readme', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: project.name,
          analysis,
          files: project.files,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setReadmeContent(data.readme);
      }
    } catch (err) {
      console.error('Error generating README:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(readmeContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([readmeContent], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'README.md';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-white rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
              <FileText className="w-4 h-4" />
            </div>
            <h2 className="text-base font-bold text-slate-900">Automated README.md Documentation Generator</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Auto-synthesizes installation steps, technology tables, system architecture, and folder trees.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Preview / Raw Toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setViewMode('preview')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                viewMode === 'preview'
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              Markdown Preview
            </button>
            <button
              onClick={() => setViewMode('raw')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                viewMode === 'raw'
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Code className="w-3.5 h-3.5" />
              Raw Markdown
            </button>
          </div>

          {/* Regenerate */}
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition border border-slate-200 disabled:opacity-50"
          >
            {isGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
            <span>Regenerate</span>
          </button>

          {/* Copy Button */}
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-800 rounded-xl text-xs font-bold transition border border-slate-200 shadow-2xs"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          {/* Download Button */}
          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download .md</span>
          </button>
        </div>
      </div>

      {/* Main README Container */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 md:p-8 min-h-[600px] overflow-hidden">
        {isGenerating ? (
          <div className="min-h-[400px] flex flex-col items-center justify-center text-center space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
            <p className="text-sm font-semibold text-slate-700">Synthesizing comprehensive repository README...</p>
            <p className="text-xs text-slate-400 max-w-sm">
              Generating badges, installation guides, architecture summary, and environment variables.
            </p>
          </div>
        ) : viewMode === 'preview' ? (
          <div className="markdown-body max-w-4xl mx-auto">
            <ReactMarkdown>{readmeContent}</ReactMarkdown>
          </div>
        ) : (
          <div className="bg-slate-900 rounded-xl p-4 border border-slate-800">
            <textarea
              readOnly
              value={readmeContent}
              className="w-full h-[600px] bg-transparent text-slate-100 font-mono text-xs focus:outline-none resize-none"
            />
          </div>
        )}
      </div>
    </div>
  );
};
