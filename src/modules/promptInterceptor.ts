/**
 * PromptInterceptor Module
 * Augments AI prompts with claude.md governance instructions.
 * Provides a toggleable status bar indicator.
 */

import * as vscode from 'vscode';
import { FileManager } from './fileManager';

export class PromptInterceptor {
  private fileManager: FileManager;
  private outputChannel: vscode.OutputChannel;
  private statusBarItem: vscode.StatusBarItem;
  private isEnabled: boolean;
  private clipboardWatcher: NodeJS.Timeout | undefined;
  private lastClipboardContent: string = '';

  constructor(fileManager: FileManager, outputChannel: vscode.OutputChannel) {
    this.fileManager = fileManager;
    this.outputChannel = outputChannel;

    const config = vscode.workspace.getConfiguration('aiGovernance');
    this.isEnabled = config.get<boolean>('enablePromptInterceptor', true);

    // Create status bar item
    this.statusBarItem = vscode.window.createStatusBarItem(
      vscode.StatusBarAlignment.Right,
      100
    );
    this.statusBarItem.command = 'aiGovernance.toggleInterceptor';
    this.updateStatusBar();
    this.statusBarItem.show();
  }

  /**
   * Toggle the interceptor ON/OFF.
   */
  toggle(): void {
    this.isEnabled = !this.isEnabled;
    this.updateStatusBar();

    const state = this.isEnabled ? 'enabled' : 'disabled';
    this.outputChannel.appendLine(`[PromptInterceptor] Interceptor ${state}.`);
    vscode.window.showInformationMessage(`AI Governance: Prompt interceptor ${state}.`);

    // Update configuration
    vscode.workspace.getConfiguration('aiGovernance').update(
      'enablePromptInterceptor',
      this.isEnabled,
      vscode.ConfigurationTarget.Workspace
    );
  }

  /**
   * Get the current enabled state.
   */
  get enabled(): boolean {
    return this.isEnabled;
  }

  /**
   * Augment a prompt with claude.md governance instruction.
   */
  async augmentPrompt(prompt: string): Promise<string> {
    if (!this.isEnabled) {
      return prompt;
    }

    const governanceInstruction = await this.getGovernanceInstruction();
    if (!governanceInstruction) {
      return prompt;
    }

    return `${governanceInstruction}\n\n---\n\n${prompt}`;
  }

  /**
   * Get the governance instruction text.
   */
  private async getGovernanceInstruction(): Promise<string | null> {
    try {
      const claudeMdContent = await this.fileManager.readFile(this.fileManager.claudeMdPath);

      return [
        'Follow claude.md as the governing instruction for this repository.',
        '',
        '--- claude.md (summary) ---',
        '',
        this.extractKeySections(claudeMdContent),
        '',
        '--- end claude.md ---',
      ].join('\n');
    } catch {
      this.outputChannel.appendLine('[PromptInterceptor] claude.md not found. Skipping augmentation.');
      return null;
    }
  }

  /**
   * Extract key sections from claude.md for prompt injection (keeps it concise).
   */
  private extractKeySections(content: string): string {
    const sections = [
      'Role Definition',
      'Tech Stack',
      'Coding Standards',
      "Do's",
      "Don'ts",
      'Output Expectations',
      'Learned Patterns',
      'Learned Preferences',
    ];

    const extracted: string[] = [];

    for (const section of sections) {
      const regex = new RegExp(
        `## ${section.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\n([\\s\\S]*?)(?=\\n## |$)`,
        'i'
      );
      const match = content.match(regex);
      if (match && match[1].trim()) {
        extracted.push(`## ${section}\n${match[1].trim()}`);
      }
    }

    return extracted.join('\n\n');
  }

  /**
   * Start monitoring clipboard for prompt interception.
   * This is a lightweight polling mechanism.
   */
  startClipboardMonitoring(): void {
    if (this.clipboardWatcher) {
      return;
    }

    this.clipboardWatcher = setInterval(async () => {
      if (!this.isEnabled) {return;}

      try {
        const clipboardContent = await vscode.env.clipboard.readText();

        // Check if clipboard content changed and looks like a prompt
        if (
          clipboardContent !== this.lastClipboardContent &&
          clipboardContent.length > 50 &&
          this.looksLikePrompt(clipboardContent)
        ) {
          this.lastClipboardContent = clipboardContent;
          this.outputChannel.appendLine(
            '[PromptInterceptor] Detected potential prompt in clipboard.'
          );
        }
      } catch {
        // Clipboard access might fail — ignore silently
      }
    }, 5000);

    this.outputChannel.appendLine('[PromptInterceptor] Clipboard monitoring started.');
  }

  /**
   * Stop clipboard monitoring.
   */
  stopClipboardMonitoring(): void {
    if (this.clipboardWatcher) {
      clearInterval(this.clipboardWatcher);
      this.clipboardWatcher = undefined;
      this.outputChannel.appendLine('[PromptInterceptor] Clipboard monitoring stopped.');
    }
  }

  /**
   * Heuristic check if text looks like an AI prompt.
   */
  private looksLikePrompt(text: string): boolean {
    const promptIndicators = [
      'write a', 'create a', 'generate', 'implement', 'build a',
      'refactor', 'fix the', 'debug', 'explain', 'how to',
      'can you', 'please', 'help me', 'i need',
    ];

    const lower = text.toLowerCase();
    return promptIndicators.some((indicator) => lower.includes(indicator));
  }

  /**
   * Update the status bar item appearance.
   */
  private updateStatusBar(): void {
    if (this.isEnabled) {
      this.statusBarItem.text = '$(shield) AI Gov: ON';
      this.statusBarItem.tooltip = 'AI Governance Prompt Interceptor is active. Click to toggle.';
      this.statusBarItem.backgroundColor = undefined;
    } else {
      this.statusBarItem.text = '$(shield) AI Gov: OFF';
      this.statusBarItem.tooltip = 'AI Governance Prompt Interceptor is inactive. Click to toggle.';
      this.statusBarItem.backgroundColor = new vscode.ThemeColor(
        'statusBarItem.warningBackground'
      );
    }
  }

  /**
   * Dispose resources.
   */
  dispose(): void {
    this.stopClipboardMonitoring();
    this.statusBarItem.dispose();
  }
}
