import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { EmptyState } from './components/EmptyState';
import { OverviewTab } from './components/OverviewTab';
import { FileExplorerTab } from './components/FileExplorerTab';
import { ArchitectureTab } from './components/ArchitectureTab';
import { DependencyTab } from './components/DependencyTab';
import { ReadmeTab } from './components/ReadmeTab';
import { InterviewTab } from './components/InterviewTab';
import { ChatTab } from './components/ChatTab';
import { ProjectInputModal } from './components/ProjectInputModal';
import { SecurityAuditModal } from './components/SecurityAuditModal';
import { ExplanationLevel, ProjectAnalysis, ProjectData } from './types';
import { Loader2 } from 'lucide-react';

export default function App() {
  const [currentProject, setCurrentProject] = useState<ProjectData | null>(null);
  const [analysis, setAnalysis] = useState<ProjectAnalysis | null>(null);
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [explanationLevel, setExplanationLevel] = useState<ExplanationLevel>('developer');
  const [selectedFileForViewer, setSelectedFileForViewer] = useState<string>('');
  
  // Modals
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [modalInitialMode, setModalInitialMode] = useState<'github' | 'zip' | 'paste'>('github');
  const [isSecurityModalOpen, setIsSecurityModalOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Trigger project analysis whenever current project changes
  useEffect(() => {
    if (!currentProject || !currentProject.files || currentProject.files.length === 0) {
      setAnalysis(null);
      setIsAnalyzing(false);
      return;
    }

    let isMounted = true;
    setIsAnalyzing(true);
    setAnalysis(null);

    const runAnalysis = async () => {
      try {
        const res = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: currentProject.name,
            files: currentProject.files,
            description: currentProject.description,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          if (isMounted) {
            setAnalysis(data);
          }
        }
      } catch (err) {
        console.error('Project analysis error:', err);
      } finally {
        if (isMounted) setIsAnalyzing(false);
      }
    };

    runAnalysis();

    return () => {
      isMounted = false;
    };
  }, [currentProject?.id]);

  const handleNavigateToFile = (filePath: string) => {
    setSelectedFileForViewer(filePath);
    setActiveTab('files');
  };

  const handleSelectNewProject = (newProject: ProjectData) => {
    setCurrentProject(newProject);
    setSelectedFileForViewer(newProject.files[0]?.path || '');
    setActiveTab('overview');
  };

  const handleOpenModalWithMode = (mode: 'github' | 'zip' | 'paste') => {
    setModalInitialMode(mode);
    setIsProjectModalOpen(true);
  };

  const hasProject = Boolean(currentProject && currentProject.files && currentProject.files.length > 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Top Header */}
      <Header
        currentProject={currentProject}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        explanationLevel={explanationLevel}
        setExplanationLevel={setExplanationLevel}
        onOpenProjectModal={() => handleOpenModalWithMode('github')}
        onOpenSecurityModal={() => setIsSecurityModalOpen(true)}
        isAnalyzing={isAnalyzing}
      />

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-6 md:p-8">
        {!hasProject ? (
          <EmptyState onSelectOption={handleOpenModalWithMode} />
        ) : isAnalyzing && !analysis ? (
          <div className="min-h-[500px] flex flex-col items-center justify-center text-center space-y-4 max-w-md mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 shadow-xs">
              <Loader2 className="w-7 h-7 animate-spin" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Scanning & Analyzing Codebase</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Scanning project tree, detecting technologies, mapping architecture layers, and formulating minimum 15 interview questions with Gemini AI...
              </p>
            </div>
          </div>
        ) : analysis && currentProject ? (
          <>
            {activeTab === 'overview' && (
              <OverviewTab
                project={currentProject}
                analysis={analysis}
                onNavigateToFile={handleNavigateToFile}
                onExploreArchitecture={() => setActiveTab('architecture')}
              />
            )}

            {activeTab === 'files' && (
              <FileExplorerTab
                project={currentProject}
                explanationLevel={explanationLevel}
                setExplanationLevel={setExplanationLevel}
                selectedFilePath={selectedFileForViewer}
                onSelectFile={setSelectedFileForViewer}
              />
            )}

            {activeTab === 'architecture' && (
              <ArchitectureTab
                project={currentProject}
                architecture={analysis.architecture}
                onNavigateToFile={handleNavigateToFile}
              />
            )}

            {activeTab === 'dependencies' && (
              <DependencyTab
                project={currentProject}
                onNavigateToFile={handleNavigateToFile}
              />
            )}

            {activeTab === 'readme' && (
              <ReadmeTab
                project={currentProject}
                analysis={analysis}
              />
            )}

            {activeTab === 'interview' && (
              <InterviewTab
                project={currentProject}
                analysis={analysis}
                onNavigateToFile={handleNavigateToFile}
              />
            )}

            {activeTab === 'chat' && (
              <ChatTab
                project={currentProject}
                analysis={analysis}
                onNavigateToFile={handleNavigateToFile}
              />
            )}
          </>
        ) : null}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-4 px-6 bg-white text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-indigo-600 flex items-center justify-center text-white text-[10px] font-bold">
            CB
          </div>
          <span className="font-bold text-slate-800">CodeBodha</span>
          <span>— Understand any project deeply before writing code.</span>
        </div>
        <div className="flex items-center gap-4 text-[11px] text-slate-400">
          <span>Active project: <strong className="text-slate-700">{currentProject?.name || 'No Codebase Loaded'}</strong></span>
          <span>•</span>
          <span>{currentProject?.files?.length || 0} indexed files</span>
        </div>
      </footer>

      {/* Modals */}
      <ProjectInputModal
        isOpen={isProjectModalOpen}
        initialMode={modalInitialMode}
        onClose={() => setIsProjectModalOpen(false)}
        onSelectProject={handleSelectNewProject}
      />

      {analysis && currentProject && (
        <SecurityAuditModal
          isOpen={isSecurityModalOpen}
          onClose={() => setIsSecurityModalOpen(false)}
          analysis={analysis}
          project={currentProject}
          onNavigateToFile={handleNavigateToFile}
        />
      )}
    </div>
  );
}
