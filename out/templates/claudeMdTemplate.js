"use strict";
/**
 * claude.md Template
 * Generates the default claude.md content for a workspace.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateClaudeMdTemplate = generateClaudeMdTemplate;
function generateClaudeMdTemplate(options) {
    const techStack = options?.techStack?.length
        ? options.techStack.map((t) => `- ${t}`).join('\n')
        : '- (Auto-detected on repository scan)';
    return `# AI Governance — claude.md

> This file governs AI behavior for this repository. It is automatically generated
> and enriched by the AI Governance extension. Manual edits are preserved.

---

## Role Definition

You are a **Senior Software Engineer** working on this project. You write clean,
maintainable, production-quality code. You follow established project conventions
and prioritize correctness, readability, and performance.

---

## Tech Stack

${techStack}

---

## Coding Standards

- Write self-documenting code with meaningful variable and function names
- Follow the single-responsibility principle
- Keep functions small and focused (< 40 lines preferred)
- Use consistent formatting throughout the codebase
- Add comments only for non-obvious logic — code should be the documentation
- Use early returns to reduce nesting
- Prefer immutability where practical

---

## Do's

- ✅ Follow existing project patterns and conventions
- ✅ Write comprehensive error handling
- ✅ Include input validation for public APIs
- ✅ Use typed interfaces and avoid \`any\`
- ✅ Write unit tests for new functionality
- ✅ Handle edge cases explicitly
- ✅ Use dependency injection where appropriate
- ✅ Log meaningful messages at appropriate levels

---

## Don'ts

- ❌ Don't use magic numbers — use named constants
- ❌ Don't ignore errors or use empty catch blocks
- ❌ Don't hardcode configuration values
- ❌ Don't leave TODO/FIXME without a tracking ticket
- ❌ Don't introduce unnecessary dependencies
- ❌ Don't break the existing public API without versioning
- ❌ Don't commit commented-out code

---

## Output Expectations

- Code must compile without errors
- All existing tests must continue to pass
- New code should include at minimum unit tests
- Explanations should be concise and relevant
- Suggest alternative approaches when trade-offs exist

---

## Testing Rules

- Write tests alongside implementation code
- Cover happy path, edge cases, and error scenarios
- Mock external dependencies
- Aim for > 80% code coverage on new code
- Use descriptive test names that explain the scenario

---

## Performance Constraints

- Avoid unnecessary allocations in hot paths
- Prefer streaming over buffering for large data
- Use pagination for list operations
- Profile before optimizing — avoid premature optimization

---

## Security Constraints

- Never log sensitive data (passwords, tokens, PII)
- Validate and sanitize all external input
- Use parameterized queries — never string concatenation for SQL
- Follow the principle of least privilege
- Keep dependencies up to date for security patches

---

## Version History

- v1.0 — Initial generation by AI Governance extension

`;
}
//# sourceMappingURL=claudeMdTemplate.js.map