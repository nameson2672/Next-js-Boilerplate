import { z } from 'zod';

// Testimonial validation schemas
export const submitTestimonialSchema = z.object({
  formSlug: z.string(),
  reviewerName: z.string().min(1, 'Name is required').max(100),
  reviewerEmail: z.string().email('Invalid email').optional().or(z.literal('')),
  reviewerCompany: z.string().max(100).optional(),
  reviewerRole: z.string().max(100).optional(),
  reviewerAvatar: z.string().url('Invalid avatar URL').optional().or(z.literal('')),
  rating: z.number().min(1).max(5),
  content: z.string().min(10, 'Testimonial must be at least 10 characters').max(2000),
  customAnswers: z.record(z.string(), z.string()).optional(),
});

export const listTestimonialsSchema = z.object({
  workspaceId: z.number(),
  isApproved: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  minRating: z.number().min(1).max(5).optional(),
  tags: z.array(z.string()).optional(),
});

export const getTestimonialByIdSchema = z.object({
  id: z.number(),
});

export const approveTestimonialSchema = z.object({
  id: z.number(),
  isApproved: z.boolean(),
});

export const publishTestimonialSchema = z.object({
  id: z.number(),
  isPublished: z.boolean(),
});

export const updateTestimonialTagsSchema = z.object({
  id: z.number(),
  tags: z.array(z.string()),
});

export const deleteTestimonialSchema = z.object({
  id: z.number(),
});
