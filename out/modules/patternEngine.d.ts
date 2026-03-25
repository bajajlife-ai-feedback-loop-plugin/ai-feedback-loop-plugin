/**
 * PatternEngine Module
 * Extracts patterns and preferences from AI interactions, code, and diffs.
 * Includes confidence scoring and git-based diff analysis.
 */
import * as vscode from 'vscode';
import { FileManager } from './fileManager';
import { InteractionEntry } from './interactionLogger';
export interface Pattern {
    category: 'architecture' | 'structure' | 'naming' | 'error-handling' | 'general';
    description: string;
    confidence: 'low' | 'medium' | 'high';
    occurrences: number;
    firstSeen: string;
    lastSeen: string;
}
export interface Preference {
    description: string;
    frequency: number;
    lastSeen: string;
}
export declare class PatternEngine {
    private fileManager;
    private outputChannel;
    private workspaceRoot;
    private patternsMap;
    private preferencesMap;
    constructor(workspaceRoot: string, fileManager: FileManager, outputChannel: vscode.OutputChannel);
    /**
     * Analyze an AI interaction and extract patterns.
     */
    analyzeInteraction(entry: InteractionEntry): Promise<void>;
    /**
     * Extract coding patterns from code content.
     */
    private extractCodePatterns;
    /**
     * Extract patterns from git diffs.
     */
    private extractDiffPatterns;
    /**
     * Extract preferences from user prompts and interaction patterns.
     */
    private extractPreferences;
    /**
     * Add or update a pattern in the tracking map.
     */
    private addPattern;
    /**
     * Add or update a preference.
     */
    private addPreference;
    /**
     * Update patterns.md with current patterns and preferences.
     */
    updatePatternsFile(): Promise<void>;
    /**
     * Get all high-confidence patterns for feedback into claude.md.
     */
    getHighConfidencePatterns(): Pattern[];
    /**
     * Get all tracked preferences.
     */
    getAllPreferences(): Preference[];
    /**
     * Load existing patterns from patterns.md on startup.
     */
    loadExistingPatterns(): Promise<void>;
}
//# sourceMappingURL=patternEngine.d.ts.map