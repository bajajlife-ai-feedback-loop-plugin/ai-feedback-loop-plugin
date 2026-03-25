/**
 * PromptInterceptor Module
 * Augments AI prompts with claude.md governance instructions.
 * Provides a toggleable status bar indicator.
 */
import * as vscode from 'vscode';
import { FileManager } from './fileManager';
export declare class PromptInterceptor {
    private fileManager;
    private outputChannel;
    private statusBarItem;
    private isEnabled;
    private clipboardWatcher;
    private lastClipboardContent;
    constructor(fileManager: FileManager, outputChannel: vscode.OutputChannel);
    /**
     * Toggle the interceptor ON/OFF.
     */
    toggle(): void;
    /**
     * Get the current enabled state.
     */
    get enabled(): boolean;
    /**
     * Augment a prompt with claude.md governance instruction.
     */
    augmentPrompt(prompt: string): Promise<string>;
    /**
     * Get the governance instruction text.
     */
    private getGovernanceInstruction;
    /**
     * Extract key sections from claude.md for prompt injection (keeps it concise).
     */
    private extractKeySections;
    /**
     * Start monitoring clipboard for prompt interception.
     * This is a lightweight polling mechanism.
     */
    startClipboardMonitoring(): void;
    /**
     * Stop clipboard monitoring.
     */
    stopClipboardMonitoring(): void;
    /**
     * Heuristic check if text looks like an AI prompt.
     */
    private looksLikePrompt;
    /**
     * Update the status bar item appearance.
     */
    private updateStatusBar;
    /**
     * Dispose resources.
     */
    dispose(): void;
}
//# sourceMappingURL=promptInterceptor.d.ts.map