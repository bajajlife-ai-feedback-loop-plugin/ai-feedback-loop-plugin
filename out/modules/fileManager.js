"use strict";
/**
 * FileManager Module
 * Handles creation and management of claude.md, Output.md, and patterns.md.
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
exports.FileManager = void 0;
const vscode = __importStar(require("vscode"));
const path = __importStar(require("path"));
const claudeMdTemplate_1 = require("../templates/claudeMdTemplate");
const outputMdTemplate_1 = require("../templates/outputMdTemplate");
const patternsMdTemplate_1 = require("../templates/patternsMdTemplate");
class FileManager {
    constructor(workspaceRoot, outputChannel) {
        this.workspaceRoot = workspaceRoot;
        this.outputChannel = outputChannel;
    }
    /**
     * Get the configured output folder path.
     */
    get outputFolder() {
        const config = vscode.workspace.getConfiguration('aiGovernance');
        return config.get('outputFolder', 'Output');
    }
    /**
     * Get the configured feedback folder path.
     */
    get feedbackFolder() {
        const config = vscode.workspace.getConfiguration('aiGovernance');
        return config.get('feedbackFolder', 'ai-feedback');
    }
    /**
     * Full path to claude.md in the workspace root.
     */
    get claudeMdPath() {
        return path.join(this.workspaceRoot, 'claude.md');
    }
    /**
     * Full path to Output.md.
     */
    get outputMdPath() {
        return path.join(this.workspaceRoot, this.outputFolder, 'Output.md');
    }
    /**
     * Full path to patterns.md.
     */
    get patternsMdPath() {
        return path.join(this.workspaceRoot, this.feedbackFolder, 'patterns.md');
    }
    /**
     * Check if claude.md exists, generate if not, prompt user for confirmation.
     */
    async ensureClaudeMd() {
        const claudeUri = vscode.Uri.file(this.claudeMdPath);
        try {
            await vscode.workspace.fs.stat(claudeUri);
            this.outputChannel.appendLine('[FileManager] claude.md already exists.');
            return true;
        }
        catch {
            // File does not exist — create it
        }
        this.outputChannel.appendLine('[FileManager] claude.md not found. Generating...');
        const template = (0, claudeMdTemplate_1.generateClaudeMdTemplate)();
        await this.writeFile(this.claudeMdPath, template);
        this.outputChannel.appendLine('[FileManager] claude.md created successfully.');
        // Prompt user for confirmation (non-blocking)
        const action = await vscode.window.showInformationMessage('AI Governance: claude.md has been created. Would you like to review it?', 'Open & Edit', 'Accept', 'Dismiss');
        if (action === 'Open & Edit') {
            const doc = await vscode.workspace.openTextDocument(claudeUri);
            await vscode.window.showTextDocument(doc);
        }
        return true;
    }
    /**
     * Ensure the Output directory and Output.md exist.
     */
    async ensureOutputDir() {
        const dirUri = vscode.Uri.file(path.join(this.workspaceRoot, this.outputFolder));
        try {
            await vscode.workspace.fs.stat(dirUri);
        }
        catch {
            await vscode.workspace.fs.createDirectory(dirUri);
        }
        const fileUri = vscode.Uri.file(this.outputMdPath);
        try {
            await vscode.workspace.fs.stat(fileUri);
        }
        catch {
            const template = (0, outputMdTemplate_1.generateOutputMdTemplate)();
            await this.writeFile(this.outputMdPath, template);
            this.outputChannel.appendLine('[FileManager] Output/Output.md created.');
        }
    }
    /**
     * Ensure the ai-feedback directory and patterns.md exist.
     */
    async ensurePatternsDir() {
        const dirUri = vscode.Uri.file(path.join(this.workspaceRoot, this.feedbackFolder));
        try {
            await vscode.workspace.fs.stat(dirUri);
        }
        catch {
            await vscode.workspace.fs.createDirectory(dirUri);
        }
        const fileUri = vscode.Uri.file(this.patternsMdPath);
        try {
            await vscode.workspace.fs.stat(fileUri);
        }
        catch {
            const template = (0, patternsMdTemplate_1.generatePatternsMdTemplate)();
            await this.writeFile(this.patternsMdPath, template);
            this.outputChannel.appendLine('[FileManager] ai-feedback/patterns.md created.');
        }
    }
    /**
     * Read a file from disk and return its content as a string.
     */
    async readFile(filePath) {
        const uri = vscode.Uri.file(filePath);
        const content = await vscode.workspace.fs.readFile(uri);
        return Buffer.from(content).toString('utf8');
    }
    /**
     * Write content to a file, creating parent directories if necessary.
     */
    async writeFile(filePath, content) {
        const uri = vscode.Uri.file(filePath);
        const dir = vscode.Uri.file(path.dirname(filePath));
        try {
            await vscode.workspace.fs.stat(dir);
        }
        catch {
            await vscode.workspace.fs.createDirectory(dir);
        }
        const encoded = Buffer.from(content, 'utf8');
        await vscode.workspace.fs.writeFile(uri, encoded);
    }
    /**
     * Append content to a file (efficient append-only write).
     */
    async appendToFile(filePath, content) {
        try {
            const existing = await this.readFile(filePath);
            await this.writeFile(filePath, existing + content);
        }
        catch {
            // File doesn't exist — create with content
            await this.writeFile(filePath, content);
        }
    }
    /**
     * Initialize all governance files.
     */
    async initializeAll() {
        await this.ensureClaudeMd();
        await this.ensureOutputDir();
        await this.ensurePatternsDir();
        this.outputChannel.appendLine('[FileManager] All governance files initialized.');
    }
}
exports.FileManager = FileManager;
//# sourceMappingURL=fileManager.js.map