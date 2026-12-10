import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import { notFound } from 'next/navigation';
import PageBanner from '@/components/layout/PageBanner';
import RichText from '@/components/general/RichText';
import EditOnGitHub from '@/components/general/EditOnGitHub';
import FacultyProfileTabs, { FacultyProfileTabPanel } from '@/components/people/FacultyProfileTabs';
import remarkGfm from 'remark-gfm';
import { facultyMembers } from '@/data/people/Faculty';
import { facultyProfiles } from '@/data/people/FacultyProfiles';

function InlineMarkdown({ content }: { content: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        p: ({ children }) => <>{children}</>,
        a: ({ href = '', children }) =>
          href.startsWith('/') ? (
            <Link href={href} className="text-byu-royal underline hover:no-underline">
              {children}
            </Link>
          ) : (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-byu-royal underline hover:no-underline"
            >
              {children}
            </a>
          ),
      }}
    >
      {content}
    </ReactMarkdown>
  );
}

function ProfileItemTitle({
  title,
  url,
  markdown = false,
}: {
  title: string;
  url?: string;
  markdown?: boolean;
}) {
  const content = markdown ? <InlineMarkdown content={title} /> : title;
  if (!url) return <>{content}</>;
  if (url.startsWith('/')) {
    return (
      <Link href={url} className="text-byu-royal font-semibold hover:underline">
        {content}
      </Link>
    );
  }
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="text-byu-royal font-semibold hover:underline"
    >
      {content}
    </a>
  );
}

interface Props {
  params: Promise<{
    slug: string;
  }>;
}

export function generateStaticParams() {
  return facultyProfiles.map((profile) => ({ slug: profile.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const profile = facultyProfiles.find((p) => p.slug === slug);

  if (!profile) return {};

  return {
    title: `${profile.name} | Electrical and Computer Engineering`,
    description: profile.title,
  };
}

export default async function FacultyProfilePage({ params }: Props) {
  const { slug } = await params;
  const profile = facultyProfiles.find((p) => p.slug === slug);

  if (!profile) {
    notFound();
  }

  const directoryEntry = facultyMembers.find((m) => m.name === profile.name);
  const image = directoryEntry?.image;
  const hasResearch = Boolean(
    profile.researchAreas?.length ||
    profile.labsAndOrganizations?.length ||
    profile.selectedContributions?.length,
  );
  const hasPublications = Boolean(
    profile.googleScholar ||
    profile.books?.length ||
    profile.articles?.length ||
    profile.publications?.length,
  );
  const hasTeaching = Boolean(profile.teachingIntro || profile.selectedCourses?.length);
  const hasService = Boolean(profile.service?.length);
  const hasHonors = Boolean(profile.honors?.length);
  const sections = [
    ...(hasResearch ? [{ id: 'research', label: 'Research' }] : []),
    ...(hasPublications ? [{ id: 'publications', label: 'Publications' }] : []),
    ...(hasTeaching ? [{ id: 'teaching', label: 'Teaching' }] : []),
    ...(hasService ? [{ id: 'service', label: 'Service' }] : []),
    ...(hasHonors ? [{ id: 'honors', label: 'Honors' }] : []),
  ];

  return (
    <>
      <PageBanner
        title={profile.name}
        tagline={profile.title}
        action={<EditOnGitHub filePath={`data/people/faculty/${profile.slug}.md`} />}
      />

      <div className="mx-auto max-w-4xl px-6 py-12">
        <div className="flex flex-col gap-8 sm:flex-row">
          <div className="flex flex-shrink-0 flex-col items-center gap-3 sm:items-start">
            <div className="relative h-40 w-40 overflow-hidden rounded-full bg-gray-100">
              {image ? (
                <Image
                  src={image}
                  alt={profile.name}
                  fill
                  sizes="160px"
                  className="object-cover object-top"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-3xl font-bold text-gray-500 select-none">
                  {profile.name
                    .split(' ')
                    .map((w) => w[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
              )}
            </div>

            <div className="flex flex-col items-center gap-1 text-sm text-gray-700 sm:items-start">
              {profile.email && (
                <a href={`mailto:${profile.email}`} className="text-byu-royal hover:underline">
                  {profile.email}
                </a>
              )}
              {profile.phone && <span>{profile.phone}</span>}
              {profile.office && <span>{profile.office}</span>}
              {profile.officeHours && <span>Office hours: {profile.officeHours}</span>}
              {profile.personalWebsite && (
                <Link
                  href={profile.personalWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-byu-royal hover:underline"
                >
                  Personal Website
                </Link>
              )}
              {profile.github && (
                <Link
                  href={profile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-byu-royal hover:underline"
                >
                  GitHub
                </Link>
              )}
              {profile.cv && (
                <Link
                  href={profile.cv}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-byu-royal hover:underline"
                >
                  Curriculum Vitae
                </Link>
              )}
            </div>
          </div>

          <div className="min-w-0 flex-1">
            {profile.education && profile.education.length > 0 && (
              <section className="mb-8">
                <h2 className="text-byu-dark-gray mb-2 text-lg font-bold">Education</h2>
                <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700">
                  {profile.education.map((degree, i) => (
                    <li key={i}>
                      <InlineMarkdown content={degree} />
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {profile.biography && (
              <section className="mb-8">
                <h2 className="text-byu-dark-gray mb-2 text-lg font-bold">Biography</h2>
                <RichText content={profile.biography} variant="compact" maxWidth="full" />
              </section>
            )}
          </div>
        </div>

        <FacultyProfileTabs key={profile.slug} tabs={sections}>
          {hasResearch && (
            <FacultyProfileTabPanel id="research">
              <section id="research" className="scroll-mt-8">
                <h2 className="text-byu-navy mb-5 text-2xl font-bold">Research</h2>
                {profile.researchAreas && profile.researchAreas.length > 0 && (
                  <div className="mb-8">
                    <h3 className="text-byu-dark-gray mb-3 text-lg font-bold">Research Areas</h3>
                    <ul className="list-disc space-y-3 pl-5 text-sm leading-relaxed text-gray-700">
                      {profile.researchAreas.map((area) => (
                        <li key={area.title}>
                          <strong className="text-gray-900">
                            <InlineMarkdown content={area.title} />
                          </strong>{' '}
                          — <InlineMarkdown content={area.description} />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {profile.labsAndOrganizations && profile.labsAndOrganizations.length > 0 && (
                  <div className="mb-8">
                    <h3 className="text-byu-dark-gray mb-3 text-lg font-bold">
                      Labs and Organizations
                    </h3>
                    <div className="grid gap-5 sm:grid-cols-2">
                      {profile.labsAndOrganizations.map((item) => (
                        <article
                          key={item.title}
                          className="overflow-hidden rounded-lg border border-gray-200 bg-white"
                        >
                          {item.image && (
                            <div className="relative h-44 bg-gray-100">
                              <Image
                                src={item.image}
                                alt={item.imageAlt ?? item.title}
                                fill
                                sizes="(max-width: 640px) 100vw, 50vw"
                                className="object-cover"
                              />
                            </div>
                          )}
                          <div className="p-4">
                            <h4 className="text-base font-bold">
                              <ProfileItemTitle title={item.title} url={item.url} markdown />
                            </h4>
                            {item.description && (
                              <p className="mt-2 text-sm leading-relaxed text-gray-700">
                                <InlineMarkdown content={item.description} />
                              </p>
                            )}
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                )}
                {profile.selectedContributions && profile.selectedContributions.length > 0 && (
                  <div>
                    <h3 className="text-byu-dark-gray mb-3 text-lg font-bold">
                      Selected Contributions
                    </h3>
                    <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-gray-700">
                      {profile.selectedContributions.map((item) => (
                        <li key={item}>
                          <InlineMarkdown content={item} />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            </FacultyProfileTabPanel>
          )}

          {hasPublications && (
            <FacultyProfileTabPanel id="publications">
              <section id="publications" className="scroll-mt-8">
                <h2 className="text-byu-navy mb-5 text-2xl font-bold">Publications</h2>
                {profile.googleScholar && (
                  <p className="mb-5 text-sm">
                    <a
                      href={profile.googleScholar}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-byu-royal font-semibold hover:underline"
                    >
                      Google Scholar
                    </a>
                  </p>
                )}
                {profile.books && profile.books.length > 0 && (
                  <div className="mb-8">
                    <h3 className="text-byu-dark-gray mb-3 text-lg font-bold">Books</h3>
                    <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-gray-700">
                      {profile.books.map((book) => (
                        <li key={book.title}>
                          <InlineMarkdown content={book.title} />
                          {book.links && book.links.length > 0 && (
                            <span className="ml-2">
                              (
                              {book.links.map((link, index) => (
                                <span key={link.label}>
                                  {index > 0 && ' · '}
                                  <ProfileItemTitle title={link.label} url={link.url} markdown />
                                </span>
                              ))}
                              )
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {profile.articles && profile.articles.length > 0 && (
                  <div className="mb-8">
                    <h3 className="text-byu-dark-gray mb-3 text-lg font-bold">Articles</h3>
                    <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-gray-700">
                      {profile.articles.map((article) => (
                        <li key={article.title}>
                          <ProfileItemTitle title={article.title} url={article.url} markdown />
                          {(article.type || article.venue || article.year) && (
                            <span className="text-gray-600">
                              {' — '}
                              {article.type}
                              {article.type && (article.venue || article.year) && ', '}
                              {article.venue && <InlineMarkdown content={article.venue} />}
                              {article.venue && article.year && ', '}
                              {article.year}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {profile.publications && profile.publications.length > 0 && (
                  <div>
                    <h3 className="text-byu-dark-gray mb-3 text-lg font-bold">
                      Selected Publications
                    </h3>
                    <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-gray-700">
                      {profile.publications.map((pub, i) => (
                        <li key={i}>
                          <InlineMarkdown content={pub} />
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </section>
            </FacultyProfileTabPanel>
          )}

          {hasTeaching && (
            <FacultyProfileTabPanel id="teaching">
              <section id="teaching" className="scroll-mt-8">
                <h2 className="text-byu-navy mb-5 text-2xl font-bold">Teaching</h2>
                {profile.teachingIntro && (
                  <p className="mb-5 text-sm leading-relaxed text-gray-700">
                    <InlineMarkdown content={profile.teachingIntro} />
                  </p>
                )}
                {profile.selectedCourses && profile.selectedCourses.length > 0 && (
                  <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-gray-700">
                    {profile.selectedCourses.map((course) => (
                      <li key={course}>
                        <InlineMarkdown content={course} />
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </FacultyProfileTabPanel>
          )}

          {hasService && (
            <FacultyProfileTabPanel id="service">
              <section id="service" className="scroll-mt-8">
                <h2 className="text-byu-navy mb-5 text-2xl font-bold">Service</h2>
                <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-gray-700">
                  {profile.service?.map((item) => (
                    <li key={item.title}>
                      <ProfileItemTitle title={item.title} url={item.url} markdown />
                    </li>
                  ))}
                </ul>
              </section>
            </FacultyProfileTabPanel>
          )}

          {hasHonors && (
            <FacultyProfileTabPanel id="honors">
              <section id="honors" className="scroll-mt-8">
                <h2 className="text-byu-navy mb-5 text-2xl font-bold">Honors</h2>
                <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-gray-700">
                  {profile.honors?.map((honor) => (
                    <li key={honor}>
                      <InlineMarkdown content={honor} />
                    </li>
                  ))}
                </ul>
              </section>
            </FacultyProfileTabPanel>
          )}
        </FacultyProfileTabs>
      </div>
    </>
  );
}
