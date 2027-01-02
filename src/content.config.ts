import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { diagramErrors } from './lib/diagram.ts';
import { shapes, type ShapeName } from './lib/shapes.ts';

const shape = z.enum(Object.keys(shapes) as [ShapeName, ...ShapeName[]]);

const diagram = z
  .object({
    columns: z.array(z.string()).min(2).max(6),
    nodes: z.record(
      z.string(),
      z.object({
        label: z.string().max(24),
        col: z.number().int().min(0),
        row: z.number().int().min(0).max(3),
        person: z.boolean().optional(),
      }),
    ),
    routes: z
      .array(z.object({ name: z.string(), steps: z.array(z.object({ at: z.string(), text: z.string() })).min(2) }))
      .min(1),
  })
  .superRefine((value, ctx) => diagramErrors(value).forEach((message) => ctx.addIssue({ code: 'custom', message })));

// Files that start with an underscore are templates and are never published.
const markdown = (folder: string) => glob({ base: `./src/content/${folder}`, pattern: ['*.md', '!_*.md'] });

export const collections = {
  caseStudies: defineCollection({
    loader: markdown('case-studies'),
    schema: z.object({
      title: z.string(),
      // The headline readers see first. The title stays descriptive, for search engines.
      hook: z.string(),
      summary: z.string(),
      industry: z.string(),
      status: z.enum(['implemented', 'prototype', 'concept', 'proposed']),
      order: z.number(),
      stack: z.array(z.string()),
      // The 3D picture shown with this case study. The options are listed at the end of src/lib/shapes.ts.
      shape,
      // One sentence about what the picture shows.
      caption: z.string(),
      // A few words for its maroon piece. On a phone they stand in for the caption.
      label: z.string().max(22),
      diagram,
    }),
  }),

  articles: defineCollection({
    loader: markdown('articles'),
    schema: z.object({
      title: z.string(),
      summary: z.string(),
      topic: z.enum([
        'Enterprise AI', 'Generative AI', 'Agentic AI', 'Data Science', 'Data Engineering',
        'Quantum AI', 'AI Governance', 'Production Machine Learning', 'Technology Strategy', 'Business Applications of AI',
      ]),
      published: z.coerce.date(),
      // Safe by default: an article goes live only after you set this to false.
      draft: z.boolean().default(true),
      references: z.array(z.object({ title: z.string(), source: z.string(), url: z.url() })).min(1),
      diagram: diagram.optional(),
    }),
  }),

  research: defineCollection({
    loader: markdown('research'),
    schema: z.object({
      title: z.string(),
      summary: z.string(),
      field: z.string(),
      order: z.number(),
      // The 3D picture at the top, and one sentence about what it shows.
      shape,
      caption: z.string(),
      // A few words for its maroon piece. On a phone they stand in for the caption.
      label: z.string().max(22),
      date: z.coerce.date(),
      repo: z.url(),
      data: z.string(),
      result: z.string(),
      // Draws one dot per test sample. Use it when the test set is small enough to show.
      tested: z.object({ right: z.number().int(), total: z.number().int().max(400) }).optional(),
      diagram: diagram.optional(),
    }),
  }),
};
