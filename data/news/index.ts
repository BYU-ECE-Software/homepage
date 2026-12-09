import {
  assertUniqueSlugs,
  readMarkdownCollection,
  type MarkdownEntry,
} from '@/data/content/readMarkdown';
import type { NewsStory } from './types';

export type { NewsStory } from './types';

const requiredStringFields = ['slug', 'title', 'description', 'date'] as const;
const optionalStringFields = [
  'category',
  'author',
  'image',
  'imageAlt',
  'videoUrl',
  'sourceUrl',
] as const;

function validateNewsStory(entry: MarkdownEntry, filePath: string): NewsStory {
  const { data, content } = entry;

  for (const field of requiredStringFields) {
    const value = data[field];
    if (typeof value !== 'string' || !value.trim()) {
      throw new Error(`News story "${filePath}" requires a non-empty ${field}.`);
    }
  }

  for (const field of optionalStringFields) {
    const value = data[field];
    if (value !== undefined && typeof value !== 'string') {
      throw new Error(`News story "${filePath}" has an invalid ${field}; expected text.`);
    }
  }

  const date = data.date as string;
  const parsedDate = new Date(`${date}T00:00:00Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== date
  ) {
    throw new Error(`News story "${filePath}" has an invalid date; expected YYYY-MM-DD.`);
  }

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug as string)) {
    throw new Error(`News story "${filePath}" has an invalid slug.`);
  }

  return {
    slug: data.slug as string,
    title: data.title as string,
    description: data.description as string,
    date,
    category: data.category as string | undefined,
    author: data.author as string | undefined,
    image: data.image as string | undefined,
    imageAlt: data.imageAlt as string | undefined,
    videoUrl: data.videoUrl as string | undefined,
    sourceUrl: data.sourceUrl as string | undefined,
    content,
  };
}

export const stories = assertUniqueSlugs(
  readMarkdownCollection('data/news/stories', validateNewsStory),
  'news story',
).sort((a, b) => b.date.localeCompare(a.date));
