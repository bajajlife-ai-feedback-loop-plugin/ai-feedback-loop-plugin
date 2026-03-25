/**
 * RepoAnalyzer Module
 * Scans the workspace to detect languages, frameworks, architecture patterns,
 * and enriches claude.md with project context.
 */
import * as vscode from 'vscode';
import { FileManager } from './fileManager';
export interface ScanResult {
    languages: Map<string, number>;
    frameworks: string[];
    architecturePatterns: string[];
    folderStructure: string[];
    codingPatterns: string[];
}
export declare class RepoAnalyzer {
    private fileManager;
    private outputChannel;
    private workspaceRoot;
    constructor(workspaceRoot: string, fileManager: FileManager, outputChannel: vscode.OutputChannel);
    /**
     * Perform a full project scan.
     */
    scanProject(): Promise<ScanResult>;
    /**
     * Enrich claude.md with scan results (idempotent).
     */
    enrichClaudeMd(scanResult: ScanResult): Promise<void>;
    /**
     * Detect frameworks by checking dependency files.
     */
    private detectFrameworks;
    /**
     * Detect architecture patterns from directory structure.
     */
    private detectArchitecture;
    /**
     * Get top-level folder structure.
     */
    private detectFolderStructure;
    /**
     * Detect coding patterns from sampled files.
     */
    private detectCodingPatterns;
}
//# sourceMappingURL=repoAnalyzer.d.ts.map