/**
 * FileManager Module
 * Handles creation and management of claude.md, Output.md, and patterns.md.
 */
import * as vscode from 'vscode';
export declare class FileManager {
    private workspaceRoot;
    private outputChannel;
    constructor(workspaceRoot: string, outputChannel: vscode.OutputChannel);
    /**
     * Get the configured output folder path.
     */
    get outputFolder(): string;
    /**
     * Get the configured feedback folder path.
     */
    get feedbackFolder(): string;
    /**
     * Full path to claude.md in the workspace root.
     */
    get claudeMdPath(): string;
    /**
     * Full path to Output.md.
     */
    get outputMdPath(): string;
    /**
     * Full path to patterns.md.
     */
    get patternsMdPath(): string;
    /**
     * Check if claude.md exists, generate if not, prompt user for confirmation.
     */
    ensureClaudeMd(): Promise<boolean>;
    /**
     * Ensure the Output directory and Output.md exist.
     */
    ensureOutputDir(): Promise<void>;
    /**
     * Ensure the ai-feedback directory and patterns.md exist.
     */
    ensurePatternsDir(): Promise<void>;
    /**
     * Read a file from disk and return its content as a string.
     */
    readFile(filePath: string): Promise<string>;
    /**
     * Write content to a file, creating parent directories if necessary.
     */
    writeFile(filePath: string, content: string): Promise<void>;
    /**
     * Append content to a file (efficient append-only write).
     */
    appendToFile(filePath: string, content: string): Promise<void>;
    /**
     * Initialize all governance files.
     */
    initializeAll(): Promise<void>;
}
//# sourceMappingURL=fileManager.d.ts.map