import fs from 'node:fs';
import path from 'node:path';
import { load } from 'js-yaml';

export interface MarkdownEntry {
  data: Record<string, unknown>;
  content: string;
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

  const frontmatter = normalized.slice(4, closingMarker);
  let parsed: unknown;
  try {
    parsed = load(frontmatter);
  } catch (error) {
    throw new Error(`Invalid YAML frontmatter in "${filePath}": ${String(error)}`);
  }

  if (
    parsed !== undefined &&
    (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed))
  ) {
    throw new Error(`YAML frontmatter in "${filePath}" must be a mapping.`);
  }
  const data = (parsed ?? {}) as Record<string, unknown>;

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
