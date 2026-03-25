/**
 * InteractionLogger Module
 * Captures and logs AI interactions to Output/Output.md.
 */
import * as vscode from 'vscode';
import { FileManager } from './fileManager';
export interface InteractionEntry {
    timestamp: string;
    prompt: string;
    response: string;
    filesChanged: string[];
}
export declare class InteractionLogger {
    private fileManager;
    private outputChannel;
    private interactionCount;
    private recentChangedFiles;
    private fileWatcher;
    private onInteractionCallbacks;
    constructor(fileManager: FileManager, outputChannel: vscode.OutputChannel);
    /**
     * Get the total number of interactions logged this session.
     */
    get totalInteractions(): number;
    /**
     * Register a callback for when an interaction is logged.
     */
    onInteraction(callback: (entry: InteractionEntry) => void): void;
    /**
     * Start monitoring file changes to track impacted files.
     */
    startMonitoring(): void;
    /**
     * Stop monitoring file changes.
     */
    stopMonitoring(): void;
    /**
     * Log an AI interaction to Output.md.
     */
    logInteraction(prompt: string, response: string, filesChanged?: string[]): Promise<void>;
    /**
     * Log a captured interaction from document changes.
     */
    logCapturedInteraction(document: vscode.TextDocument, changes: readonly vscode.TextDocumentContentChangeEvent[]): Promise<void>;
    /**
     * Format an interaction entry as markdown.
     */
    private formatEntry;
    /**
     * Get a summary of interactions for pattern analysis.
     */
    getRecentInteractions(count?: number): Promise<InteractionEntry[]>;
    /**
     * Parse Output.md back into structured entries.
     */
    private parseOutputMd;
    /**
     * Dispose resources.
     */
    dispose(): void;
}
//# sourceMappingURL=interactionLogger.d.ts.map