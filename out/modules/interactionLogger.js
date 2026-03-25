"use strict";
/**
 * InteractionLogger Module
 * Captures and logs AI interactions to Output/Output.md.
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
exports.InteractionLogger = void 0;
const vscode = __importStar(require("vscode"));
class InteractionLogger {
    constructor(fileManager, outputChannel) {
        this.interactionCount = 0;
        this.recentChangedFiles = new Set();
        this.onInteractionCallbacks = [];
        this.fileManager = fileManager;
        this.outputChannel = outputChannel;
    }
    /**
     * Get the total number of interactions logged this session.
     */
    get totalInteractions() {
        return this.interactionCount;
    }
    /**
     * Register a callback for when an interaction is logged.
     */
    onInteraction(callback) {
        this.onInteractionCallbacks.push(callback);
    }
    /**
     * Start monitoring file changes to track impacted files.
     */
    startMonitoring() {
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
    stopMonitoring() {
        if (this.fileWatcher) {
            this.fileWatcher.dispose();
            this.fileWatcher = undefined;
            this.outputChannel.appendLine('[InteractionLogger] File monitoring stopped.');
        }
    }
    /**
     * Log an AI interaction to Output.md.
     */
    async logInteraction(prompt, response, filesChanged) {
        const config = vscode.workspace.getConfiguration('aiGovernance');
        if (!config.get('enableLogging', true)) {
            return;
        }
        const timestamp = new Date().toISOString();
        const changedFiles = filesChanged || Array.from(this.recentChangedFiles);
        this.recentChangedFiles.clear();
        const entry = {
            timestamp,
            prompt,
            response,
            filesChanged: changedFiles,
        };
        const formattedEntry = this.formatEntry(entry);
        await this.fileManager.appendToFile(this.fileManager.outputMdPath, formattedEntry);
        this.interactionCount++;
        this.outputChannel.appendLine(`[InteractionLogger] Logged interaction #${this.interactionCount} at ${timestamp}`);
        // Notify callbacks
        for (const callback of this.onInteractionCallbacks) {
            try {
                callback(entry);
            }
            catch (err) {
                this.outputChannel.appendLine(`[InteractionLogger] Callback error: ${err}`);
            }
        }
    }
    /**
     * Log a captured interaction from document changes.
     */
    async logCapturedInteraction(document, changes) {
        const config = vscode.workspace.getConfiguration('aiGovernance');
        if (!config.get('enableLogging', true)) {
            return;
        }
        // Heuristic: only log large inserts that look like AI-generated content
        const totalInserted = changes.reduce((sum, c) => sum + c.text.length, 0);
        if (totalInserted < 100) {
            return; // Skip small edits — likely manual typing
        }
        const combinedText = changes.map((c) => c.text).join('\n');
        const relativePath = vscode.workspace.asRelativePath(document.uri);
        await this.logInteraction(`[Auto-captured] Code generated in ${relativePath}`, combinedText.substring(0, 2000) + (combinedText.length > 2000 ? '\n...(truncated)' : ''), [relativePath]);
    }
    /**
     * Format an interaction entry as markdown.
     */
    formatEntry(entry) {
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
    async getRecentInteractions(count = 10) {
        try {
            const content = await this.fileManager.readFile(this.fileManager.outputMdPath);
            const entries = this.parseOutputMd(content);
            return entries.slice(-count);
        }
        catch {
            return [];
        }
    }
    /**
     * Parse Output.md back into structured entries.
     */
    parseOutputMd(content) {
        const entries = [];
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
    dispose() {
        this.stopMonitoring();
        this.onInteractionCallbacks = [];
    }
}
exports.InteractionLogger = InteractionLogger;
//# sourceMappingURL=interactionLogger.js.map