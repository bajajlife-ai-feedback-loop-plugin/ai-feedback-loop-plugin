# AI Governance & Feedback Loop — VS Code Extension

Build a production-ready VS Code/Antigravity-compatible extension that creates a self-improving development environment governed by a `claude.md` file, with AI interaction logging, pattern extraction, and automatic feedback loops.

## Proposed Changes

The extension will be created in `C:\Users\mayur\.gemini\antigravity\scratch\ai-governance-ext`.

---

### Project Scaffolding

#### [NEW] [package.json](file:///C:/Users/mayur/.gemini/antigravity/scratch/ai-governance-ext/package.json)
- Extension manifest with `onStartupFinished` activation event
- Commands: `aiGovernance.init`, `aiGovernance.scanRepo`, `aiGovernance.syncPatterns`, `aiGovernance.toggleInterceptor`
- Configuration schema under `contributes.configuration` for all toggles and paths
- Build scripts (`compile`, `watch`, `package`)

#### [NEW] [tsconfig.json](file:///C:/Users/mayur/.gemini/antigravity/scratch/ai-governance-ext/tsconfig.json)
- TypeScript strict mode, ES2020 target, CommonJS module for VS Code

#### [NEW] [.vscodeignore](file:///C:/Users/mayur/.gemini/antigravity/scratch/ai-governance-ext/.vscodeignore)
- Exclude source files and dev dependencies from packaged extension

---

### Extension Entry Point

#### [NEW] [src/extension.ts](file:///C:/Users/mayur/.gemini/antigravity/scratch/ai-governance-ext/src/extension.ts)
- `activate()`: Initialize all modules, register commands, set up document listeners
- `deactivate()`: Clean up resources
- On activation: check for `claude.md`, offer creation if missing, trigger repo scan

---

### Module 1 — FileManager

#### [NEW] [src/modules/fileManager.ts](file:///C:/Users/mayur/.gemini/antigravity/scratch/ai-governance-ext/src/modules/fileManager.ts)
- `ensureClaudeMd()` — Check if `claude.md` exists, generate from template if not, prompt user for confirmation
- `ensureOutputDir()` — Create `/Output/Output.md` if not present
- `ensurePatternsDir()` — Create `/ai-feedback/patterns.md` if not present
- `readFile()` / `appendToFile()` / `updateSection()` — Safe file I/O utilities
- `updateSection()` uses regex to find `## Section` boundaries and replace/insert content without duplication

---

### Module 2 — RepoAnalyzer

#### [NEW] [src/modules/repoAnalyzer.ts](file:///C:/Users/mayur/.gemini/antigravity/scratch/ai-governance-ext/src/modules/repoAnalyzer.ts)
- `scanProject()` — Recursively read workspace files (respecting `.gitignore` via glob exclusion)
- Detect:
  - **Languages** — by file extension frequency
  - **Frameworks** — by parsing `package.json`, `requirements.txt`, `build.gradle`, `pom.xml`, `go.mod`, `Cargo.toml`, etc.
  - **Architecture patterns** — by folder naming conventions (e.g., `controllers/`, `models/`, `services/`, `views/`)
  - **Coding patterns** — top-level structural observations
- `enrichClaudeMd()` — Append/update `## Project Context`, `## Observed Patterns`, `## Inferred Standards` sections idempotently

---

### Module 3 — InteractionLogger

#### [NEW] [src/modules/interactionLogger.ts](file:///C:/Users/mayur/.gemini/antigravity/scratch/ai-governance-ext/src/modules/interactionLogger.ts)
- `logInteraction(prompt, response, filesChanged)` — Append structured entry to `Output/Output.md`
- Entry format: `## [ISO Timestamp]` → `### Prompt` → `### Output` → `### Files Changed`
- Uses append-only writes (no full file rewrites)
- Listens for workspace file changes to detect impacted files
- Captures interactions via document change listeners and terminal output monitors

---

### Module 4 — PatternEngine

#### [NEW] [src/modules/patternEngine.ts](file:///C:/Users/mayur/.gemini/antigravity/scratch/ai-governance-ext/src/modules/patternEngine.ts)
- `extractPatterns(codeContent, diff?)` — Analyze code for:
  - Architecture decisions (service/controller patterns, DI usage)
  - Code structure (module organization, export patterns)
  - Naming conventions (camelCase, PascalCase, snake_case detection)
  - Error handling patterns (try/catch, Result types, error boundaries)
- `extractPreferences(interactions[])` — Track repeated patterns across interactions
- `updatePatternsFile()` — Append to `ai-feedback/patterns.md` with deduplication
- **Confidence scoring**: Track pattern frequency, assign confidence levels (low/medium/high)
- **Git integration**: Use `git diff` to analyze changes when git is available

---

### Module 5 — FeedbackUpdater

#### [NEW] [src/modules/feedbackUpdater.ts](file:///C:/Users/mayur/.gemini/antigravity/scratch/ai-governance-ext/src/modules/feedbackUpdater.ts)
- `syncPatternsToClaudeMd()` — Read `patterns.md`, merge high-confidence patterns into `claude.md`
- Updates `## Learned Patterns` and `## Learned Preferences` sections
- Deduplication via normalized string comparison
- Version tracking: append `## Version History` entry with timestamp on each update
- Triggered after every N interactions (configurable, default 5) or on-demand via command

---

### Module 6 — PromptInterceptor

#### [NEW] [src/modules/promptInterceptor.ts](file:///C:/Users/mayur/.gemini/antigravity/scratch/ai-governance-ext/src/modules/promptInterceptor.ts)
- Prepend governance instruction to AI prompts: `"Follow claude.md as the governing instruction for this repository."`
- Toggleable via settings and command
- Monitors clipboard and terminal for prompt-like content
- Status bar indicator showing interceptor state (ON/OFF)

---

### Configuration & Settings

Settings are defined in `package.json` under `contributes.configuration`:

| Setting | Type | Default | Description |
|---|---|---|---|
| `aiGovernance.autoInit` | boolean | `true` | Auto-generate claude.md on workspace load |
| `aiGovernance.enableLogging` | boolean | `true` | Enable AI interaction logging |
| `aiGovernance.enablePatternExtraction` | boolean | `true` | Enable pattern extraction engine |
| `aiGovernance.autoUpdateClaudeMd` | boolean | `true` | Auto-sync patterns to claude.md |
| `aiGovernance.syncThreshold` | number | `5` | Number of interactions before auto-sync |
| `aiGovernance.outputFolder` | string | `"Output"` | Custom output folder path |
| `aiGovernance.feedbackFolder` | string | `"ai-feedback"` | Custom feedback folder path |
| `aiGovernance.enablePromptInterceptor` | boolean | `true` | Enable prompt augmentation |

---

### Templates & Samples

#### [NEW] [src/templates/claudeMdTemplate.ts](file:///C:/Users/mayur/.gemini/antigravity/scratch/ai-governance-ext/src/templates/claudeMdTemplate.ts)
- Structured template with all required sections as a TypeScript string export

#### [NEW] [src/templates/outputMdTemplate.ts](file:///C:/Users/mayur/.gemini/antigravity/scratch/ai-governance-ext/src/templates/outputMdTemplate.ts)
- Header template for Output.md

#### [NEW] [src/templates/patternsMdTemplate.ts](file:///C:/Users/mayur/.gemini/antigravity/scratch/ai-governance-ext/src/templates/patternsMdTemplate.ts)
- Header template for patterns.md

---

### Utilities

#### [NEW] [src/utils/sectionParser.ts](file:///C:/Users/mayur/.gemini/antigravity/scratch/ai-governance-ext/src/utils/sectionParser.ts)
- `parseSections(markdown)` — Parse markdown into section map by heading
- `updateSection(content, heading, newContent)` — Replace section content idempotently
- `appendToSection(content, heading, items)` — Append items with dedup
- `deduplicateItems(items)` — Normalize and remove duplicate bullet points

#### [NEW] [src/utils/gitHelper.ts](file:///C:/Users/mayur/.gemini/antigravity/scratch/ai-governance-ext/src/utils/gitHelper.ts)
- `getRecentDiffs()` — Execute `git diff` and return parsed output
- `isGitRepo()` — Check if workspace is a git repository

---

### Documentation

#### [NEW] [README.md](file:///C:/Users/mayur/.gemini/antigravity/scratch/ai-governance-ext/README.md)
- Features overview, installation, configuration, usage, and architecture diagram

---

## Verification Plan

### Automated Tests

1. **TypeScript Compilation** — Run `npx tsc --noEmit` to verify all code compiles without errors
   ```
   cd C:\Users\mayur\.gemini\antigravity\scratch\ai-governance-ext
   npm install
   npx tsc --noEmit
   ```

2. **VSIX Packaging** — Verify the extension can be packaged successfully
   ```
   cd C:\Users\mayur\.gemini\antigravity\scratch\ai-governance-ext
   npx -y @vscode/vsce package --skip-license
   ```

### Manual Verification

1. **Install the packaged `.vsix`** file in VS Code via `Extensions → Install from VSIX...`
2. **Open any project folder** — verify `claude.md` is auto-generated and a confirmation prompt appears
3. **Run command** `AI Governance: Scan Repository` — verify `claude.md` is enriched with Project Context
4. **Check Output folder** — verify `Output/Output.md` exists with header
5. **Check ai-feedback folder** — verify `ai-feedback/patterns.md` exists
6. **Check status bar** — verify interceptor toggle icon is visible
7. **Open Settings** → search `AI Governance` → verify all 8 settings are visible and functional
