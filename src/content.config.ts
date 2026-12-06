import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";

const sessions = defineCollection({
  loader: glob({ base: "./src/content/sessions", pattern: "**/*.md" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      session: z.number().int().positive(),
      order: z.number().int(),
      picture: image().optional(),
    }),
});

const lore = defineCollection({
  loader: glob({ base: "./src/content/lore", pattern: "**/*.md" }),
  schema: z.object({
    title: z.string(),
    // Only available entries are shown on the lore page.
    available: z.boolean().default(false),
  }),
});

// Dummy content for now: the spells of the kbj-la-meujie-v2 combat tracker.
const spells = defineCollection({
  loader: file("./src/content/spells.json"),
  schema: z.object({
    // French name, and the original english one to look it up in the game.
    name: z.string(),
    nameEn: z.string(),
    // 0 for a cantrip.
    level: z.number().int().min(0),
    // "action", "bonus", "reaction" and the spell slot level, e.g. "2".
    costs: z.array(z.string()),
    damages: z
      .array(
        z.object({
          // "2d6", "1d8+spellmod", or "weapon" for the weapon's damage.
          dice: z.string(),
          type: z.string().optional(),
        }),
      )
      .optional(),
    // Saving throw ability, e.g. "WIS".
    save: z.string().optional(),
    concentration: z.boolean().default(false),
    recharge: z.string().optional(),
    description: z.string(),
    // Hotlinked from bg3.wiki.
    iconUrl: z.string().url().optional(),
    wikiLink: z.string().url().optional(),
  }),
});

export const collections = { sessions, lore, spells };
