import fs from 'node:fs';
import path from 'node:path';

export interface MarkdownEntry {
  data: Record<string, unknown>;
  content: string;
}

function parseYamlValue(value: string, filePath: string, lineNumber: number): unknown {
  const trimmed = value.trim();
  if (trimmed === '') return undefined;

  if (trimmed.startsWith("'") && trimmed.endsWith("'")) {
    return trimmed.slice(1, -1).replace(/''/g, "'");
  }

  try {
    return JSON.parse(trimmed);
  } catch {
    if (trimmed === 'true') return true;
    if (trimmed === 'false') return false;
    if (trimmed === 'null') return null;
    if (/^[\[{]/.test(trimmed)) {
      throw new Error(`Invalid JSON-style YAML value on line ${lineNumber} in "${filePath}".`);
    }
    return trimmed;
  }
}

export function parseMarkdownEntry(source: string, filePath: string): MarkdownEntry {
  const normalized = source.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    throw new Error(`Missing YAML frontmatter in "${filePath}".`);
  }

  const closingMarker = normalized.indexOf('\n---\n', 4);
  if (closingMarker < 0) {
    throw new Error(`Unclosed YAML frontmatter in "${filePath}".`);
  }

  const data: Record<string, unknown> = {};
  let currentArray: string | null = null;
  const frontmatter = normalized.slice(4, closingMarker);

  for (const [index, line] of frontmatter.split('\n').entries()) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue;

    const arrayItem = /^\s+-\s+(.*)$/.exec(line);
    if (arrayItem) {
      if (!currentArray) {
        throw new Error(`Unexpected list item on line ${index + 2} in "${filePath}".`);
      }
      const value = parseYamlValue(arrayItem[1], filePath, index + 2);
      if (typeof value !== 'string') {
        throw new Error(`Expected a string list item on line ${index + 2} in "${filePath}".`);
      }
      (data[currentArray] as string[]).push(value);
      continue;
    }

    const property = /^([A-Za-z][\w-]*):(?:\s+(.*))?$/.exec(line);
    if (!property) {
      throw new Error(`Invalid YAML frontmatter on line ${index + 2} in "${filePath}".`);
    }

    const [, key, rawValue = ''] = property;
    if (Object.hasOwn(data, key)) {
      throw new Error(`Duplicate frontmatter field "${key}" in "${filePath}".`);
    }

    const value = parseYamlValue(rawValue, filePath, index + 2);
    if (value === undefined) {
      data[key] = [];
      currentArray = key;
    } else {
      data[key] = value;
      currentArray = null;
    }
  }

  return {
    data,
    content: normalized.slice(closingMarker + '\n---\n'.length).trim(),
  };
}

export function readMarkdownCollection<T>(
  directory: string,
  validate: (entry: MarkdownEntry, filePath: string) => T,
): T[] {
  const absoluteDirectory = path.join(process.cwd(), directory);
  const files = fs
    .readdirSync(absoluteDirectory)
    .filter((file) => file.endsWith('.md'))
    .sort((a, b) => a.localeCompare(b));

  const entries = files.map((file) => {
    const filePath = path.join(absoluteDirectory, file);
    const entry = parseMarkdownEntry(fs.readFileSync(filePath, 'utf8'), filePath);
    return validate(entry, filePath);
  });

  return entries;
}

export function assertUniqueSlugs<T extends { slug: string }>(
  entries: T[],
  collectionName: string,
): T[] {
  const slugs = new Set<string>();
  for (const entry of entries) {
    if (slugs.has(entry.slug)) {
      throw new Error(`Duplicate ${collectionName} slug "${entry.slug}".`);
    }
    slugs.add(entry.slug);
  }
  return entries;
}
