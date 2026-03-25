"use strict";
/**
 * Section Parser Utility
 * Parses and manipulates markdown sections safely and idempotently.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseSections = parseSections;
exports.updateSection = updateSection;
exports.appendToSection = appendToSection;
exports.extractBulletItems = extractBulletItems;
exports.deduplicateItems = deduplicateItems;
exports.hasSection = hasSection;
/**
 * Parse markdown content into an array of sections by heading.
 */
function parseSections(markdown) {
    const lines = markdown.split('\n');
    const sections = [];
    let currentSection = null;
    let currentLineIndex = 0;
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);
        if (headingMatch) {
            if (currentSection) {
                currentSection.endIndex = currentLineIndex - 1;
                currentSection.content = currentSection.content.trimEnd();
                sections.push(currentSection);
            }
            currentSection = {
                heading: headingMatch[2].trim(),
                level: headingMatch[1].length,
                content: '',
                startIndex: currentLineIndex,
                endIndex: currentLineIndex,
            };
        }
        else if (currentSection) {
            currentSection.content += line + '\n';
        }
        currentLineIndex += line.length + 1;
    }
    if (currentSection) {
        currentSection.endIndex = markdown.length;
        currentSection.content = currentSection.content.trimEnd();
        sections.push(currentSection);
    }
    return sections;
}
/**
 * Update a specific section's content idempotently.
 * If the section does not exist, it is appended at the end.
 */
function updateSection(markdown, heading, newContent, level = 2) {
    const prefix = '#'.repeat(level);
    const sectionRegex = new RegExp(`(^${prefix}\\s+${escapeRegex(heading)}\\s*\\n)([\\s\\S]*?)(?=^#{1,${level}}\\s|$(?!\\n))`, 'm');
    const match = markdown.match(sectionRegex);
    if (match) {
        const sectionHeader = match[1];
        return markdown.replace(sectionRegex, `${sectionHeader}${newContent}\n\n`);
    }
    else {
        const trimmed = markdown.trimEnd();
        return `${trimmed}\n\n${prefix} ${heading}\n${newContent}\n`;
    }
}
/**
 * Append items to a section without duplicating existing entries.
 */
function appendToSection(markdown, heading, items, level = 2) {
    const sections = parseSections(markdown);
    const section = sections.find((s) => s.heading.toLowerCase() === heading.toLowerCase() && s.level === level);
    const existingItems = section
        ? extractBulletItems(section.content)
        : [];
    const newItems = deduplicateItems([...existingItems, ...items]);
    const newContent = newItems.map((item) => `- ${item}`).join('\n');
    return updateSection(markdown, heading, newContent, level);
}
/**
 * Extract bullet point items from markdown content.
 */
function extractBulletItems(content) {
    const lines = content.split('\n');
    return lines
        .filter((line) => /^\s*[-*+]\s+/.test(line))
        .map((line) => line.replace(/^\s*[-*+]\s+/, '').trim());
}
/**
 * Deduplicate items by normalizing whitespace and case.
 */
function deduplicateItems(items) {
    const seen = new Set();
    const result = [];
    for (const item of items) {
        const normalized = item.toLowerCase().replace(/\s+/g, ' ').trim();
        if (normalized && !seen.has(normalized)) {
            seen.add(normalized);
            result.push(item.trim());
        }
    }
    return result;
}
/**
 * Check if a section exists in the markdown content.
 */
function hasSection(markdown, heading, level = 2) {
    const prefix = '#'.repeat(level);
    const regex = new RegExp(`^${prefix}\\s+${escapeRegex(heading)}\\s*$`, 'm');
    return regex.test(markdown);
}
function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
//# sourceMappingURL=sectionParser.js.map