"use strict";
/**
 * patterns.md Template
 * Header template for the pattern extraction file.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.generatePatternsMdTemplate = generatePatternsMdTemplate;
function generatePatternsMdTemplate() {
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
//# sourceMappingURL=patternsMdTemplate.js.map