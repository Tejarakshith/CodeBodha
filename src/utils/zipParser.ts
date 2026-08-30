import JSZip from 'jszip';
import { ProjectFile } from '../types';
import { getLanguageFromFilename } from './fileTree';

const IGNORED_PATTERNS = [
  '__MACOSX',
  '.git/',
  '.github/',
  'node_modules/',
  '.next/',
  'dist/',
  'build/',
  'out/',
  'target/',
  'vendor/',
  '.gradle/',
  '.idea/',
  '.vscode/',
  '__pycache__/',
  'venv/',
  '.env.local',
  '.DS_Store',
  'package-lock.json',
  'yarn.lock',
  'pnpm-lock.yaml',
  'Cargo.lock',
  'poetry.lock',
  'coverage/',
  '.turbo/',
  '.cache/',
  '.pytest_cache/',
  'bin/',
  'obj/',
];

const BINARY_EXTENSIONS = new Set([
  'png', 'jpg', 'jpeg', 'gif', 'svg', 'ico', 'webp', 'avif',
  'woff', 'woff2', 'ttf', 'eot', 'otf',
  'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx',
  'zip', 'tar', 'gz', '7z', 'rar',
  'exe', 'dll', 'so', 'dylib', 'bin', 'class', 'jar',
  'mp3', 'mp4', 'wav', 'ogg', 'mov', 'avi', 'mkv',
  'map', 'min.js', 'min.css', 'bundle.js',
  'db', 'sqlite', 'sqlite3', 'iso'
]);

// Scoring file importance for ranking when ZIP has large number of files
function getFileImportanceScore(path: string): number {
  const lower = path.toLowerCase();
  const name = lower.split('/').pop() || lower;

  // Manifests & configs
  if (['package.json', 'tsconfig.json', 'requirements.txt', 'cargo.toml', 'go.mod', 'pom.xml', 'dockerfile', 'docker-compose.yml'].includes(name)) return 100;
  if (name.startsWith('readme')) return 90;

  // Server & Entry points
  if (['server.ts', 'server.js', 'main.ts', 'main.js', 'main.py', 'app.ts', 'app.js', 'app.py', 'index.ts', 'index.js', 'app.tsx'].includes(name)) return 95;

  // API & Route controllers
  if (lower.includes('/routes/') || lower.includes('/controllers/') || lower.includes('/api/') || lower.includes('/handlers/')) return 85;

  // Models & Schemas
  if (lower.includes('/models/') || lower.includes('/schemas/') || lower.includes('/entities/') || lower.includes('/db/')) return 80;

  // Middleware & Services
  if (lower.includes('/middleware/') || lower.includes('/services/') || lower.includes('/auth/')) return 75;

  // Components & Pages
  if (lower.includes('/components/') || lower.includes('/pages/') || lower.includes('/views/') || lower.includes('/store/')) return 70;

  // Types & Utils
  if (lower.includes('/types') || lower.includes('/utils/') || lower.includes('/lib/') || lower.includes('/hooks/')) return 60;

  return 40;
}

export async function parseZipFile(file: File): Promise<{ projectName: string; files: ProjectFile[] }> {
  const zip = new JSZip();
  const zipContent = await zip.loadAsync(file);
  const candidates: { path: string; name: string; zipEntry: JSZip.JSZipObject; score: number }[] = [];

  // Determine top level folder if all files are inside a single root folder
  let rootDir = '';
  const fileEntries = Object.entries(zipContent.files).filter(([, entry]) => !entry.dir);

  if (fileEntries.length > 0) {
    const firstPath = fileEntries[0][0];
    const slashIdx = firstPath.indexOf('/');
    if (slashIdx !== -1) {
      const candidateRoot = firstPath.substring(0, slashIdx + 1);
      const allShareRoot = fileEntries.every(([p]) => p.startsWith(candidateRoot));
      if (allShareRoot) {
        rootDir = candidateRoot;
      }
    }
  }

  for (const [relativePath, zipEntry] of Object.entries(zipContent.files)) {
    if (zipEntry.dir) continue;

    const cleanPath = rootDir ? relativePath.replace(rootDir, '') : relativePath;

    // Filter ignored directories & lockfiles
    if (IGNORED_PATTERNS.some((pattern) => cleanPath.includes(pattern) || relativePath.startsWith(pattern))) {
      continue;
    }

    const ext = cleanPath.split('.').pop()?.toLowerCase() || '';
    if (BINARY_EXTENSIONS.has(ext)) continue;

    // Filter minified or bundled files
    if (cleanPath.endsWith('.min.js') || cleanPath.endsWith('.min.css') || cleanPath.endsWith('.bundle.js')) continue;

    const name = cleanPath.split('/').pop() || cleanPath;
    candidates.push({
      path: cleanPath,
      name,
      zipEntry,
      score: getFileImportanceScore(cleanPath),
    });
  }

  // Sort by importance score descending, then path length
  candidates.sort((a, b) => b.score - a.score || a.path.localeCompare(b.path));

  // Extract up to 250 files to ensure responsiveness and stability for large projects
  const topCandidates = candidates.slice(0, 250);
  const files: ProjectFile[] = [];

  for (const item of topCandidates) {
    try {
      let content = await item.zipEntry.async('string');
      // Truncate excessively huge single files (> 120KB) to prevent UI lag
      if (content.length > 120000) {
        content = content.slice(0, 120000) + '\n\n// ... [File content truncated for performance: original size ' + content.length + ' chars]';
      }

      files.push({
        path: item.path,
        name: item.name,
        content,
        size: content.length,
        language: getLanguageFromFilename(item.name),
      });
    } catch {
      // Skip unreadable files
    }
  }

  const projectName = file.name.replace(/\.zip$/i, '') || 'Uploaded Project';
  return { projectName, files };
}

