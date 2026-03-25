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
export function parseSections(markdown: string): Section[] {
  const lines = markdown.split('\n');
  const sections: Section[] = [];
  let currentSection: Section | null = null;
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
    } else if (currentSection) {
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
export function updateSection(
  markdown: string,
  heading: string,
  newContent: string,
  level: number = 2
): string {
  const prefix = '#'.repeat(level);
  const sectionRegex = new RegExp(
    `(^${prefix}\\s+${escapeRegex(heading)}\\s*\\n)([\\s\\S]*?)(?=^#{1,${level}}\\s|$(?!\\n))`,
    'm'
  );

  const match = markdown.match(sectionRegex);

  if (match) {
    const sectionHeader = match[1];
    return markdown.replace(sectionRegex, `${sectionHeader}${newContent}\n\n`);
  } else {
    const trimmed = markdown.trimEnd();
    return `${trimmed}\n\n${prefix} ${heading}\n${newContent}\n`;
  }
}

/**
 * Append items to a section without duplicating existing entries.
 */
export function appendToSection(
  markdown: string,
  heading: string,
  items: string[],
  level: number = 2
): string {
  const sections = parseSections(markdown);
  const section = sections.find(
    (s) => s.heading.toLowerCase() === heading.toLowerCase() && s.level === level
  );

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
export function extractBulletItems(content: string): string[] {
  const lines = content.split('\n');
  return lines
    .filter((line) => /^\s*[-*+]\s+/.test(line))
    .map((line) => line.replace(/^\s*[-*+]\s+/, '').trim());
}

/**
 * Deduplicate items by normalizing whitespace and case.
 */
export function deduplicateItems(items: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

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
export function hasSection(markdown: string, heading: string, level: number = 2): boolean {
  const prefix = '#'.repeat(level);
  const regex = new RegExp(`^${prefix}\\s+${escapeRegex(heading)}\\s*$`, 'm');
  return regex.test(markdown);
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
