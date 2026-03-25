"use strict";
/**
 * PatternEngine Module
 * Extracts patterns and preferences from AI interactions, code, and diffs.
 * Includes confidence scoring and git-based diff analysis.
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
exports.PatternEngine = void 0;
const vscode = __importStar(require("vscode"));
const sectionParser_1 = require("../utils/sectionParser");
const gitHelper_1 = require("../utils/gitHelper");
class PatternEngine {
    constructor(workspaceRoot, fileManager, outputChannel) {
        this.patternsMap = new Map();
        this.preferencesMap = new Map();
        this.workspaceRoot = workspaceRoot;
        this.fileManager = fileManager;
        this.outputChannel = outputChannel;
    }
    /**
     * Analyze an AI interaction and extract patterns.
     */
    async analyzeInteraction(entry) {
        const config = vscode.workspace.getConfiguration('aiGovernance');
        if (!config.get('enablePatternExtraction', true)) {
            return;
        }
        this.outputChannel.appendLine('[PatternEngine] Analyzing interaction for patterns...');
        // Extract patterns from the AI response
        this.extractCodePatterns(entry.response);
        // Extract patterns from diffs if git is available
        if (await (0, gitHelper_1.isGitRepo)(this.workspaceRoot)) {
            const diffs = await (0, gitHelper_1.getRecentDiffs)(this.workspaceRoot);
            for (const diff of diffs) {
                this.extractDiffPatterns(diff);
            }
        }
        // Track preferences from prompts
        this.extractPreferences(entry);
        // Save to patterns.md
        await this.updatePatternsFile();
        this.outputChannel.appendLine(`[PatternEngine] Analysis complete: ${this.patternsMap.size} patterns, ${this.preferencesMap.size} preferences.`);
    }
    /**
     * Extract coding patterns from code content.
     */
    extractCodePatterns(code) {
        const now = new Date().toISOString();
        // Architecture patterns
        if (/class\s+\w+Service/.test(code) || /class\s+\w+Controller/.test(code)) {
            this.addPattern({
                category: 'architecture',
                description: 'Service/Controller pattern for separation of concerns',
                confidence: 'medium',
                occurrences: 1,
                firstSeen: now,
                lastSeen: now,
            });
        }
        if (/interface\s+\w+Repository/.test(code) || /class\s+\w+Repository/.test(code)) {
            this.addPattern({
                category: 'architecture',
                description: 'Repository pattern for data access abstraction',
                confidence: 'medium',
                occurrences: 1,
                firstSeen: now,
                lastSeen: now,
            });
        }
        if (/@Injectable|@Inject|constructor\s*\([^)]*private/.test(code)) {
            this.addPattern({
                category: 'architecture',
                description: 'Dependency injection pattern',
                confidence: 'medium',
                occurrences: 1,
                firstSeen: now,
                lastSeen: now,
            });
        }
        // Error handling patterns
        if (/try\s*{[\s\S]*?catch\s*\([^)]*\)\s*{/.test(code)) {
            this.addPattern({
                category: 'error-handling',
                description: 'Try/catch blocks for error handling',
                confidence: 'medium',
                occurrences: 1,
                firstSeen: now,
                lastSeen: now,
            });
        }
        if (/Result<|Either<|\.ok\(|\.err\(/.test(code)) {
            this.addPattern({
                category: 'error-handling',
                description: 'Result/Either type for functional error handling',
                confidence: 'medium',
                occurrences: 1,
                firstSeen: now,
                lastSeen: now,
            });
        }
        if (/\.catch\(|\.finally\(|catch\s*\(err/.test(code)) {
            this.addPattern({
                category: 'error-handling',
                description: 'Promise-based error handling with .catch()',
                confidence: 'low',
                occurrences: 1,
                firstSeen: now,
                lastSeen: now,
            });
        }
        // Naming conventions
        if (/const\s+[a-z][a-zA-Z]+\s*=/.test(code)) {
            this.addPattern({
                category: 'naming',
                description: 'camelCase for variable and function names',
                confidence: 'low',
                occurrences: 1,
                firstSeen: now,
                lastSeen: now,
            });
        }
        if (/class\s+[A-Z][a-zA-Z]+/.test(code)) {
            this.addPattern({
                category: 'naming',
                description: 'PascalCase for class and type names',
                confidence: 'low',
                occurrences: 1,
                firstSeen: now,
                lastSeen: now,
            });
        }
        if (/const\s+[A-Z_]+\s*=/.test(code)) {
            this.addPattern({
                category: 'naming',
                description: 'UPPER_SNAKE_CASE for constants',
                confidence: 'low',
                occurrences: 1,
                firstSeen: now,
                lastSeen: now,
            });
        }
        // Code structure patterns
        if (/export\s+default\s+/.test(code)) {
            this.addPattern({
                category: 'structure',
                description: 'Default exports for main module components',
                confidence: 'low',
                occurrences: 1,
                firstSeen: now,
                lastSeen: now,
            });
        }
        if (/export\s+\{/.test(code) || /export\s+(const|function|class|interface)/.test(code)) {
            this.addPattern({
                category: 'structure',
                description: 'Named exports for module members',
                confidence: 'low',
                occurrences: 1,
                firstSeen: now,
                lastSeen: now,
            });
        }
        if (/async\s+(function|\w+\s*=\s*async)/.test(code) || /async\s+\w+\s*\(/.test(code)) {
            this.addPattern({
                category: 'structure',
                description: 'Async/await for asynchronous operations',
                confidence: 'medium',
                occurrences: 1,
                firstSeen: now,
                lastSeen: now,
            });
        }
        // Guard clauses / early returns
        if (/if\s*\([^)]+\)\s*{\s*(return|throw|continue|break)/.test(code)) {
            this.addPattern({
                category: 'structure',
                description: 'Guard clauses with early returns to reduce nesting',
                confidence: 'low',
                occurrences: 1,
                firstSeen: now,
                lastSeen: now,
            });
        }
    }
    /**
     * Extract patterns from git diffs.
     */
    extractDiffPatterns(diff) {
        const now = new Date().toISOString();
        // Detect if tests are being added alongside code
        if (diff.file.includes('.test.') || diff.file.includes('.spec.')) {
            this.addPattern({
                category: 'structure',
                description: 'Test files co-located or mirroring source file structure',
                confidence: 'medium',
                occurrences: 1,
                firstSeen: now,
                lastSeen: now,
            });
        }
        // Detect type definition changes
        if (diff.file.endsWith('.d.ts') || diff.additions.some((l) => l.includes('interface ') || l.includes('type '))) {
            this.addPattern({
                category: 'structure',
                description: 'Explicit type definitions for interfaces and data shapes',
                confidence: 'medium',
                occurrences: 1,
                firstSeen: now,
                lastSeen: now,
            });
        }
        // Detect error handling additions
        if (diff.additions.some((l) => /try\s*{|catch\s*\(|\.catch\(/.test(l))) {
            this.addPattern({
                category: 'error-handling',
                description: 'Error handling added in recent changes',
                confidence: 'medium',
                occurrences: 1,
                firstSeen: now,
                lastSeen: now,
            });
        }
    }
    /**
     * Extract preferences from user prompts and interaction patterns.
     */
    extractPreferences(entry) {
        const prompt = entry.prompt.toLowerCase();
        const now = new Date().toISOString();
        // Detect common preference indicators
        const preferenceIndicators = {
            'typescript': 'Prefers TypeScript over JavaScript',
            'strict typing': 'Prefers strict type checking',
            'functional': 'Prefers functional programming patterns',
            'class-based': 'Prefers class-based OOP patterns',
            'no comments': 'Prefers self-documenting code over comments',
            'detailed comments': 'Prefers detailed inline comments',
            'unit test': 'Expects unit tests with implementations',
            'integration test': 'Expects integration tests',
            'error handling': 'Prioritizes comprehensive error handling',
            'performance': 'Prioritizes performance optimization',
            'simple': 'Prefers simple, straightforward solutions',
            'DRY': 'Follows DRY (Don\'t Repeat Yourself) principle',
            'SOLID': 'Follows SOLID design principles',
            'clean code': 'Follows clean code practices',
        };
        for (const [keyword, description] of Object.entries(preferenceIndicators)) {
            if (prompt.includes(keyword.toLowerCase())) {
                this.addPreference(description, now);
            }
        }
        // Detect preference from file types being modified
        if (entry.filesChanged.some((f) => f.endsWith('.test.ts') || f.endsWith('.spec.ts'))) {
            this.addPreference('Tests are written alongside production code', now);
        }
    }
    /**
     * Add or update a pattern in the tracking map.
     */
    addPattern(pattern) {
        const key = pattern.description.toLowerCase();
        const existing = this.patternsMap.get(key);
        if (existing) {
            existing.occurrences++;
            existing.lastSeen = pattern.lastSeen;
            // Upgrade confidence based on occurrences
            if (existing.occurrences >= 5) {
                existing.confidence = 'high';
            }
            else if (existing.occurrences >= 3) {
                existing.confidence = 'medium';
            }
        }
        else {
            this.patternsMap.set(key, { ...pattern });
        }
    }
    /**
     * Add or update a preference.
     */
    addPreference(description, lastSeen) {
        const key = description.toLowerCase();
        const existing = this.preferencesMap.get(key);
        if (existing) {
            existing.frequency++;
            existing.lastSeen = lastSeen;
        }
        else {
            this.preferencesMap.set(key, { description, frequency: 1, lastSeen });
        }
    }
    /**
     * Update patterns.md with current patterns and preferences.
     */
    async updatePatternsFile() {
        let content;
        try {
            content = await this.fileManager.readFile(this.fileManager.patternsMdPath);
        }
        catch {
            const { generatePatternsMdTemplate } = await Promise.resolve().then(() => __importStar(require('../templates/patternsMdTemplate')));
            content = generatePatternsMdTemplate();
        }
        // Update Learned Patterns section
        const patternItems = Array.from(this.patternsMap.values())
            .sort((a, b) => b.occurrences - a.occurrences)
            .map((p) => `[${p.confidence.toUpperCase()}] ${p.description} (seen ${p.occurrences}x)`);
        if (patternItems.length > 0) {
            content = (0, sectionParser_1.appendToSection)(content, 'Learned Patterns', patternItems);
        }
        // Update Learned Preferences section
        const preferenceItems = Array.from(this.preferencesMap.values())
            .sort((a, b) => b.frequency - a.frequency)
            .map((p) => `${p.description} (frequency: ${p.frequency})`);
        if (preferenceItems.length > 0) {
            content = (0, sectionParser_1.appendToSection)(content, 'Learned Preferences', preferenceItems);
        }
        // Update confidence log table
        const tableRows = Array.from(this.patternsMap.values())
            .sort((a, b) => b.occurrences - a.occurrences)
            .map((p) => `| ${p.description} | ${p.occurrences} | ${p.confidence} | ${p.firstSeen.split('T')[0]} | ${p.lastSeen.split('T')[0]} |`)
            .join('\n');
        const tableContent = `| Pattern | Occurrences | Confidence | First Seen | Last Seen |\n|---------|-------------|------------|------------|----------|\n${tableRows}`;
        content = (0, sectionParser_1.updateSection)(content, 'Pattern Confidence Log', tableContent);
        await this.fileManager.writeFile(this.fileManager.patternsMdPath, content);
    }
    /**
     * Get all high-confidence patterns for feedback into claude.md.
     */
    getHighConfidencePatterns() {
        return Array.from(this.patternsMap.values())
            .filter((p) => p.confidence === 'high' || p.occurrences >= 3);
    }
    /**
     * Get all tracked preferences.
     */
    getAllPreferences() {
        return Array.from(this.preferencesMap.values())
            .sort((a, b) => b.frequency - a.frequency);
    }
    /**
     * Load existing patterns from patterns.md on startup.
     */
    async loadExistingPatterns() {
        try {
            const content = await this.fileManager.readFile(this.fileManager.patternsMdPath);
            // Parse existing patterns from bullet points
            const patternRegex = /- \[(LOW|MEDIUM|HIGH)\] (.+?) \(seen (\d+)x\)/gi;
            let match;
            while ((match = patternRegex.exec(content)) !== null) {
                const confidence = match[1].toLowerCase();
                const description = match[2];
                const occurrences = parseInt(match[3], 10);
                this.patternsMap.set(description.toLowerCase(), {
                    category: 'general',
                    description,
                    confidence,
                    occurrences,
                    firstSeen: new Date().toISOString(),
                    lastSeen: new Date().toISOString(),
                });
            }
            this.outputChannel.appendLine(`[PatternEngine] Loaded ${this.patternsMap.size} existing patterns.`);
        }
        catch {
            this.outputChannel.appendLine('[PatternEngine] No existing patterns found.');
        }
    }
}
exports.PatternEngine = PatternEngine;
//# sourceMappingURL=patternEngine.js.map