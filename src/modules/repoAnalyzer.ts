/**
 * RepoAnalyzer Module
 * Scans the workspace to detect languages, frameworks, architecture patterns,
 * and enriches claude.md with project context.
 */

import * as vscode from 'vscode';
import * as path from 'path';
import { FileManager } from './fileManager';
import { updateSection, hasSection } from '../utils/sectionParser';

/** Extension-to-language mapping. */
const EXTENSION_MAP: Record<string, string> = {
  '.ts': 'TypeScript', '.tsx': 'TypeScript (React)',
  '.js': 'JavaScript', '.jsx': 'JavaScript (React)',
  '.py': 'Python', '.java': 'Java',
  '.cs': 'C#', '.cpp': 'C++', '.c': 'C',
  '.go': 'Go', '.rs': 'Rust', '.rb': 'Ruby',
  '.php': 'PHP', '.swift': 'Swift', '.kt': 'Kotlin',
  '.scala': 'Scala', '.dart': 'Dart',
  '.vue': 'Vue', '.svelte': 'Svelte',
  '.html': 'HTML', '.css': 'CSS', '.scss': 'SCSS',
  '.sql': 'SQL', '.sh': 'Shell', '.ps1': 'PowerShell',
};

/** Known framework indicators in package files. */
const FRAMEWORK_INDICATORS: Record<string, { file: string; keys: string[] }[]> = {
  'Express.js':    [{ file: 'package.json', keys: ['express'] }],
  'Next.js':       [{ file: 'package.json', keys: ['next'] }],
  'React':         [{ file: 'package.json', keys: ['react'] }],
  'Angular':       [{ file: 'package.json', keys: ['@angular/core'] }],
  'Vue.js':        [{ file: 'package.json', keys: ['vue'] }],
  'Svelte':        [{ file: 'package.json', keys: ['svelte'] }],
  'NestJS':        [{ file: 'package.json', keys: ['@nestjs/core'] }],
  'Fastify':       [{ file: 'package.json', keys: ['fastify'] }],
  'Django':        [{ file: 'requirements.txt', keys: ['django', 'Django'] }],
  'Flask':         [{ file: 'requirements.txt', keys: ['flask', 'Flask'] }],
  'FastAPI':       [{ file: 'requirements.txt', keys: ['fastapi'] }],
  'Spring Boot':   [{ file: 'pom.xml', keys: ['spring-boot'] }, { file: 'build.gradle', keys: ['spring-boot'] }],
  '.NET':          [{ file: '*.csproj', keys: ['Microsoft.NET'] }],
  'Gin (Go)':      [{ file: 'go.mod', keys: ['gin-gonic'] }],
};

/** Architecture pattern indicators based on directory names. */
const ARCHITECTURE_PATTERNS: Record<string, string[]> = {
  'MVC (Model-View-Controller)':     ['controllers', 'models', 'views'],
  'Layered Architecture':            ['services', 'repositories', 'entities', 'dtos'],
  'Clean Architecture':              ['domain', 'application', 'infrastructure', 'presentation'],
  'MVVM':                            ['viewmodels', 'models', 'views'],
  'Hexagonal Architecture':          ['ports', 'adapters', 'domain'],
  'Microservices':                   ['services', 'gateway', 'shared'],
  'Feature-based':                   ['features', 'modules'],
  'Component-based':                 ['components', 'containers', 'hooks'],
};

export interface ScanResult {
  languages: Map<string, number>;
  frameworks: string[];
  architecturePatterns: string[];
  folderStructure: string[];
  codingPatterns: string[];
}

export class RepoAnalyzer {
  private fileManager: FileManager;
  private outputChannel: vscode.OutputChannel;
  private workspaceRoot: string;

  constructor(
    workspaceRoot: string,
    fileManager: FileManager,
    outputChannel: vscode.OutputChannel
  ) {
    this.workspaceRoot = workspaceRoot;
    this.fileManager = fileManager;
    this.outputChannel = outputChannel;
  }

  /**
   * Perform a full project scan.
   */
  async scanProject(): Promise<ScanResult> {
    this.outputChannel.appendLine('[RepoAnalyzer] Starting project scan...');

    const result: ScanResult = {
      languages: new Map<string, number>(),
      frameworks: [],
      architecturePatterns: [],
      folderStructure: [],
      codingPatterns: [],
    };

    // Scan files
    const files = await vscode.workspace.findFiles(
      '**/*',
      '{**/node_modules/**,**/.git/**,**/dist/**,**/out/**,**/build/**,**/.vscode/**,**/vendor/**,**/__pycache__/**,**/venv/**}'
    );

    // Detect languages
    for (const file of files) {
      const ext = path.extname(file.fsPath).toLowerCase();
      if (EXTENSION_MAP[ext]) {
        const lang = EXTENSION_MAP[ext];
        result.languages.set(lang, (result.languages.get(lang) || 0) + 1);
      }
    }

    // Detect frameworks
    result.frameworks = await this.detectFrameworks();

    // Detect architecture patterns
    result.architecturePatterns = await this.detectArchitecture(files);

    // Detect folder structure
    result.folderStructure = await this.detectFolderStructure();

    // Detect coding patterns
    result.codingPatterns = await this.detectCodingPatterns(files);

    this.outputChannel.appendLine(
      `[RepoAnalyzer] Scan complete: ${result.languages.size} languages, ` +
      `${result.frameworks.length} frameworks, ${result.architecturePatterns.length} patterns.`
    );

    return result;
  }

  /**
   * Enrich claude.md with scan results (idempotent).
   */
  async enrichClaudeMd(scanResult: ScanResult): Promise<void> {
    this.outputChannel.appendLine('[RepoAnalyzer] Enriching claude.md with project context...');

    let content = await this.fileManager.readFile(this.fileManager.claudeMdPath);

    // Build Project Context section
    const languageLines = Array.from(scanResult.languages.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([lang, count]) => `- **${lang}**: ${count} files`)
      .join('\n');

    const frameworkLines = scanResult.frameworks.length
      ? scanResult.frameworks.map((f) => `- ${f}`).join('\n')
      : '- No specific frameworks detected';

    const folderLines = scanResult.folderStructure.length
      ? scanResult.folderStructure.map((f) => `- \`${f}/\``).join('\n')
      : '- Standard project structure';

    const projectContext = `### Languages Detected\n${languageLines}\n\n### Frameworks\n${frameworkLines}\n\n### Folder Structure\n${folderLines}`;

    content = updateSection(content, 'Project Context', projectContext);

    // Build Observed Patterns section
    if (scanResult.architecturePatterns.length > 0) {
      const archLines = scanResult.architecturePatterns.map((p) => `- ${p}`).join('\n');
      const observedPatterns = `### Architecture\n${archLines}`;
      content = updateSection(content, 'Observed Patterns', observedPatterns);
    }

    // Build Inferred Standards section
    if (scanResult.codingPatterns.length > 0) {
      const codingLines = scanResult.codingPatterns.map((p) => `- ${p}`).join('\n');
      content = updateSection(content, 'Inferred Standards', codingLines);
    }

    // Update Tech Stack section
    const techStackItems = [
      ...scanResult.frameworks,
      ...Array.from(scanResult.languages.keys()).slice(0, 5),
    ];
    if (techStackItems.length > 0) {
      const techStackContent = techStackItems.map((t) => `- ${t}`).join('\n');
      content = updateSection(content, 'Tech Stack', techStackContent);
    }

    await this.fileManager.writeFile(this.fileManager.claudeMdPath, content);
    this.outputChannel.appendLine('[RepoAnalyzer] claude.md enrichment complete.');
  }

  /**
   * Detect frameworks by checking dependency files.
   */
  private async detectFrameworks(): Promise<string[]> {
    const detected: string[] = [];

    for (const [framework, indicators] of Object.entries(FRAMEWORK_INDICATORS)) {
      for (const indicator of indicators) {
        try {
          const files = await vscode.workspace.findFiles(indicator.file, '**/node_modules/**', 1);
          if (files.length > 0) {
            const content = await this.fileManager.readFile(files[0].fsPath);
            if (indicator.keys.some((key) => content.includes(key))) {
              detected.push(framework);
              break;
            }
          }
        } catch {
          // File not found — skip
        }
      }
    }

    return detected;
  }

  /**
   * Detect architecture patterns from directory structure.
   */
  private async detectArchitecture(files: vscode.Uri[]): Promise<string[]> {
    const dirNames = new Set<string>();

    for (const file of files) {
      const relative = path.relative(this.workspaceRoot, file.fsPath);
      const parts = relative.split(path.sep);
      for (const part of parts) {
        dirNames.add(part.toLowerCase());
      }
    }

    const detected: string[] = [];

    for (const [pattern, indicators] of Object.entries(ARCHITECTURE_PATTERNS)) {
      const matchCount = indicators.filter((ind) => dirNames.has(ind.toLowerCase())).length;
      const threshold = Math.ceil(indicators.length * 0.6);
      if (matchCount >= threshold) {
        detected.push(pattern);
      }
    }

    return detected;
  }

  /**
   * Get top-level folder structure.
   */
  private async detectFolderStructure(): Promise<string[]> {
    const rootUri = vscode.Uri.file(this.workspaceRoot);
    const entries = await vscode.workspace.fs.readDirectory(rootUri);

    const ignoreDirs = new Set([
      'node_modules', '.git', 'dist', 'out', 'build', '.vscode',
      '__pycache__', 'venv', '.idea', '.vs', 'vendor', 'coverage',
    ]);

    return entries
      .filter(([name, type]) => type === vscode.FileType.Directory && !ignoreDirs.has(name) && !name.startsWith('.'))
      .map(([name]) => name)
      .sort();
  }

  /**
   * Detect coding patterns from sampled files.
   */
  private async detectCodingPatterns(files: vscode.Uri[]): Promise<string[]> {
    const patterns: string[] = [];
    const sampleSize = Math.min(files.length, 30);
    const sampledFiles = files
      .filter((f) => {
        const ext = path.extname(f.fsPath).toLowerCase();
        return ['.ts', '.js', '.py', '.java', '.cs', '.go', '.rs'].includes(ext);
      })
      .slice(0, sampleSize);

    let usesTypeScript = false;
    let usesAsyncAwait = false;
    let usesPromises = false;
    let usesTryCatch = false;
    let usesDecorators = false;
    let usesJSDoc = false;
    let usesESModules = false;
    let usesCommonJS = false;

    for (const file of sampledFiles) {
      try {
        const content = await this.fileManager.readFile(file.fsPath);

        if (content.includes(': string') || content.includes(': number') || content.includes('interface ')) {
          usesTypeScript = true;
        }
        if (content.includes('async ') && content.includes('await ')) {
          usesAsyncAwait = true;
        }
        if (content.includes('.then(') || content.includes('new Promise')) {
          usesPromises = true;
        }
        if (content.includes('try {') || content.includes('try:')) {
          usesTryCatch = true;
        }
        if (content.includes('@') && (content.includes('Decorator') || content.includes('@Injectable') || content.includes('@Component'))) {
          usesDecorators = true;
        }
        if (content.includes('/**') && content.includes('*/')) {
          usesJSDoc = true;
        }
        if (content.includes('import ') && content.includes(' from ')) {
          usesESModules = true;
        }
        if (content.includes('require(') || content.includes('module.exports')) {
          usesCommonJS = true;
        }
      } catch {
        // Skip unreadable files
      }
    }

    if (usesTypeScript) {patterns.push('Uses TypeScript with strict typing');}
    if (usesAsyncAwait) {patterns.push('Async/await pattern for asynchronous operations');}
    if (usesPromises) {patterns.push('Promise-based asynchronous patterns');}
    if (usesTryCatch) {patterns.push('Try/catch error handling');}
    if (usesDecorators) {patterns.push('Decorator pattern usage');}
    if (usesJSDoc) {patterns.push('JSDoc/block comments for documentation');}
    if (usesESModules) {patterns.push('ES Module import/export syntax');}
    if (usesCommonJS) {patterns.push('CommonJS module system');}

    return patterns;
  }
}
