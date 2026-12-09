#!/usr/bin/env node
// Scans app/**/page.tsx for static routes and extracts their visible text
// (string literals, template literals, JSX text nodes) into a JSON index
// consumed by data/search/index.ts. This lets the client-side search match
// against actual page copy, not just nav labels.
//
// Also pre-extracts lightweight search entries for faculty/major/minor
// profiles (data/people/faculty/*.md, data/undergraduate/majors/*,
// data/undergraduate/minors/*) via the same regex-based text extraction
// used for pages below. This runs at build time specifically so
// data/search/index.ts never has to import those data modules itself —
// Full biography/publication text is read here only to generate bounded
// search records, so it is not shipped to the client just for search.
//
// Run via `npm run build` (see package.json) or `node scripts/build-search-index.mjs`.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const appDir = path.join(rootDir, 'app');
const outFile = path.join(rootDir, 'data', 'search', 'pageIndex.generated.json');

// Pages that exist only as scaffolding/demos and shouldn't show up in search.
const EXCLUDED_ROUTES = new Set(['/graduate/RichTextExample']);

function walk(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    const fullPath = path.join(dir, entry);
    const stat = statSync(fullPath);
    if (stat.isDirectory()) {
      walk(fullPath, files);
    } else if (entry === 'page.tsx') {
      files.push(fullPath);
    }
  }
  return files;
}

function routeFromFile(filePath) {
  const relative = path.relative(appDir, path.dirname(filePath));
  const segments = relative === '' ? [] : relative.split(path.sep);
  if (segments.some((segment) => segment.startsWith('['))) return null;
  return '/' + segments.join('/');
}

function titleFromRoute(href) {
  if (href === '/') return 'Home';
  const last = href.split('/').filter(Boolean).pop();
  return last
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function extractTitle(source) {
  // Only look inside the `export const metadata = {...}` block, not any
  // `title:` field anywhere in the file (e.g. card/data titles).
  const metaBlockMatch = source.match(/export const metadata[\s\S]*?=\s*\{([\s\S]*?)\n\};/);
  if (!metaBlockMatch) return null;
  const titleMatch = metaBlockMatch[1].match(/title:\s*(['"`])([\s\S]*?)\1/);
  if (!titleMatch) return null;
  return titleMatch[2].split('|')[0].trim();
}

// Object/array literal keys we deliberately index the *values* of — these
// hold real copy (card titles, descriptions, taglines) even though they
// live in plain TS data structures rather than JSX.
const CONTENT_KEYS = new Set([
  'title',
  'label',
  'description',
  'text',
  'subtext',
  'eyebrow',
  'linkLabel',
  'tagline',
  'summary',
  'imageAlt',
]);

// Pulls readable text out of a .tsx source file: template literals, string
// values of known content-bearing keys, and JSX text nodes. Not a real
// parser — good enough to feed a bag-of-words search index without a
// TS/JSX AST dependency.
function extractText(source) {
  let text = source;

  text = text.replace(/\/\*[\s\S]*?\*\//g, ' ');
  text = text.replace(/\/\/.*$/gm, ' ');
  text = text.replace(/^import[\s\S]*?;$/gm, ' ');

  const chunks = [];

  // Template literals (markdown content blocks, multi-line copy).
  for (const match of text.matchAll(/`([^`]*)`/g)) {
    chunks.push(match[1]);
  }

  // String values assigned to known content-bearing keys, e.g.
  // `description: 'Learn how...'` or `title: "Analog Circuits"`.
  const keyPattern = [...CONTENT_KEYS].join('|');
  const keyValueRegex = new RegExp(`\\b(?:${keyPattern})\\s*:\\s*(['"\`])([\\s\\S]*?)\\1`, 'g');
  for (const match of text.matchAll(keyValueRegex)) {
    chunks.push(match[2]);
  }

  // JSX text nodes: text directly between > and < that contains a letter
  // and isn't a bare object-literal fragment (no stray `:` / `{`).
  for (const match of text.matchAll(/>([^<>{}\n][^<>{}]*)</g)) {
    const value = match[1].trim();
    if (value && /[a-zA-Z]/.test(value) && !/^[a-zA-Z]+:\s*$/.test(value)) chunks.push(value);
  }

  const combined = chunks
    .join(' ')
    .replace(/\\n/g, ' ')
    .replace(/[*_#>|`]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return combined;
}

function buildStaticPageEntries() {
  const files = walk(appDir);
  const entries = [];

  for (const file of files) {
    const route = routeFromFile(file);
    if (route === null) continue; // dynamic route, skip
    if (EXCLUDED_ROUTES.has(route)) continue;

    const source = readFileSync(file, 'utf8');
    const href = route === '' ? '/' : route;
    const title = extractTitle(source) ?? titleFromRoute(href);
    const body = extractText(source);

    entries.push({ href, title, body });
  }

  return entries;
}

// Max characters of body text kept per generated dynamic entry (faculty
// biographies especially run long) — plenty for substring search and
// snippet display, without shipping full prose to the client.
const MAX_BODY_LENGTH = 500;

// Splits a source file into its top-level `{ ... }` object literals by
// brace-depth counting, starting from each `{` that immediately follows a
// `:`, `[`, `,`, or `=` (i.e. an entry of an array-of-objects, or a single
// `export const x: Type = { ... }` object export). Good enough for the
// plain data-literal files under data/, which don't nest arbitrary code,
// just object/array/string literals.
function splitTopLevelObjects(source) {
  const objects = [];
  for (let i = 0; i < source.length; i++) {
    if (source[i] !== '{') continue;
    const before = source.slice(0, i).trimEnd();
    if (!/[:[,=]$/.test(before)) continue;

    let depth = 0;
    let j = i;
    for (; j < source.length; j++) {
      if (source[j] === '{') depth++;
      else if (source[j] === '}') {
        depth--;
        if (depth === 0) break;
      }
    }
    if (depth === 0) {
      objects.push(source.slice(i, j + 1));
      i = j;
    }
  }
  return objects;
}

// Extracts the string value of a top-level `key: '...'` / `key: "..."` /
// key: `...` field from an object literal snippet.
function field(objSource, key) {
  const match = objSource.match(new RegExp(`\\b${key}\\s*:\\s*(['"\`])([\\s\\S]*?)\\1`));
  return match ? match[2].trim() : undefined;
}

// Extracts every string in a `key: ['a', 'b']` array field, e.g. education
// or publications lists.
function arrayField(objSource, key) {
  const match = objSource.match(new RegExp(`\\b${key}\\s*:\\s*\\[([\\s\\S]*?)\\]`));
  if (!match) return [];
  return [...match[1].matchAll(/(['"`])([\s\S]*?)\1/g)].map((m) => m[2].trim());
}

function truncate(text, max) {
  return text.length > max ? text.slice(0, max).trim() + '…' : text;
}

function parseFrontmatter(source, filePath) {
  const normalized = source.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) throw new Error(`Missing frontmatter in ${filePath}`);
  const end = normalized.indexOf('\n---\n', 4);
  if (end < 0) throw new Error(`Unclosed frontmatter in ${filePath}`);

  const data = {};
  let currentArray;
  for (const line of normalized.slice(4, end).split('\n')) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue;
    const item = /^\s+-\s+(.*)$/.exec(line);
    if (item) {
      if (!currentArray) throw new Error(`Unexpected list item in ${filePath}`);
      data[currentArray].push(parseYamlValue(item[1], filePath));
      continue;
    }

    const property = /^([A-Za-z][\w-]*):(?:\s+(.*))?$/.exec(line);
    if (!property) throw new Error(`Invalid frontmatter in ${filePath}`);
    const [, key, rawValue = ''] = property;
    if (Object.hasOwn(data, key)) throw new Error(`Duplicate ${key} field in ${filePath}`);
    if (!rawValue.trim()) {
      data[key] = [];
      currentArray = key;
    } else {
      data[key] = parseYamlValue(rawValue, filePath);
      currentArray = undefined;
    }
  }

  return { data, content: normalized.slice(end + '\n---\n'.length).trim() };
}

function parseYamlValue(value, filePath) {
  const trimmed = value.trim();
  if (trimmed.startsWith("'") && trimmed.endsWith("'")) {
    return trimmed.slice(1, -1).replace(/''/g, "'");
  }
  try {
    return JSON.parse(trimmed);
  } catch {
    if (/^[\[{]/.test(trimmed)) throw new Error(`Invalid YAML value in ${filePath}`);
    return trimmed;
  }
}

// Lightweight search entries for faculty profiles: label/href from the
// slug + name, description from the title, and a truncated bag-of-words
// body from biography + education + publications so queries can still
// match on research area, degree, or citation keywords.
function buildFacultyEntries() {
  const dir = path.join(rootDir, 'data', 'people', 'faculty');
  const entries = [];

  for (const file of readdirSync(dir).filter((entry) => entry.endsWith('.md')).sort()) {
    const source = readFileSync(path.join(dir, file), 'utf8');
    const { data, content } = parseFrontmatter(source, file);
    const { slug, name, title, education = [], publications = [] } = data;
    if (!slug || !name) continue;

    const bodyParts = [
      content,
      ...education,
      ...publications,
    ];
    const body = truncate(bodyParts.join(' ').replace(/\s+/g, ' ').trim(), MAX_BODY_LENGTH);

    entries.push({
      label: name,
      href: `/people/faculty/${slug}`,
      description: title ?? 'Faculty',
      body,
    });
  }

  return entries;
}

// Lightweight search entries for undergraduate majors, built from the same
// per-major config files consumed by data/undergraduate/majors/index.ts.
function buildMajorEntries() {
  const dir = path.join(rootDir, 'data', 'undergraduate', 'majors');
  const entries = [];

  for (const entry of readdirSync(dir)) {
    if (!entry.endsWith('.ts') || ['types.ts', 'index.ts', 'derive.ts'].includes(entry)) continue;
    const source = readFileSync(path.join(dir, entry), 'utf8');

    for (const obj of splitTopLevelObjects(source)) {
      const slug = field(obj, 'slug');
      const displayName = field(obj, 'displayName');
      if (!slug || !displayName) continue;

      const body = truncate(
        `${field(obj, 'tagline') ?? ''} ${field(obj, 'summary') ?? ''}`.trim(),
        MAX_BODY_LENGTH,
      );

      entries.push({
        label: displayName,
        href: `/undergraduate/${slug}`,
        description: 'Undergraduate major',
        body,
      });
    }
  }

  return entries;
}

// Lightweight search entries for undergraduate minors, mirroring
// buildMajorEntries above.
function buildMinorEntries() {
  const dir = path.join(rootDir, 'data', 'undergraduate', 'minors');
  const entries = [];

  for (const entry of readdirSync(dir)) {
    if (!entry.endsWith('.ts') || ['types.ts', 'index.ts'].includes(entry)) continue;
    const source = readFileSync(path.join(dir, entry), 'utf8');

    for (const obj of splitTopLevelObjects(source)) {
      const slug = field(obj, 'slug');
      const displayName = field(obj, 'displayName');
      if (!slug || !displayName) continue;

      const body = truncate(field(obj, 'description') ?? '', MAX_BODY_LENGTH);

      entries.push({
        label: displayName,
        href: `/undergraduate/minors/${slug}`,
        description: 'Undergraduate minor',
        body,
      });
    }
  }

  return entries;
}

function main() {
  const entries = [
    ...buildStaticPageEntries(),
    ...buildFacultyEntries(),
    ...buildMajorEntries(),
    ...buildMinorEntries(),
  ];
  mkdirSync(path.dirname(outFile), { recursive: true });
  writeFileSync(outFile, JSON.stringify(entries, null, 2) + '\n');
  console.log(`Wrote ${entries.length} entries to ${path.relative(rootDir, outFile)}`);
}

main();
