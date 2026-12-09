import {
  assertUniqueSlugs,
  readMarkdownCollection,
  type MarkdownEntry,
} from '@/data/content/readMarkdown';

export interface FacultyProfile {
  slug: string;
  name: string;
  title?: string;
  email?: string;
  phone?: string;
  office?: string;
  education?: string[];
  biography?: string;
  publications?: string[];
  personalWebsite?: string;
  cv?: string;
}

const stringFields = [
  'slug',
  'name',
  'title',
  'email',
  'phone',
  'office',
  'personalWebsite',
  'cv',
] as const;
const listFields = ['education', 'publications'] as const;

function validateProfile(entry: MarkdownEntry, filePath: string): FacultyProfile {
  const { data, content } = entry;
  for (const field of stringFields) {
    const value = data[field];
    if (field === 'slug' || field === 'name') {
      if (typeof value !== 'string' || !value.trim()) {
        throw new Error(`Faculty profile "${filePath}" requires a non-empty ${field}.`);
      }
    } else if (value !== undefined && typeof value !== 'string') {
      throw new Error(`Faculty profile "${filePath}" has an invalid ${field}; expected text.`);
    }
  }

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug as string)) {
    throw new Error(`Faculty profile "${filePath}" has an invalid slug.`);
  }

  for (const field of listFields) {
    const value = data[field];
    if (value !== undefined && (!Array.isArray(value) || value.some((item) => typeof item !== 'string'))) {
      throw new Error(`Faculty profile "${filePath}" has an invalid ${field}; expected a list of text.`);
    }
  }

  if (data.biography !== undefined && typeof data.biography !== 'string') {
    throw new Error(`Faculty profile "${filePath}" has an invalid biography; expected text.`);
  }

  return {
    slug: data.slug as string,
    name: data.name as string,
    title: data.title as string | undefined,
    email: data.email as string | undefined,
    phone: data.phone as string | undefined,
    office: data.office as string | undefined,
    education: data.education as string[] | undefined,
    biography: data.biography === undefined ? content || undefined : data.biography as string,
    publications: data.publications as string[] | undefined,
    personalWebsite: data.personalWebsite as string | undefined,
    cv: data.cv as string | undefined,
  };
}

export const facultyProfiles = assertUniqueSlugs(
  readMarkdownCollection('data/people/faculty', validateProfile),
  'faculty profile',
);
