# Faculty profile Markdown template

Create a profile at `data/people/faculty/<slug>.md`. Frontmatter fields are optional except `slug` and `name`. Remove any sections that do not apply. The content after the closing `---` is the Biography and supports Markdown.

```yaml
---
slug: 'first-last'
name: 'First Last'
title: 'Professor'
email: 'name@byu.edu'
phone: '422-0000'
office: 'Engineering Building'
officeHours: 'Tue/Thu, 2:00–3:00 p.m.; email to schedule'
personalWebsite: 'https://example.com'
github: 'https://github.com/username'
cv: 'https://example.com/cv.pdf'
education:
  - 'Ph.D., University, 2010'
researchAreas:
  - title: 'Research area'
    description: 'A short description of this research area.'
labsAndOrganizations:
  - title: 'Research Lab'
    url: 'https://example.com/lab'
    description: 'A short description of the lab or organization.'
    image: '/faculty/lab-image.jpg'
    imageAlt: 'Description of the lab image'
selectedContributions:
  - 'A selected research contribution.'
googleScholar: 'https://scholar.google.com/citations?user=example'
books:
  - title: 'Author Name, *Book title*'
    links:
      - label: 'Publisher page'
        url: 'https://example.com/book'
      - label: 'Full text'
        url: 'https://example.com/book/full-text'
articles:
  - title: 'A **selected** article title'
    url: 'https://doi.org/example'
    type: 'Journal'
    venue: '*Journal name*'
    year: 2025
teachingIntro: "A brief introduction to the faculty member's teaching."
selectedCourses:
  - 'Course number: Course title'
service:
  - title: 'Service role or activity'
    url: 'https://example.com/service'
honors:
  - 'Award or honor, year'
---
Write the faculty biography here. Use standard Markdown for paragraphs, emphasis, lists, and links.
```

The profile page adds navigation links for populated Research, Publications, Teaching, Service, and Honors sections. Book titles, article titles, and venues support inline Markdown emphasis. Article type may be `Journal`, `Conference`, or `Magazine`. Labs and organizations can omit the optional link, description, and image; book links, article URLs, article details, and service links are optional.
