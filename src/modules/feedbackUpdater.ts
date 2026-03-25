/**
 * FeedbackUpdater Module
 * Safely syncs learned patterns and preferences from patterns.md into claude.md.
 * Maintains version history and deduplicates entries.
 */

import * as vscode from 'vscode';
import { FileManager } from './fileManager';
import { PatternEngine, Pattern, Preference } from './patternEngine';
import { updateSection, appendToSection, hasSection } from '../utils/sectionParser';

export class FeedbackUpdater {
  private fileManager: FileManager;
  private patternEngine: PatternEngine;
  private outputChannel: vscode.OutputChannel;
  private syncCount: number = 0;

  constructor(
    fileManager: FileManager,
    patternEngine: PatternEngine,
    outputChannel: vscode.OutputChannel
  ) {
    this.fileManager = fileManager;
    this.patternEngine = patternEngine;
    this.outputChannel = outputChannel;
  }

  /**
   * Sync high-confidence patterns and all preferences into claude.md.
   */
  async syncPatternsToClaudeMd(): Promise<void> {
    const config = vscode.workspace.getConfiguration('aiGovernance');
    if (!config.get<boolean>('autoUpdateClaudeMd', true)) {
      this.outputChannel.appendLine('[FeedbackUpdater] Auto-update disabled. Skipping sync.');
      return;
    }

    this.outputChannel.appendLine('[FeedbackUpdater] Syncing patterns to claude.md...');

    let content: string;
    try {
      content = await this.fileManager.readFile(this.fileManager.claudeMdPath);
    } catch {
      this.outputChannel.appendLine('[FeedbackUpdater] claude.md not found. Skipping sync.');
      return;
    }

    // Get high-confidence patterns
    const patterns = this.patternEngine.getHighConfidencePatterns();
    const preferences = this.patternEngine.getAllPreferences();

    if (patterns.length === 0 && preferences.length === 0) {
      this.outputChannel.appendLine('[FeedbackUpdater] No patterns/preferences to sync.');
      return;
    }

    // Update Learned Patterns section in claude.md
    if (patterns.length > 0) {
      const patternItems = patterns.map(
        (p) => `${p.description} _(confidence: ${p.confidence}, seen ${p.occurrences}x)_`
      );
      content = appendToSection(content, 'Learned Patterns', patternItems);
    }

    // Update Learned Preferences section in claude.md
    if (preferences.length > 0) {
      const preferenceItems = preferences.map(
        (p) => `${p.description} _(frequency: ${p.frequency})_`
      );
      content = appendToSection(content, 'Learned Preferences', preferenceItems);
    }

    // Update version history
    this.syncCount++;
    const versionEntry = `- v1.${this.syncCount} — Auto-synced ${patterns.length} patterns, ${preferences.length} preferences (${new Date().toISOString()})`;
    content = appendToSection(content, 'Version History', [versionEntry]);

    // Write back
    await this.fileManager.writeFile(this.fileManager.claudeMdPath, content);

    this.outputChannel.appendLine(
      `[FeedbackUpdater] Synced ${patterns.length} patterns and ${preferences.length} preferences to claude.md.`
    );

    vscode.window.showInformationMessage(
      `AI Governance: Synced ${patterns.length} patterns and ${preferences.length} preferences to claude.md.`
    );
  }

  /**
   * Check if sync should be triggered based on interaction count.
   */
  shouldSync(interactionCount: number): boolean {
    const config = vscode.workspace.getConfiguration('aiGovernance');
    const threshold = config.get<number>('syncThreshold', 5);
    return interactionCount > 0 && interactionCount % threshold === 0;
  }
}
