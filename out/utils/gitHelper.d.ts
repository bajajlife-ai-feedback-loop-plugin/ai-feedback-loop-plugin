/**
 * Git Helper Utility
 * Provides git integration for diff-based pattern extraction.
 */
export interface DiffEntry {
    file: string;
    additions: string[];
    deletions: string[];
}
/**
 * Check if the workspace root is a git repository.
 */
export declare function isGitRepo(workspaceRoot: string): Promise<boolean>;
/**
 * Get recent git diffs (staged + unstaged).
 */
export declare function getRecentDiffs(workspaceRoot: string): Promise<DiffEntry[]>;
/**
 * Get the diff for a specific file.
 */
export declare function getFileDiff(workspaceRoot: string, filePath: string): Promise<DiffEntry | null>;
/**
 * Get list of recently changed files.
 */
export declare function getChangedFiles(workspaceRoot: string): Promise<string[]>;
//# sourceMappingURL=gitHelper.d.ts.map