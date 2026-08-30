import React, { useState } from 'react';
import { 
  Layers, 
  ArrowRight, 
  Workflow, 
  Cpu, 
  Database, 
  ShieldCheck, 
  Globe, 
  FileCode, 
  Info, 
  Play, 
  RotateCcw,
  CheckCircle,
  Network
} from 'lucide-react';
import { ArchitectureNode, ProjectArchitecture, ProjectData } from '../types';

interface ArchitectureTabProps {
  project: ProjectData;
  architecture: ProjectArchitecture;
  onNavigateToFile?: (filePath: string) => void;
}

export const ArchitectureTab: React.FC<ArchitectureTabProps> = ({
  project,
  architecture,
  onNavigateToFile,
}) => {
  const [selectedNode, setSelectedNode] = useState<ArchitectureNode | null>(
    architecture.nodes[0] || null
  );
  const [viewMode, setViewMode] = useState<'diagram' | 'flow'>('diagram');
  const [activeFlowStep, setActiveFlowStep] = useState<number>(1);

  // Layer grouping for clean architectural diagram
  const layers = [
    { id: 1, title: 'Layer 1: Client & Presentation Tier', icon: Globe, color: 'border-blue-200 bg-blue-50/50 text-blue-900' },
    { id: 2, title: 'Layer 2: API Gateway, Routing & Auth', icon: ShieldCheck, color: 'border-indigo-200 bg-indigo-50/50 text-indigo-900' },
    { id: 3, title: 'Layer 3: Core Business Logic & Services', icon: Cpu, color: 'border-purple-200 bg-purple-50/50 text-purple-900' },
    { id: 4, title: 'Layer 4: Data Persistence & Storage', icon: Database, color: 'border-emerald-200 bg-emerald-50/50 text-emerald-900' },
  ];

  const getNodeIcon = (category: string) => {
    switch (category) {
      case 'frontend': return Globe;
      case 'auth': return ShieldCheck;
      case 'database': return Database;
      case 'service': return Cpu;
      default: return Layers;
    }
  };

  const nextStep = () => {
    if (activeFlowStep < architecture.flowSteps.length) {
      setActiveFlowStep((prev) => prev + 1);
    } else {
      setActiveFlowStep(1);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-in fade-in duration-300">
      {/* Top Banner with Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-white rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
              <Network className="w-4 h-4" />
            </div>
            <h2 className="text-base font-bold text-slate-900">Project Architecture & Communication Flow</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {architecture.summary || 'Visual breakdown of client, API services, middleware, and data persistence.'}
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 self-start sm:self-auto">
          <button
            onClick={() => setViewMode('diagram')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition ${
              viewMode === 'diagram'
                ? 'bg-indigo-600 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            System Architecture
          </button>
          <button
            onClick={() => setViewMode('flow')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition ${
              viewMode === 'flow'
                ? 'bg-indigo-600 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Workflow className="w-3.5 h-3.5" />
            Request Flow Simulator
          </button>
        </div>
      </div>

      {/* Main Diagram or Flow View */}
      {viewMode === 'diagram' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Visual Architecture Canvas (8 cols) */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
            <div className="flex items-center justify-between text-xs text-slate-500 pb-2 border-b border-slate-100">
              <span className="font-bold uppercase tracking-wider text-[11px]">
                Interactive Component Nodes (Click to Inspect)
              </span>
              <span className="font-medium">{architecture.nodes.length} Components Identified</span>
            </div>

            {/* Architecture Layers */}
            <div className="space-y-4">
              {layers.map((layer) => {
                const LayerIcon = layer.icon;
                const layerNodes = architecture.nodes.filter(
                  (n) => n.layer === layer.id || (layer.id === 3 && (n.layer === 0 || !n.layer))
                );

                if (layerNodes.length === 0) return null;

                return (
                  <div key={layer.id} className={`p-4 rounded-xl border ${layer.color} transition-all`}>
                    <div className="flex items-center gap-2 mb-3 text-xs font-bold text-slate-800">
                      <LayerIcon className="w-4 h-4 text-indigo-600" />
                      <span>{layer.title}</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {layerNodes.map((node) => {
                        const Icon = getNodeIcon(node.category);
                        const isSelected = selectedNode?.id === node.id;
                        return (
                          <div
                            key={node.id}
                            onClick={() => setSelectedNode(node)}
                            className={`p-3.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                              isSelected
                                ? 'bg-indigo-50 border-indigo-400 shadow-xs ring-2 ring-indigo-200'
                                : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-2xs'
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between mb-1.5">
                                <div className="flex items-center gap-2">
                                  <div className="w-6 h-6 rounded-md bg-indigo-50 flex items-center justify-center">
                                    <Icon className="w-3.5 h-3.5 text-indigo-600" />
                                  </div>
                                  <span className="font-bold text-xs text-slate-900">{node.label}</span>
                                </div>
                                <span className="text-[10px] uppercase font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                                  {node.category}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                                {node.description}
                              </p>
                            </div>

                            {node.filePath && (
                              <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] font-mono text-slate-500">
                                <span className="truncate max-w-[180px]">{node.filePath}</span>
                                <span className="text-indigo-600 font-bold text-[11px]">Inspect →</span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Node Inspector Panel (4 cols) */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4 sticky top-24">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <Info className="w-4 h-4 text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-900">Component Details</h3>
            </div>

            {selectedNode ? (
              <div className="space-y-4 text-xs">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                    Component Name
                  </span>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">{selectedNode.label}</div>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                    Architectural Role
                  </span>
                  <p className="text-slate-700 mt-1 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200">
                    {selectedNode.description}
                  </p>
                </div>

                {selectedNode.filePath && (
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                      Source Implementation File
                    </span>
                    <button
                      onClick={() => onNavigateToFile?.(selectedNode.filePath!)}
                      className="w-full flex items-center justify-between p-2.5 bg-indigo-50/70 hover:bg-indigo-100 border border-indigo-200 rounded-xl transition text-left"
                    >
                      <div className="flex items-center gap-2 truncate font-mono text-indigo-900">
                        <FileCode className="w-4 h-4 text-indigo-600 shrink-0" />
                        <span className="truncate font-semibold">{selectedNode.filePath}</span>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-indigo-600 shrink-0 ml-2" />
                    </button>
                  </div>
                )}

                {selectedNode.connections && selectedNode.connections.length > 0 && (
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                      Direct Communication Links
                    </span>
                    <div className="space-y-1.5">
                      {selectedNode.connections.map((targetId) => {
                        const target = architecture.nodes.find((n) => n.id === targetId);
                        return (
                          <div
                            key={targetId}
                            onClick={() => target && setSelectedNode(target)}
                            className="p-2 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 flex items-center justify-between cursor-pointer transition"
                          >
                            <span className="text-slate-800 font-medium">{target?.label || targetId}</span>
                            <span className="text-[10px] text-slate-500 uppercase">{target?.category}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center text-slate-400 py-12">
                Click any component in the diagram to inspect its responsibilities.
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Step-by-Step Flow Simulator View */
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Live End-to-End Request Life Cycle
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Simulate how HTTP requests, payloads, authentication validation, and queries traverse the stack.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveFlowStep(1)}
                className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                title="Reset to Step 1"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={nextStep}
                className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-xs"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Advance Step ({activeFlowStep}/{architecture.flowSteps.length})</span>
              </button>
            </div>
          </div>

          {/* Stepper Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {architecture.flowSteps.map((step) => {
              const isCurrent = step.stepNumber === activeFlowStep;
              const isPast = step.stepNumber < activeFlowStep;

              return (
                <div
                  key={step.stepNumber}
                  onClick={() => setActiveFlowStep(step.stepNumber)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                    isCurrent
                      ? 'bg-indigo-50 border-indigo-400 ring-2 ring-indigo-200 shadow-xs'
                      : isPast
                      ? 'bg-slate-50 border-slate-200 opacity-80'
                      : 'bg-white border-slate-200 opacity-50'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold font-mono ${
                          isCurrent
                            ? 'bg-indigo-600 text-white'
                            : isPast
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {isPast ? <CheckCircle className="w-3.5 h-3.5" /> : step.stepNumber}
                      </span>
                      <span className="text-[10px] uppercase font-bold text-slate-500">
                        {step.from} → {step.to}
                      </span>
                    </div>

                    <p className="text-xs text-slate-800 font-semibold leading-normal">
                      {step.action}
                    </p>
                  </div>

                  {step.payload && (
                    <div className="mt-3 pt-2 border-t border-slate-200/80 font-mono text-[10px] text-slate-600 truncate">
                      Payload: {step.payload}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
