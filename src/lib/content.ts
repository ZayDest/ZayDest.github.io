import { getCollection } from 'astro:content';

export const caseStudies = async () =>
  (await getCollection('caseStudies')).sort((a, b) => a.data.order - b.data.order);

/** Drafts show up only while you run the site locally. */
export const articles = async () =>
  (await getCollection('articles', ({ data }) => import.meta.env.DEV || !data.draft)).sort(
    (a, b) => +b.data.published - +a.data.published,
  );

export const experiments = async () => (await getCollection('research')).sort((a, b) => a.data.order - b.data.order);

export const statuses = {
  implemented: ['Implemented project', 'This describes a system that was built and used. Details that could identify the client have been removed.'],
  prototype: ['Prototype', 'This was built and tested. It has not run in production.'],
  concept: ['Conceptual solution', 'This is an idea worked through on paper. Nothing has been built yet.'],
  proposed: ['Proposed architecture', "This is how I would design it. It is not a record of delivered client work, so there are no results to report."],
} as const;

export const formatDate = (date: Date) =>
  date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** At about 220 words a minute, a typical pace for technical text. */
export const readingTime = (body = '') => `${Math.max(1, Math.round(body.split(/\s+/).length / 220))} min read`;
