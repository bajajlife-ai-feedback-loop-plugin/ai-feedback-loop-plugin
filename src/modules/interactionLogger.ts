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

export class InteractionLogger {
  private fileManager: FileManager;
  private outputChannel: vscode.OutputChannel;
  private interactionCount: number = 0;
  private recentChangedFiles: Set<string> = new Set();
  private fileWatcher: vscode.FileSystemWatcher | undefined;
  private onInteractionCallbacks: ((entry: InteractionEntry) => void)[] = [];

  constructor(fileManager: FileManager, outputChannel: vscode.OutputChannel) {
    this.fileManager = fileManager;
    this.outputChannel = outputChannel;
  }

  /**
   * Get the total number of interactions logged this session.
   */
  get totalInteractions(): number {
    return this.interactionCount;
  }

  /**
   * Register a callback for when an interaction is logged.
   */
  onInteraction(callback: (entry: InteractionEntry) => void): void {
    this.onInteractionCallbacks.push(callback);
  }

  /**
   * Start monitoring file changes to track impacted files.
   */
  startMonitoring(): void {
    if (this.fileWatcher) {
      return;
    }

    this.fileWatcher = vscode.workspace.createFileSystemWatcher('**/*', false, false, false);

    this.fileWatcher.onDidChange((uri) => {
      this.recentChangedFiles.add(vscode.workspace.asRelativePath(uri));
    });

    this.fileWatcher.onDidCreate((uri) => {
      this.recentChangedFiles.add(vscode.workspace.asRelativePath(uri));
    });

    this.fileWatcher.onDidDelete((uri) => {
      this.recentChangedFiles.add(vscode.workspace.asRelativePath(uri));
    });

    this.outputChannel.appendLine('[InteractionLogger] File monitoring started.');
  }

  /**
   * Stop monitoring file changes.
   */
  stopMonitoring(): void {
    if (this.fileWatcher) {
      this.fileWatcher.dispose();
      this.fileWatcher = undefined;
      this.outputChannel.appendLine('[InteractionLogger] File monitoring stopped.');
    }
  }

  /**
   * Log an AI interaction to Output.md.
   */
  async logInteraction(
    prompt: string,
    response: string,
    filesChanged?: string[]
  ): Promise<void> {
    const config = vscode.workspace.getConfiguration('aiGovernance');
    if (!config.get<boolean>('enableLogging', true)) {
      return;
    }

    const timestamp = new Date().toISOString();
    const changedFiles = filesChanged || Array.from(this.recentChangedFiles);
    this.recentChangedFiles.clear();

    const entry: InteractionEntry = {
      timestamp,
      prompt,
      response,
      filesChanged: changedFiles,
    };

    const formattedEntry = this.formatEntry(entry);

    await this.fileManager.appendToFile(
      this.fileManager.outputMdPath,
      formattedEntry
    );

    this.interactionCount++;
    this.outputChannel.appendLine(
      `[InteractionLogger] Logged interaction #${this.interactionCount} at ${timestamp}`
    );

    // Notify callbacks
    for (const callback of this.onInteractionCallbacks) {
      try {
        callback(entry);
      } catch (err) {
        this.outputChannel.appendLine(`[InteractionLogger] Callback error: ${err}`);
      }
    }
  }

  /**
   * Log a captured interaction from document changes.
   */
  async logCapturedInteraction(
    document: vscode.TextDocument,
    changes: readonly vscode.TextDocumentContentChangeEvent[]
  ): Promise<void> {
    const config = vscode.workspace.getConfiguration('aiGovernance');
    if (!config.get<boolean>('enableLogging', true)) {
      return;
    }

    // Heuristic: only log large inserts that look like AI-generated content
    const totalInserted = changes.reduce((sum, c) => sum + c.text.length, 0);

    if (totalInserted < 100) {
      return; // Skip small edits — likely manual typing
    }

    const combinedText = changes.map((c) => c.text).join('\n');
    const relativePath = vscode.workspace.asRelativePath(document.uri);

    await this.logInteraction(
      `[Auto-captured] Code generated in ${relativePath}`,
      combinedText.substring(0, 2000) + (combinedText.length > 2000 ? '\n...(truncated)' : ''),
      [relativePath]
    );
  }

  /**
   * Format an interaction entry as markdown.
   */
  private formatEntry(entry: InteractionEntry): string {
    const filesSection = entry.filesChanged.length > 0
      ? entry.filesChanged.map((f) => `- \`${f}\``).join('\n')
      : '- _(No file changes detected)_';

    return `## ${entry.timestamp}

### Prompt
${entry.prompt}

### Output
\`\`\`
${entry.response.substring(0, 5000)}${entry.response.length > 5000 ? '\n...(truncated)' : ''}
\`\`\`

### Files Changed
${filesSection}

---

`;
  }

  /**
   * Get a summary of interactions for pattern analysis.
   */
  async getRecentInteractions(count: number = 10): Promise<InteractionEntry[]> {
    try {
      const content = await this.fileManager.readFile(this.fileManager.outputMdPath);
      const entries = this.parseOutputMd(content);
      return entries.slice(-count);
    } catch {
      return [];
    }
  }

  /**
   * Parse Output.md back into structured entries.
   */
  private parseOutputMd(content: string): InteractionEntry[] {
    const entries: InteractionEntry[] = [];
    const entryBlocks = content.split(/^## (\d{4}-\d{2}-\d{2}T[\d:.]+Z)/m);

    for (let i = 1; i < entryBlocks.length; i += 2) {
      const timestamp = entryBlocks[i];
      const block = entryBlocks[i + 1] || '';

      const promptMatch = block.match(/### Prompt\n([\s\S]*?)(?=### Output)/);
      const outputMatch = block.match(/### Output\n```\n?([\s\S]*?)```/);
      const filesMatch = block.match(/### Files Changed\n([\s\S]*?)(?=---|\n## |$)/);

      entries.push({
        timestamp,
        prompt: promptMatch ? promptMatch[1].trim() : '',
        response: outputMatch ? outputMatch[1].trim() : '',
        filesChanged: filesMatch
          ? filesMatch[1]
              .split('\n')
              .filter((l) => l.startsWith('- '))
              .map((l) => l.replace(/^- `?|`?$/g, '').trim())
          : [],
      });
    }

    return entries;
  }

  /**
   * Dispose resources.
   */
  dispose(): void {
    this.stopMonitoring();
    this.onInteractionCallbacks = [];
  }
}
