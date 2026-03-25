"use strict";
/**
 * FeedbackUpdater Module
 * Safely syncs learned patterns and preferences from patterns.md into claude.md.
 * Maintains version history and deduplicates entries.
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.FeedbackUpdater = void 0;
const vscode = __importStar(require("vscode"));
const sectionParser_1 = require("../utils/sectionParser");
class FeedbackUpdater {
    constructor(fileManager, patternEngine, outputChannel) {
        this.syncCount = 0;
        this.fileManager = fileManager;
        this.patternEngine = patternEngine;
        this.outputChannel = outputChannel;
    }
    /**
     * Sync high-confidence patterns and all preferences into claude.md.
     */
    async syncPatternsToClaudeMd() {
        const config = vscode.workspace.getConfiguration('aiGovernance');
        if (!config.get('autoUpdateClaudeMd', true)) {
            this.outputChannel.appendLine('[FeedbackUpdater] Auto-update disabled. Skipping sync.');
            return;
        }
        this.outputChannel.appendLine('[FeedbackUpdater] Syncing patterns to claude.md...');
        let content;
        try {
            content = await this.fileManager.readFile(this.fileManager.claudeMdPath);
        }
        catch {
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
            const patternItems = patterns.map((p) => `${p.description} _(confidence: ${p.confidence}, seen ${p.occurrences}x)_`);
            content = (0, sectionParser_1.appendToSection)(content, 'Learned Patterns', patternItems);
        }
        // Update Learned Preferences section in claude.md
        if (preferences.length > 0) {
            const preferenceItems = preferences.map((p) => `${p.description} _(frequency: ${p.frequency})_`);
            content = (0, sectionParser_1.appendToSection)(content, 'Learned Preferences', preferenceItems);
        }
        // Update version history
        this.syncCount++;
        const versionEntry = `- v1.${this.syncCount} — Auto-synced ${patterns.length} patterns, ${preferences.length} preferences (${new Date().toISOString()})`;
        content = (0, sectionParser_1.appendToSection)(content, 'Version History', [versionEntry]);
        // Write back
        await this.fileManager.writeFile(this.fileManager.claudeMdPath, content);
        this.outputChannel.appendLine(`[FeedbackUpdater] Synced ${patterns.length} patterns and ${preferences.length} preferences to claude.md.`);
        vscode.window.showInformationMessage(`AI Governance: Synced ${patterns.length} patterns and ${preferences.length} preferences to claude.md.`);
    }
    /**
     * Check if sync should be triggered based on interaction count.
     */
    shouldSync(interactionCount) {
        const config = vscode.workspace.getConfiguration('aiGovernance');
        const threshold = config.get('syncThreshold', 5);
        return interactionCount > 0 && interactionCount % threshold === 0;
    }
}
exports.FeedbackUpdater = FeedbackUpdater;
//# sourceMappingURL=feedbackUpdater.js.map