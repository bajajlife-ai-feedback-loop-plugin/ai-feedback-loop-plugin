/**
 * Git Helper Utility
 * Provides git integration for diff-based pattern extraction.
 */

import * as vscode from 'vscode';
import { exec } from 'child_process';
import * as path from 'path';

export interface DiffEntry {
  file: string;
  additions: string[];
  deletions: string[];
}

/**
 * Check if the workspace root is a git repository.
 */
export async function isGitRepo(workspaceRoot: string): Promise<boolean> {
  return new Promise((resolve) => {
    exec('git rev-parse --is-inside-work-tree', { cwd: workspaceRoot }, (error) => {
      resolve(!error);
    });
  });
}

/**
 * Get recent git diffs (staged + unstaged).
 */
export async function getRecentDiffs(workspaceRoot: string): Promise<DiffEntry[]> {
  const isRepo = await isGitRepo(workspaceRoot);
  if (!isRepo) {
    return [];
  }

  try {
    const diffOutput = await execAsync('git diff HEAD~1 --unified=0 --no-color', workspaceRoot);
    return parseDiff(diffOutput);
  } catch {
    try {
      const diffOutput = await execAsync('git diff --unified=0 --no-color', workspaceRoot);
      return parseDiff(diffOutput);
    } catch {
      return [];
    }
  }
}

/**
 * Get the diff for a specific file.
 */
export async function getFileDiff(workspaceRoot: string, filePath: string): Promise<DiffEntry | null> {
  const isRepo = await isGitRepo(workspaceRoot);
  if (!isRepo) {
    return null;
  }

  try {
    const relativePath = path.relative(workspaceRoot, filePath);
    const diffOutput = await execAsync(
      `git diff --unified=0 --no-color -- "${relativePath}"`,
      workspaceRoot
    );
    const entries = parseDiff(diffOutput);
    return entries.length > 0 ? entries[0] : null;
  } catch {
    return null;
  }
}

/**
 * Get list of recently changed files.
 */
export async function getChangedFiles(workspaceRoot: string): Promise<string[]> {
  const isRepo = await isGitRepo(workspaceRoot);
  if (!isRepo) {
    return [];
  }

  try {
    const output = await execAsync('git diff --name-only', workspaceRoot);
    return output
      .split('\n')
      .map((f) => f.trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

/**
 * Parse unified diff output into structured entries.
 */
function parseDiff(diffOutput: string): DiffEntry[] {
  const entries: DiffEntry[] = [];
  const fileChunks = diffOutput.split(/^diff --git /m).filter(Boolean);

  for (const chunk of fileChunks) {
    const fileMatch = chunk.match(/a\/(.+?)\s+b\/(.+)/);
    if (!fileMatch) {continue;}

    const file = fileMatch[2];
    const additions: string[] = [];
    const deletions: string[] = [];

    const lines = chunk.split('\n');
    for (const line of lines) {
      if (line.startsWith('+') && !line.startsWith('+++')) {
        additions.push(line.substring(1));
      } else if (line.startsWith('-') && !line.startsWith('---')) {
        deletions.push(line.substring(1));
      }
    }

    entries.push({ file, additions, deletions });
  }

  return entries;
}

function execAsync(command: string, cwd: string): Promise<string> {
  return new Promise((resolve, reject) => {
    exec(command, { cwd, maxBuffer: 1024 * 1024 * 10 }, (error, stdout) => {
      if (error) {
        reject(error);
      } else {
        resolve(stdout);
      }
    });
  });
}
