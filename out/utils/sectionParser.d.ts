/**
 * Section Parser Utility
 * Parses and manipulates markdown sections safely and idempotently.
 */
export interface Section {
    heading: string;
    level: number;
    content: string;
    startIndex: number;
    endIndex: number;
}
/**
 * Parse markdown content into an array of sections by heading.
 */
export declare function parseSections(markdown: string): Section[];
/**
 * Update a specific section's content idempotently.
 * If the section does not exist, it is appended at the end.
 */
export declare function updateSection(markdown: string, heading: string, newContent: string, level?: number): string;
/**
 * Append items to a section without duplicating existing entries.
 */
export declare function appendToSection(markdown: string, heading: string, items: string[], level?: number): string;
/**
 * Extract bullet point items from markdown content.
 */
export declare function extractBulletItems(content: string): string[];
/**
 * Deduplicate items by normalizing whitespace and case.
 */
export declare function deduplicateItems(items: string[]): string[];
/**
 * Check if a section exists in the markdown content.
 */
export declare function hasSection(markdown: string, heading: string, level?: number): boolean;
//# sourceMappingURL=sectionParser.d.ts.map