import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        problem: z.object({
          week: z.number(),
          difficulty: z.enum(['やさしい', 'ふつう', 'むずかしい']),
        }).optional(),
        references: z.array(z.object({
          title: z.string(),
          url: z.url(),
        })).optional(),
        module: z.object({
          minutes: z.number().int().positive(),
          level: z.enum(['初級', '中級', '上級']),
          objectives: z.array(z.string().min(1)).min(3).max(5),
          prerequisites: z.array(z.string()).optional(),
        }).optional(),
        tldr: z.array(z.string().min(1)).min(1).max(3).optional(),
      }),
    }),
  }),
};
