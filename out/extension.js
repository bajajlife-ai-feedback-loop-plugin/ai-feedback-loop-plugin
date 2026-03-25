"use strict";
/**
 * AI Governance & Feedback Loop Extension
 *
 * Main entry point. Initializes all modules, registers commands,
 * sets up listeners, and orchestrates the governance workflow.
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
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const fileManager_1 = require("./modules/fileManager");
const repoAnalyzer_1 = require("./modules/repoAnalyzer");
const interactionLogger_1 = require("./modules/interactionLogger");
const patternEngine_1 = require("./modules/patternEngine");
const feedbackUpdater_1 = require("./modules/feedbackUpdater");
const promptInterceptor_1 = require("./modules/promptInterceptor");
let outputChannel;
let fileManager;
let repoAnalyzer;
let interactionLogger;
let patternEngine;
let feedbackUpdater;
let promptInterceptor;
/**
 * Extension activation entry point.
 * Called when the extension is first activated (onStartupFinished).
 */
async function activate(context) {
    outputChannel = vscode.window.createOutputChannel('AI Governance');
    outputChannel.appendLine('='.repeat(60));
    outputChannel.appendLine('  AI Governance & Feedback Loop Extension');
    outputChannel.appendLine('  Activating...');
    outputChannel.appendLine('='.repeat(60));
    // Get workspace root
    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (!workspaceFolders || workspaceFolders.length === 0) {
        outputChannel.appendLine('[Extension] No workspace folder found. Extension inactive.');
        vscode.window.showWarningMessage('AI Governance: No workspace folder open. Open a folder to activate.');
        return;
    }
    const workspaceRoot = workspaceFolders[0].uri.fsPath;
    outputChannel.appendLine(`[Extension] Workspace root: ${workspaceRoot}`);
    // ─── Initialize Modules ─────────────────────────────────────
    fileManager = new fileManager_1.FileManager(workspaceRoot, outputChannel);
    repoAnalyzer = new repoAnalyzer_1.RepoAnalyzer(workspaceRoot, fileManager, outputChannel);
    interactionLogger = new interactionLogger_1.InteractionLogger(fileManager, outputChannel);
    patternEngine = new patternEngine_1.PatternEngine(workspaceRoot, fileManager, outputChannel);
    feedbackUpdater = new feedbackUpdater_1.FeedbackUpdater(fileManager, patternEngine, outputChannel);
    promptInterceptor = new promptInterceptor_1.PromptInterceptor(fileManager, outputChannel);
    outputChannel.appendLine('[Extension] All modules initialized.');
    // ─── Register Commands ──────────────────────────────────────
    context.subscriptions.push(vscode.commands.registerCommand('aiGovernance.init', async () => {
        await handleInit();
    }));
    context.subscriptions.push(vscode.commands.registerCommand('aiGovernance.scanRepo', async () => {
        await handleScanRepo();
    }));
    context.subscriptions.push(vscode.commands.registerCommand('aiGovernance.syncPatterns', async () => {
        await handleSyncPatterns();
    }));
    context.subscriptions.push(vscode.commands.registerCommand('aiGovernance.toggleInterceptor', () => {
        promptInterceptor.toggle();
    }));
    context.subscriptions.push(vscode.commands.registerCommand('aiGovernance.viewDashboard', async () => {
        await showDashboard(context);
    }));
    // ─── Setup Document Listeners ───────────────────────────────
    context.subscriptions.push(vscode.workspace.onDidChangeTextDocument(async (event) => {
        if (shouldIgnoreDocument(event.document, workspaceRoot)) {
            return;
        }
        await interactionLogger.logCapturedInteraction(event.document, event.contentChanges);
    }));
    // Listen for terminal data (best-effort capture)
    context.subscriptions.push(vscode.window.onDidOpenTerminal((terminal) => {
        outputChannel.appendLine(`[Extension] Terminal opened: ${terminal.name}`);
    }));
    // Listen for configuration changes
    context.subscriptions.push(vscode.workspace.onDidChangeConfiguration((event) => {
        if (event.affectsConfiguration('aiGovernance')) {
            outputChannel.appendLine('[Extension] Configuration changed.');
        }
    }));
    // ─── Setup Interaction Callback ─────────────────────────────
    interactionLogger.onInteraction(async (entry) => {
        // Run pattern extraction on each interaction
        await patternEngine.analyzeInteraction(entry);
        // Check if auto-sync should trigger
        if (feedbackUpdater.shouldSync(interactionLogger.totalInteractions)) {
            await feedbackUpdater.syncPatternsToClaudeMd();
        }
    });
    // ─── Register Disposables ───────────────────────────────────
    context.subscriptions.push({ dispose: () => interactionLogger.dispose() }, { dispose: () => promptInterceptor.dispose() }, { dispose: () => outputChannel.dispose() });
    // ─── Auto-Initialization ───────────────────────────────────
    const config = vscode.workspace.getConfiguration('aiGovernance');
    if (config.get('autoInit', true)) {
        await handleInit();
    }
    // Start file monitoring
    interactionLogger.startMonitoring();
    // Start clipboard monitoring for prompt interception
    promptInterceptor.startClipboardMonitoring();
    // Load existing patterns if any
    await patternEngine.loadExistingPatterns();
    outputChannel.appendLine('[Extension] AI Governance extension activated successfully.');
    vscode.window.showInformationMessage('AI Governance & Feedback Loop is active. $(shield)');
}
/**
 * Handle the Initialize command.
 */
async function handleInit() {
    outputChannel.appendLine('[Command] Initializing AI Governance...');
    await vscode.window.withProgress({
        location: vscode.ProgressLocation.Notification,
        title: 'AI Governance',
        cancellable: false,
    }, async (progress) => {
        progress.report({ message: 'Creating governance files...' });
        await fileManager.initializeAll();
        progress.report({ message: 'Scanning repository...' });
        await handleScanRepo();
        progress.report({ message: 'Initialization complete!' });
    });
}
/**
 * Handle the Scan Repository command.
 */
async function handleScanRepo() {
    outputChannel.appendLine('[Command] Scanning repository...');
    await vscode.window.withProgress({
        location: vscode.ProgressLocation.Notification,
        title: 'AI Governance: Scanning repository...',
        cancellable: false,
    }, async (progress) => {
        progress.report({ increment: 0 });
        const scanResult = await repoAnalyzer.scanProject();
        progress.report({ increment: 50, message: 'Enriching claude.md...' });
        await repoAnalyzer.enrichClaudeMd(scanResult);
        progress.report({ increment: 100, message: 'Done!' });
        const langCount = scanResult.languages.size;
        const fwCount = scanResult.frameworks.length;
        vscode.window.showInformationMessage(`AI Governance: Detected ${langCount} languages, ${fwCount} frameworks. claude.md updated.`);
    });
}
/**
 * Handle the Sync Patterns command.
 */
async function handleSyncPatterns() {
    outputChannel.appendLine('[Command] Syncing patterns to claude.md...');
    await feedbackUpdater.syncPatternsToClaudeMd();
}
/**
 * Show a simple dashboard webview with governance status.
 */
async function showDashboard(context) {
    const panel = vscode.window.createWebviewPanel('aiGovernanceDashboard', 'AI Governance Dashboard', vscode.ViewColumn.One, { enableScripts: true });
    const config = vscode.workspace.getConfiguration('aiGovernance');
    const patterns = patternEngine.getHighConfidencePatterns();
    const preferences = patternEngine.getAllPreferences();
    panel.webview.html = getDashboardHtml({
        interactionCount: interactionLogger.totalInteractions,
        patternCount: patterns.length,
        preferenceCount: preferences.length,
        interceptorEnabled: promptInterceptor.enabled,
        loggingEnabled: config.get('enableLogging', true),
        autoSync: config.get('autoUpdateClaudeMd', true),
        syncThreshold: config.get('syncThreshold', 5),
        patterns: patterns.map((p) => ({
            description: p.description,
            confidence: p.confidence,
            occurrences: p.occurrences,
        })),
        preferences: preferences.map((p) => ({
            description: p.description,
            frequency: p.frequency,
        })),
    });
}
/**
 * Generate the dashboard HTML.
 */
function getDashboardHtml(data) {
    const patternRows = data.patterns
        .map((p) => `
    <tr>
      <td>${escapeHtml(p.description)}</td>
      <td><span class="badge badge-${p.confidence}">${p.confidence}</span></td>
      <td>${p.occurrences}</td>
    </tr>`)
        .join('');
    const preferenceRows = data.preferences
        .map((p) => `
    <tr>
      <td>${escapeHtml(p.description)}</td>
      <td>${p.frequency}</td>
    </tr>`)
        .join('');
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AI Governance Dashboard</title>
  <style>
    :root {
      --bg: #1e1e2e;
      --surface: #2a2a3e;
      --text: #cdd6f4;
      --text-dim: #a6adc8;
      --accent: #89b4fa;
      --green: #a6e3a1;
      --yellow: #f9e2af;
      --red: #f38ba8;
      --border: #45475a;
    }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      padding: 24px;
      line-height: 1.6;
    }
    h1 {
      font-size: 1.8rem;
      margin-bottom: 8px;
      background: linear-gradient(135deg, var(--accent), #cba6f7);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .subtitle { color: var(--text-dim); margin-bottom: 24px; }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      margin-bottom: 32px;
    }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 20px;
      text-align: center;
    }
    .card .value {
      font-size: 2.4rem;
      font-weight: 700;
      color: var(--accent);
    }
    .card .label {
      color: var(--text-dim);
      font-size: 0.85rem;
      margin-top: 4px;
    }
    .status-dot {
      display: inline-block;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      margin-right: 6px;
    }
    .status-dot.on { background: var(--green); }
    .status-dot.off { background: var(--red); }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 12px;
    }
    th, td {
      padding: 10px 14px;
      text-align: left;
      border-bottom: 1px solid var(--border);
    }
    th {
      color: var(--text-dim);
      font-weight: 600;
      font-size: 0.8rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .badge {
      padding: 3px 10px;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
    }
    .badge-high { background: rgba(166,227,161,0.15); color: var(--green); }
    .badge-medium { background: rgba(249,226,175,0.15); color: var(--yellow); }
    .badge-low { background: rgba(243,139,168,0.15); color: var(--red); }
    .section { margin-bottom: 32px; }
    .section h2 {
      font-size: 1.2rem;
      margin-bottom: 4px;
    }
    .section p { color: var(--text-dim); font-size: 0.85rem; margin-bottom: 12px; }
    .empty { color: var(--text-dim); font-style: italic; padding: 16px; text-align: center; }
  </style>
</head>
<body>
  <h1>🛡️ AI Governance Dashboard</h1>
  <p class="subtitle">Real-time overview of your AI governance system.</p>

  <div class="grid">
    <div class="card">
      <div class="value">${data.interactionCount}</div>
      <div class="label">Interactions Logged</div>
    </div>
    <div class="card">
      <div class="value">${data.patternCount}</div>
      <div class="label">Patterns Detected</div>
    </div>
    <div class="card">
      <div class="value">${data.preferenceCount}</div>
      <div class="label">Preferences Tracked</div>
    </div>
    <div class="card">
      <div class="value">${data.syncThreshold}</div>
      <div class="label">Sync Threshold</div>
    </div>
  </div>

  <div class="grid">
    <div class="card" style="text-align:left">
      <p><span class="status-dot ${data.interceptorEnabled ? 'on' : 'off'}"></span> Prompt Interceptor: <strong>${data.interceptorEnabled ? 'ON' : 'OFF'}</strong></p>
      <p><span class="status-dot ${data.loggingEnabled ? 'on' : 'off'}"></span> Interaction Logging: <strong>${data.loggingEnabled ? 'ON' : 'OFF'}</strong></p>
      <p><span class="status-dot ${data.autoSync ? 'on' : 'off'}"></span> Auto-Sync: <strong>${data.autoSync ? 'ON' : 'OFF'}</strong></p>
    </div>
  </div>

  <div class="section">
    <h2>Learned Patterns</h2>
    <p>Patterns extracted from AI-generated code and diffs.</p>
    ${patternRows ? `
    <table>
      <thead><tr><th>Pattern</th><th>Confidence</th><th>Occurrences</th></tr></thead>
      <tbody>${patternRows}</tbody>
    </table>` : '<div class="empty">No patterns detected yet. Interact with AI to start learning.</div>'}
  </div>

  <div class="section">
    <h2>Learned Preferences</h2>
    <p>User preferences detected from interaction patterns.</p>
    ${preferenceRows ? `
    <table>
      <thead><tr><th>Preference</th><th>Frequency</th></tr></thead>
      <tbody>${preferenceRows}</tbody>
    </table>` : '<div class="empty">No preferences tracked yet.</div>'}
  </div>
</body>
</html>`;
}
/**
 * Determine if a document should be ignored for interaction logging.
 */
function shouldIgnoreDocument(document, workspaceRoot) {
    const uri = document.uri;
    // Ignore non-file schemes
    if (uri.scheme !== 'file') {
        return true;
    }
    // Ignore output, patterns, and claude.md files (prevent recursive logging)
    const relativePath = vscode.workspace.asRelativePath(uri).toLowerCase();
    const ignorePaths = ['output/output.md', 'ai-feedback/patterns.md', 'claude.md'];
    if (ignorePaths.some((p) => relativePath.endsWith(p))) {
        return true;
    }
    // Ignore common non-code files
    const ignoreExtensions = ['.log', '.lock', '.map', '.min.js', '.min.css'];
    if (ignoreExtensions.some((ext) => relativePath.endsWith(ext))) {
        return true;
    }
    return false;
}
/**
 * Escape HTML special characters.
 */
function escapeHtml(str) {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}
/**
 * Extension deactivation.
 */
function deactivate() {
    if (outputChannel) {
        outputChannel.appendLine('[Extension] AI Governance deactivated.');
    }
}
//# sourceMappingURL=extension.js.map