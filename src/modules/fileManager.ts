/**
 * FileManager Module
 * Handles creation and management of claude.md, Output.md, and patterns.md.
 */

import * as vscode from 'vscode';
import * as path from 'path';
import { generateClaudeMdTemplate } from '../templates/claudeMdTemplate';
import { generateOutputMdTemplate } from '../templates/outputMdTemplate';
import { generatePatternsMdTemplate } from '../templates/patternsMdTemplate';

export class FileManager {
  private workspaceRoot: string;
  private outputChannel: vscode.OutputChannel;

  constructor(workspaceRoot: string, outputChannel: vscode.OutputChannel) {
    this.workspaceRoot = workspaceRoot;
    this.outputChannel = outputChannel;
  }

  /**
   * Get the configured output folder path.
   */
  get outputFolder(): string {
    const config = vscode.workspace.getConfiguration('aiGovernance');
    return config.get<string>('outputFolder', 'Output');
  }

  /**
   * Get the configured feedback folder path.
   */
  get feedbackFolder(): string {
    const config = vscode.workspace.getConfiguration('aiGovernance');
    return config.get<string>('feedbackFolder', 'ai-feedback');
  }

  /**
   * Full path to claude.md in the workspace root.
   */
  get claudeMdPath(): string {
    return path.join(this.workspaceRoot, 'claude.md');
  }

  /**
   * Full path to Output.md.
   */
  get outputMdPath(): string {
    return path.join(this.workspaceRoot, this.outputFolder, 'Output.md');
  }

  /**
   * Full path to patterns.md.
   */
  get patternsMdPath(): string {
    return path.join(this.workspaceRoot, this.feedbackFolder, 'patterns.md');
  }

  /**
   * Check if claude.md exists, generate if not, prompt user for confirmation.
   */
  async ensureClaudeMd(): Promise<boolean> {
    const claudeUri = vscode.Uri.file(this.claudeMdPath);

    try {
      await vscode.workspace.fs.stat(claudeUri);
      this.outputChannel.appendLine('[FileManager] claude.md already exists.');
      return true;
    } catch {
      // File does not exist — create it
    }

    this.outputChannel.appendLine('[FileManager] claude.md not found. Generating...');
    const template = generateClaudeMdTemplate();
    await this.writeFile(this.claudeMdPath, template);
    this.outputChannel.appendLine('[FileManager] claude.md created successfully.');

    // Prompt user for confirmation (non-blocking)
    const action = await vscode.window.showInformationMessage(
      'AI Governance: claude.md has been created. Would you like to review it?',
      'Open & Edit',
      'Accept',
      'Dismiss'
    );

    if (action === 'Open & Edit') {
      const doc = await vscode.workspace.openTextDocument(claudeUri);
      await vscode.window.showTextDocument(doc);
    }

    return true;
  }

  /**
   * Ensure the Output directory and Output.md exist.
   */
  async ensureOutputDir(): Promise<void> {
    const dirUri = vscode.Uri.file(path.join(this.workspaceRoot, this.outputFolder));

    try {
      await vscode.workspace.fs.stat(dirUri);
    } catch {
      await vscode.workspace.fs.createDirectory(dirUri);
    }

    const fileUri = vscode.Uri.file(this.outputMdPath);
    try {
      await vscode.workspace.fs.stat(fileUri);
    } catch {
      const template = generateOutputMdTemplate();
      await this.writeFile(this.outputMdPath, template);
      this.outputChannel.appendLine('[FileManager] Output/Output.md created.');
    }
  }

  /**
   * Ensure the ai-feedback directory and patterns.md exist.
   */
  async ensurePatternsDir(): Promise<void> {
    const dirUri = vscode.Uri.file(path.join(this.workspaceRoot, this.feedbackFolder));

    try {
      await vscode.workspace.fs.stat(dirUri);
    } catch {
      await vscode.workspace.fs.createDirectory(dirUri);
    }

    const fileUri = vscode.Uri.file(this.patternsMdPath);
    try {
      await vscode.workspace.fs.stat(fileUri);
    } catch {
      const template = generatePatternsMdTemplate();
      await this.writeFile(this.patternsMdPath, template);
      this.outputChannel.appendLine('[FileManager] ai-feedback/patterns.md created.');
    }
  }

  /**
   * Read a file from disk and return its content as a string.
   */
  async readFile(filePath: string): Promise<string> {
    const uri = vscode.Uri.file(filePath);
    const content = await vscode.workspace.fs.readFile(uri);
    return Buffer.from(content).toString('utf8');
  }

  /**
   * Write content to a file, creating parent directories if necessary.
   */
  async writeFile(filePath: string, content: string): Promise<void> {
    const uri = vscode.Uri.file(filePath);
    const dir = vscode.Uri.file(path.dirname(filePath));

    try {
      await vscode.workspace.fs.stat(dir);
    } catch {
      await vscode.workspace.fs.createDirectory(dir);
    }

    const encoded = Buffer.from(content, 'utf8');
    await vscode.workspace.fs.writeFile(uri, encoded);
  }

  /**
   * Append content to a file (efficient append-only write).
   */
  async appendToFile(filePath: string, content: string): Promise<void> {
    try {
      const existing = await this.readFile(filePath);
      await this.writeFile(filePath, existing + content);
    } catch {
      // File doesn't exist — create with content
      await this.writeFile(filePath, content);
    }
  }

  /**
   * Initialize all governance files.
   */
  async initializeAll(): Promise<void> {
    await this.ensureClaudeMd();
    await this.ensureOutputDir();
    await this.ensurePatternsDir();
    this.outputChannel.appendLine('[FileManager] All governance files initialized.');
  }
}
