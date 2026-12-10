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
  officeHours?: string;
  education?: string[];
  biography?: string;
  publications?: string[];
  personalWebsite?: string;
  github?: string;
  cv?: string;
  researchAreas?: Array<{ title: string; description: string }>;
  labsAndOrganizations?: Array<{
    title: string;
    url?: string;
    description?: string;
    image?: string;
    imageAlt?: string;
  }>;
  selectedContributions?: string[];
  googleScholar?: string;
  books?: Array<{
    title: string;
    links?: Array<{ label: string; url: string }>;
  }>;
  articles?: Array<{
    title: string;
    url?: string;
    type?: 'Journal' | 'Conference' | 'Magazine';
    venue?: string;
    year?: number;
  }>;
  teachingIntro?: string;
  selectedCourses?: string[];
  service?: Array<{ title: string; url?: string }>;
  honors?: string[];
}

const stringFields = [
  'slug',
  'name',
  'title',
  'email',
  'phone',
  'office',
  'officeHours',
  'personalWebsite',
  'github',
  'cv',
  'googleScholar',
  'teachingIntro',
] as const;
const listFields = [
  'education',
  'publications',
  'selectedContributions',
  'selectedCourses',
  'honors',
] as const;

function validateObjectList<T extends Record<string, unknown>>(
  value: unknown,
  field: string,
  filePath: string,
  requiredFields: string[],
  optionalFields: string[] = [],
): T[] | undefined {
  if (value === undefined) return undefined;
  if (!Array.isArray(value)) {
    throw new Error(
      `Faculty profile "${filePath}" has an invalid ${field}; expected a list of objects.`,
    );
  }

  return value.map((entry, index) => {
    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) {
      throw new Error(
        `Faculty profile "${filePath}" has an invalid ${field} item at index ${index}.`,
      );
    }
    const record = entry as Record<string, unknown>;
    for (const key of requiredFields) {
      if (typeof record[key] !== 'string' || !record[key].trim()) {
        throw new Error(`Faculty profile "${filePath}" requires ${field}[${index}].${key}.`);
      }
    }
    for (const key of optionalFields) {
      if (record[key] !== undefined && typeof record[key] !== 'string') {
        throw new Error(`Faculty profile "${filePath}" has an invalid ${field}[${index}].${key}.`);
      }
    }
    return record as T;
  });
}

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
    if (
      value !== undefined &&
      (!Array.isArray(value) || value.some((item) => typeof item !== 'string'))
    ) {
      throw new Error(
        `Faculty profile "${filePath}" has an invalid ${field}; expected a list of text.`,
      );
    }
  }

  if (data.biography !== undefined && typeof data.biography !== 'string') {
    throw new Error(`Faculty profile "${filePath}" has an invalid biography; expected text.`);
  }

  const researchAreas = validateObjectList<{ title: string; description: string }>(
    data.researchAreas,
    'researchAreas',
    filePath,
    ['title', 'description'],
  );
  const labsAndOrganizations = validateObjectList<
    NonNullable<FacultyProfile['labsAndOrganizations']>[number]
  >(
    data.labsAndOrganizations,
    'labsAndOrganizations',
    filePath,
    ['title'],
    ['url', 'description', 'image', 'imageAlt'],
  );
  const bookEntries = validateObjectList<{ title: string; links?: unknown }>(
    data.books,
    'books',
    filePath,
    ['title'],
  );
  const books = bookEntries?.map((book, index) => ({
    title: book.title,
    links: validateObjectList<{ label: string; url: string }>(
      book.links,
      `books[${index}].links`,
      filePath,
      ['label', 'url'],
    ),
  }));
  const articleEntries = validateObjectList<{
    title: string;
    url?: string;
    type?: string;
    venue?: string;
    year?: unknown;
  }>(
    data.articles,
    'articles',
    filePath,
    ['title'],
    ['url', 'type', 'venue'],
  );
  const articles = articleEntries?.map((article, index) => {
    if (
      article.type !== undefined &&
      !['Journal', 'Conference', 'Magazine'].includes(article.type)
    ) {
      throw new Error(
        `Faculty profile "${filePath}" has an invalid articles[${index}].type; expected Journal, Conference, or Magazine.`,
      );
    }
    if (
      article.year !== undefined &&
      (typeof article.year !== 'number' || !Number.isInteger(article.year))
    ) {
      throw new Error(
        `Faculty profile "${filePath}" has an invalid articles[${index}].year; expected a number.`,
      );
    }
    return article as {
      title: string;
      url?: string;
      type?: 'Journal' | 'Conference' | 'Magazine';
      venue?: string;
      year?: number;
    };
  });
  const service = validateObjectList<{ title: string; url?: string }>(
    data.service,
    'service',
    filePath,
    ['title'],
    ['url'],
  );

  return {
    slug: data.slug as string,
    name: data.name as string,
    title: data.title as string | undefined,
    email: data.email as string | undefined,
    phone: data.phone as string | undefined,
    office: data.office as string | undefined,
    officeHours: data.officeHours as string | undefined,
    education: data.education as string[] | undefined,
    biography: data.biography === undefined ? content || undefined : (data.biography as string),
    publications: data.publications as string[] | undefined,
    personalWebsite: data.personalWebsite as string | undefined,
    github: data.github as string | undefined,
    cv: data.cv as string | undefined,
    researchAreas,
    labsAndOrganizations,
    selectedContributions: data.selectedContributions as string[] | undefined,
    googleScholar: data.googleScholar as string | undefined,
    books,
    articles,
    teachingIntro: data.teachingIntro as string | undefined,
    selectedCourses: data.selectedCourses as string[] | undefined,
    service,
    honors: data.honors as string[] | undefined,
  };
}

export const facultyProfiles = assertUniqueSlugs(
  readMarkdownCollection('data/people/faculty', validateProfile),
  'faculty profile',
);
