# AI Governance & Feedback Loop — VS Code Extension

A production-ready VS Code extension that creates a **self-improving development environment** where AI behavior is governed by a `claude.md` file, all interactions are logged, patterns are extracted and reused, and output quality continuously improves.

> Works with **VS Code**, **Antigravity IDE**, and any VS Code-compatible environment.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| **Auto Init** | Automatically creates `claude.md` with structured governance sections on workspace load |
| **Repository Scanning** | Detects languages, frameworks, architecture patterns, and enriches `claude.md` |
| **Interaction Logging** | Captures every AI interaction with timestamps, prompts, responses, and affected files |
| **Pattern Extraction** | Learns architecture decisions, naming conventions, error handling patterns from code |
| **Confidence Scoring** | Tracks pattern frequency and assigns low/medium/high confidence levels |
| **Auto Feedback** | Periodically syncs high-confidence patterns back into `claude.md` |
| **Prompt Interception** | Prepends governance instructions to AI prompts (toggleable) |
| **Git Integration** | Analyzes git diffs for diff-based pattern extraction |
| **Dashboard** | Visual overview of governance status, patterns, and preferences |

---

## 📦 Installation

### From Source

```bash
# Clone and install dependencies
cd ai-governance-ext
npm install

# Compile
npm run compile

# Package as VSIX
npx -y @vscode/vsce package --skip-license

# Install in VS Code
# Extensions → ⋯ → Install from VSIX → select ai-governance-1.0.0.vsix
```

### Development

```bash
npm run watch     # Watch mode for development
```

Press `F5` in VS Code to launch the Extension Development Host.

---

## 🚀 Commands

| Command | Description |
|---------|-------------|
| `AI Governance: Initialize claude.md` | Create governance files and scan repository |
| `AI Governance: Scan Repository` | Re-scan project and update claude.md context |
| `AI Governance: Sync Patterns to claude.md` | Manually trigger pattern sync |
| `AI Governance: Toggle Prompt Interceptor` | Toggle prompt augmentation ON/OFF |
| `AI Governance: View Dashboard` | Open the governance dashboard |

---

## ⚙️ Settings

All settings are under `aiGovernance.*` in VS Code Settings:

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `autoInit` | boolean | `true` | Auto-generate claude.md on workspace load |
| `enableLogging` | boolean | `true` | Enable AI interaction logging |
| `enablePatternExtraction` | boolean | `true` | Enable pattern extraction engine |
| `autoUpdateClaudeMd` | boolean | `true` | Auto-sync patterns to claude.md |
| `syncThreshold` | number | `5` | Interactions before auto-sync |
| `outputFolder` | string | `"Output"` | Custom output folder path |
| `feedbackFolder` | string | `"ai-feedback"` | Custom feedback folder path |
| `enablePromptInterceptor` | boolean | `true` | Enable prompt augmentation |

---

## 📁 Generated Files

```
your-project/
├── claude.md                      # AI governance rules
├── Output/
│   └── Output.md                  # AI interaction logs
└── ai-feedback/
    └── patterns.md                # Extracted patterns & preferences
```

### claude.md Structure

```markdown
# AI Governance — claude.md
## Role Definition
## Tech Stack
## Coding Standards
## Do's
## Don'ts
## Output Expectations
## Testing Rules
## Performance Constraints
## Security Constraints
## Project Context          ← auto-enriched
## Observed Patterns        ← auto-enriched
## Inferred Standards       ← auto-enriched
## Learned Patterns         ← auto-synced from feedback
## Learned Preferences      ← auto-synced from feedback
## Version History          ← auto-maintained
```

---

## 🏗️ Architecture

```
src/
├── extension.ts              # Entry point & orchestration
├── modules/
│   ├── fileManager.ts        # File I/O for governance files
│   ├── repoAnalyzer.ts       # Project scanning & context enrichment
│   ├── interactionLogger.ts  # AI interaction capture
│   ├── patternEngine.ts      # Pattern extraction & confidence scoring
│   ├── feedbackUpdater.ts    # Safe claude.md updates
│   └── promptInterceptor.ts  # Prompt augmentation & status bar
├── templates/
│   ├── claudeMdTemplate.ts   # claude.md default template
│   ├── outputMdTemplate.ts   # Output.md header template
│   └── patternsMdTemplate.ts # patterns.md header template
└── utils/
    ├── sectionParser.ts      # Markdown section parsing & manipulation
    └── gitHelper.ts          # Git diff integration
```

---

## 🔄 How the Feedback Loop Works

```
┌─────────────┐    ┌──────────────┐    ┌────────────────┐
│ AI Prompt    │───▶│ Interceptor  │───▶│ AI + claude.md │
│ (User)       │    │ (Augments)   │    │ (Governed)     │
└─────────────┘    └──────────────┘    └───────┬────────┘
                                               │
                                               ▼
┌─────────────┐    ┌──────────────┐    ┌────────────────┐
│ claude.md   │◀───│ Feedback     │◀───│ Pattern Engine │
│ (Updated)   │    │ Updater      │    │ (Extracts)     │
└─────────────┘    └──────────────┘    └───────┬────────┘
                                               │
                                               ▼
                                       ┌────────────────┐
                                       │ Output.md      │
                                       │ patterns.md    │
                                       │ (Logged)       │
                                       └────────────────┘
```

1. User sends an AI prompt → Interceptor augments it with claude.md context
2. AI generates code governed by claude.md rules
3. Interaction is logged to Output.md
4. Pattern Engine extracts patterns from the generated code and diffs
5. High-confidence patterns are synced back into claude.md
6. Next AI interaction benefits from improved governance

---

## 📄 License

MIT
