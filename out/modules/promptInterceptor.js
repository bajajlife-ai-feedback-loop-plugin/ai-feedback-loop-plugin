"use strict";
/**
 * PromptInterceptor Module
 * Augments AI prompts with claude.md governance instructions.
 * Provides a toggleable status bar indicator.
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
exports.PromptInterceptor = void 0;
const vscode = __importStar(require("vscode"));
class PromptInterceptor {
    constructor(fileManager, outputChannel) {
        this.lastClipboardContent = '';
        this.fileManager = fileManager;
        this.outputChannel = outputChannel;
        const config = vscode.workspace.getConfiguration('aiGovernance');
        this.isEnabled = config.get('enablePromptInterceptor', true);
        // Create status bar item
        this.statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
        this.statusBarItem.command = 'aiGovernance.toggleInterceptor';
        this.updateStatusBar();
        this.statusBarItem.show();
    }
    /**
     * Toggle the interceptor ON/OFF.
     */
    toggle() {
        this.isEnabled = !this.isEnabled;
        this.updateStatusBar();
        const state = this.isEnabled ? 'enabled' : 'disabled';
        this.outputChannel.appendLine(`[PromptInterceptor] Interceptor ${state}.`);
        vscode.window.showInformationMessage(`AI Governance: Prompt interceptor ${state}.`);
        // Update configuration
        vscode.workspace.getConfiguration('aiGovernance').update('enablePromptInterceptor', this.isEnabled, vscode.ConfigurationTarget.Workspace);
    }
    /**
     * Get the current enabled state.
     */
    get enabled() {
        return this.isEnabled;
    }
    /**
     * Augment a prompt with claude.md governance instruction.
     */
    async augmentPrompt(prompt) {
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
    async getGovernanceInstruction() {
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
        }
        catch {
            this.outputChannel.appendLine('[PromptInterceptor] claude.md not found. Skipping augmentation.');
            return null;
        }
    }
    /**
     * Extract key sections from claude.md for prompt injection (keeps it concise).
     */
    extractKeySections(content) {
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
        const extracted = [];
        for (const section of sections) {
            const regex = new RegExp(`## ${section.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\n([\\s\\S]*?)(?=\\n## |$)`, 'i');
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
    startClipboardMonitoring() {
        if (this.clipboardWatcher) {
            return;
        }
        this.clipboardWatcher = setInterval(async () => {
            if (!this.isEnabled) {
                return;
            }
            try {
                const clipboardContent = await vscode.env.clipboard.readText();
                // Check if clipboard content changed and looks like a prompt
                if (clipboardContent !== this.lastClipboardContent &&
                    clipboardContent.length > 50 &&
                    this.looksLikePrompt(clipboardContent)) {
                    this.lastClipboardContent = clipboardContent;
                    this.outputChannel.appendLine('[PromptInterceptor] Detected potential prompt in clipboard.');
                }
            }
            catch {
                // Clipboard access might fail — ignore silently
            }
        }, 5000);
        this.outputChannel.appendLine('[PromptInterceptor] Clipboard monitoring started.');
    }
    /**
     * Stop clipboard monitoring.
     */
    stopClipboardMonitoring() {
        if (this.clipboardWatcher) {
            clearInterval(this.clipboardWatcher);
            this.clipboardWatcher = undefined;
            this.outputChannel.appendLine('[PromptInterceptor] Clipboard monitoring stopped.');
        }
    }
    /**
     * Heuristic check if text looks like an AI prompt.
     */
    looksLikePrompt(text) {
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
    updateStatusBar() {
        if (this.isEnabled) {
            this.statusBarItem.text = '$(shield) AI Gov: ON';
            this.statusBarItem.tooltip = 'AI Governance Prompt Interceptor is active. Click to toggle.';
            this.statusBarItem.backgroundColor = undefined;
        }
        else {
            this.statusBarItem.text = '$(shield) AI Gov: OFF';
            this.statusBarItem.tooltip = 'AI Governance Prompt Interceptor is inactive. Click to toggle.';
            this.statusBarItem.backgroundColor = new vscode.ThemeColor('statusBarItem.warningBackground');
        }
    }
    /**
     * Dispose resources.
     */
    dispose() {
        this.stopClipboardMonitoring();
        this.statusBarItem.dispose();
    }
}
exports.PromptInterceptor = PromptInterceptor;
//# sourceMappingURL=promptInterceptor.js.map