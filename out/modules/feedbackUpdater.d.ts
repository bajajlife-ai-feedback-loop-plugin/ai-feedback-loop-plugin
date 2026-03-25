/**
 * FeedbackUpdater Module
 * Safely syncs learned patterns and preferences from patterns.md into claude.md.
 * Maintains version history and deduplicates entries.
 */
import * as vscode from 'vscode';
import { FileManager } from './fileManager';
import { PatternEngine } from './patternEngine';
export declare class FeedbackUpdater {
    private fileManager;
    private patternEngine;
    private outputChannel;
    private syncCount;
    constructor(fileManager: FileManager, patternEngine: PatternEngine, outputChannel: vscode.OutputChannel);
    /**
     * Sync high-confidence patterns and all preferences into claude.md.
     */
    syncPatternsToClaudeMd(): Promise<void>;
    /**
     * Check if sync should be triggered based on interaction count.
     */
    shouldSync(interactionCount: number): boolean;
}
//# sourceMappingURL=feedbackUpdater.d.ts.map