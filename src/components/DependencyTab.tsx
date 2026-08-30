import React, { useState } from 'react';
import { 
  GitFork, 
  Search, 
  FileCode, 
  ArrowRight, 
  Database, 
  ShieldCheck, 
  Boxes, 
  Sparkles,
  Layers
} from 'lucide-react';
import { ProjectData } from '../types';

interface DependencyTabProps {
  project: ProjectData;
  onNavigateToFile?: (filePath: string) => void;
}

export const DependencyTab: React.FC<DependencyTabProps> = ({
  project,
  onNavigateToFile,
}) => {
  const [selectedFile, setSelectedFile] = useState<string>(
    project.files[0]?.path || ''
  );
  const [filterQuery, setFilterQuery] = useState('');

  // Extract simple dependency relationships from file imports / requires
  const dependencyMap = React.useMemo(() => {
    const map: Record<string, { imports: string[]; importedBy: string[] }> = {};

    project.files.forEach((f) => {
      map[f.path] = { imports: [], importedBy: [] };
    });

    project.files.forEach((f) => {
      const lines = f.content.split('\n');
      lines.forEach((line) => {
        const importMatch = line.match(/(?:import.*?from\s+['"]([^'"]+)['"]|require\(['"]([^'"]+)['"]\))/);
        if (importMatch) {
          const rawTarget = importMatch[1] || importMatch[2];
          const matched = project.files.find(
            (other) =>
              other.path.includes(rawTarget.replace(/^\.\//, '').replace(/^\.\.\//, '')) ||
              other.name.replace(/\.[^/.]+$/, '') === rawTarget.split('/').pop()
          );

          if (matched && matched.path !== f.path) {
            if (!map[f.path].imports.includes(matched.path)) {
              map[f.path].imports.push(matched.path);
            }
            if (!map[matched.path]?.importedBy.includes(f.path)) {
              map[matched.path]?.importedBy.push(f.path);
            }
          }
        }
      });
    });

    return map;
  }, [project.files]);

  const activeRelations = dependencyMap[selectedFile] || { imports: [], importedBy: [] };

  // Heuristic discovery helpers
  const databaseConnectedFiles = project.files.filter(
    (f) =>
      f.path.includes('model') ||
      f.path.includes('db') ||
      f.content.includes('mongoose') ||
      f.content.includes('supabase') ||
      f.content.includes('sqlalchemy') ||
      f.content.includes('prisma')
  );

  const authProtectedFiles = project.files.filter(
    (f) =>
      f.path.includes('auth') ||
      f.content.includes('protect') ||
      f.content.includes('jwt') ||
      f.content.includes('bcrypt')
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
            <GitFork className="w-4 h-4" />
          </div>
          <h2 className="text-base font-bold text-slate-900">Dependency & Relationship Explorer</h2>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Explore how modules connect, what depends on each service, and which files communicate with database stores.
        </p>
      </div>

      {/* Quick Discovery Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Card 1: Database Modules */}
        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
            <div className="w-6 h-6 rounded-md bg-emerald-50 flex items-center justify-center text-emerald-600">
              <Database className="w-3.5 h-3.5" />
            </div>
            <span>Database Connected Modules</span>
          </div>
          <p className="text-[11px] text-slate-600">
            {databaseConnectedFiles.length} files manage schemas, ORM queries, and persistent storage.
          </p>
          <div className="flex flex-wrap gap-1 pt-1">
            {databaseConnectedFiles.map((f) => (
              <button
                key={f.path}
                onClick={() => {
                  setSelectedFile(f.path);
                  onNavigateToFile?.(f.path);
                }}
                className="text-[10px] font-mono bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 px-2 py-0.5 rounded border border-slate-200 transition truncate max-w-full font-medium"
              >
                {f.name}
              </button>
            ))}
          </div>
        </div>

        {/* Card 2: Auth & Security Guards */}
        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-800">
            <div className="w-6 h-6 rounded-md bg-indigo-50 flex items-center justify-center text-indigo-600">
              <ShieldCheck className="w-3.5 h-3.5" />
            </div>
            <span>Authentication Guards</span>
          </div>
          <p className="text-[11px] text-slate-600">
            {authProtectedFiles.length} files verify JWT tokens, manage password hashing, and check roles.
          </p>
          <div className="flex flex-wrap gap-1 pt-1">
            {authProtectedFiles.map((f) => (
              <button
                key={f.path}
                onClick={() => {
                  setSelectedFile(f.path);
                  onNavigateToFile?.(f.path);
                }}
                className="text-[10px] font-mono bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 px-2 py-0.5 rounded border border-slate-200 transition truncate max-w-full font-medium"
              >
                {f.name}
              </button>
            ))}
          </div>
        </div>

        {/* Card 3: Total Files */}
        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs space-y-2 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
            <div className="w-6 h-6 rounded-md bg-slate-100 flex items-center justify-center text-slate-600">
              <Boxes className="w-3.5 h-3.5" />
            </div>
            <span>Total Module Count</span>
          </div>
          <p className="text-[11px] text-slate-600">
            {project.files.length} source code files and configurations indexed in memory.
          </p>
          <div className="text-xs font-bold text-slate-900 pt-1">
            Selected: <span className="font-mono text-indigo-700">{selectedFile || 'None'}</span>
          </div>
        </div>
      </div>

      {/* Main Relationship Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* File Selector List (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3 h-[600px] flex flex-col">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search module..."
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white"
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-1 pr-1">
            {project.files
              .filter((f) => !filterQuery || f.path.toLowerCase().includes(filterQuery.toLowerCase()))
              .map((file) => {
                const isSelected = selectedFile === file.path;
                const stats = dependencyMap[file.path] || { imports: [], importedBy: [] };

                return (
                  <div
                    key={file.path}
                    onClick={() => setSelectedFile(file.path)}
                    className={`p-2.5 rounded-xl border cursor-pointer transition text-xs flex items-center justify-between ${
                      isSelected
                        ? 'bg-indigo-50 border-indigo-400 font-bold text-indigo-900 shadow-2xs'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <FileCode className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-indigo-600' : 'text-slate-400'}`} />
                      <span className="truncate font-mono text-[11px]">{file.name}</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-500 shrink-0">
                      <span title="Imports count">↓{stats.imports.length}</span>
                      <span title="Imported by count">↑{stats.importedBy.length}</span>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Selected File Dependency Details (8 cols) */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                Selected Module
              </span>
              <h3 className="text-base font-bold font-mono text-slate-900">{selectedFile}</h3>
            </div>

            <button
              onClick={() => onNavigateToFile?.(selectedFile)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold transition border border-indigo-200"
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>Open in Code Viewer</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Outgoing Imports */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-900 pb-1 border-b border-slate-100">
                <span>Outgoing Dependencies (Imports)</span>
                <span className="font-mono text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full text-[10px]">
                  {activeRelations.imports.length}
                </span>
              </div>

              {activeRelations.imports.length > 0 ? (
                <div className="space-y-2">
                  {activeRelations.imports.map((imp) => (
                    <div
                      key={imp}
                      onClick={() => setSelectedFile(imp)}
                      className="p-3 bg-slate-50 hover:bg-indigo-50/50 rounded-xl border border-slate-200 hover:border-indigo-200 cursor-pointer transition text-xs flex items-center justify-between"
                    >
                      <div className="font-mono text-slate-800 text-[11px] truncate">{imp}</div>
                      <ArrowRight className="w-3.5 h-3.5 text-indigo-600 shrink-0 ml-2" />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic py-4">No internal project files imported directly.</p>
              )}
            </div>

            {/* Inbound Dependents */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-900 pb-1 border-b border-slate-100">
                <span>Inbound Consumers (Imported By)</span>
                <span className="font-mono text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full text-[10px]">
                  {activeRelations.importedBy.length}
                </span>
              </div>

              {activeRelations.importedBy.length > 0 ? (
                <div className="space-y-2">
                  {activeRelations.importedBy.map((impBy) => (
                    <div
                      key={impBy}
                      onClick={() => setSelectedFile(impBy)}
                      className="p-3 bg-slate-50 hover:bg-indigo-50/50 rounded-xl border border-slate-200 hover:border-indigo-200 cursor-pointer transition text-xs flex items-center justify-between"
                    >
                      <div className="font-mono text-slate-800 text-[11px] truncate">{impBy}</div>
                      <ArrowRight className="w-3.5 h-3.5 text-indigo-600 shrink-0 ml-2" />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic py-4">Top-level entry point or not referenced by other modules.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
