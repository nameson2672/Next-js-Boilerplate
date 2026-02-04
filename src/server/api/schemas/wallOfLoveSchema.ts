import { z } from 'zod';

// Wall of Love validation schemas
export const createWallSchema = z.object({
  workspaceId: z.number(),
  name: z.string().min(1, 'Wall name is required').max(100),
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(500).optional(),
  theme: z.enum(['light', 'dark', 'custom']).default('light'),
  layout: z.enum(['grid', 'masonry', 'carousel']).default('grid'),
});

export const updateWallSchema = z.object({
  id: z.number(),
  name: z.string().min(1).max(100).optional(),
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(500).optional(),
  theme: z.enum(['light', 'dark', 'custom']).optional(),
  layout: z.enum(['grid', 'masonry', 'carousel']).optional(),
  maxTestimonials: z.number().min(1).optional().nullable(),
  filterByRating: z.number().min(1).max(5).optional().nullable(),
  filterByTags: z.array(z.string()).optional().nullable(),
  selectedTestimonialIds: z.array(z.number()).optional().nullable(),
  showRating: z.boolean().optional(),
  showDate: z.boolean().optional(),
  showCompany: z.boolean().optional(),
  customCss: z.string().optional(),
  backgroundColor: z.string().optional(),
  textColor: z.string().optional(),
  accentColor: z.string().optional(),
});

export const getWallByIdSchema = z.object({
  id: z.number(),
});

export const getWallBySlugSchema = z.object({
  slug: z.string(),
});

export const listWallsSchema = z.object({
  workspaceId: z.number(),
});

export const deleteWallSchema = z.object({
  id: z.number(),
});

export const generateEmbedCodeSchema = z.object({
  wallId: z.number(),
  width: z.string().default('100%'),
  height: z.string().default('600px'),
});
