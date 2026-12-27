import { defineCollection, z } from 'astro:content';

const writeups = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    // The day it went public on this site, not the day the box was solved.
    date: z.date(),
    tags: z.array(z.string()),
    difficulty: z.enum(['easy', 'medium', 'hard', 'insane']),
    platform: z.enum(['HTB', 'THM', 'CTF', 'Other']),
    description: z.string(),
    // One sentence for the cards. Longer than this gets cut off on a phone.
    summary: z.string().max(90),
    featured: z.boolean().default(false),
    // New design: the dithered header scene (from scenes.js) and the attack
    // chain shown as a rail. Optional so older entries still validate.
    scene: z.string().optional(),
    chain: z.array(z.string()).optional(),
  }),
});

export const collections = { writeups };
