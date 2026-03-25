/**
 * patterns.md Template
 * Header template for the pattern extraction file.
 */

export function generatePatternsMdTemplate(): string {
  return `# AI Feedback — Learned Patterns & Preferences

> This file is automatically maintained by the AI Governance extension.
> Patterns are extracted from AI interactions and code analysis.
> High-confidence patterns are synced into claude.md periodically.

---

## Learned Patterns

_(Patterns will be extracted automatically as AI interactions occur.)_

## Learned Preferences

_(Preferences will be tracked based on accepted/rejected suggestions.)_

## Pattern Confidence Log

| Pattern | Occurrences | Confidence | First Seen | Last Seen |
|---------|-------------|------------|------------|-----------|

`;
}
