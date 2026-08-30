import { ProjectFile } from '../types';
import { getLanguageFromFilename } from './fileTree';

export interface GitHubRepoInfo {
  owner: string;
  repo: string;
  defaultBranch: string;
  description: string;
  stars: number;
  forks: number;
  language: string;
}

export function parseGitHubUrl(url: string): { owner: string; repo: string } | null {
  const cleanUrl = url.trim();
  const match = cleanUrl.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/([a-zA-Z0-9_.-]+)\/([a-zA-Z0-9_.-]+)/i);
  if (match) {
    return {
      owner: match[1],
      repo: match[2].replace(/\.git$/i, ''),
    };
  }

  // Also support owner/repo format
  const shortMatch = cleanUrl.match(/^([a-zA-Z0-9_.-]+)\/([a-zA-Z0-9_.-]+)$/);
  if (shortMatch) {
    return {
      owner: shortMatch[1],
      repo: shortMatch[2],
    };
  }

  return null;
}

export async function fetchGitHubRepo(owner: string, repo: string): Promise<{ info: GitHubRepoInfo; files: ProjectFile[] }> {
  // Call server proxy to bypass browser CORS or use token if available
  const response = await fetch(`/api/github/repo?owner=${encodeURIComponent(owner)}&repo=${encodeURIComponent(repo)}`);
  
  if (!response.ok) {
    const err = await response.json().catch(() => ({ message: 'Failed to fetch repository' }));
    throw new Error(err.message || `GitHub error (${response.status})`);
  }

  const data = await response.json();
  return data;
}
