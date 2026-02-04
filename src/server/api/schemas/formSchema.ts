import { z } from 'zod';

// Custom question schema
const customQuestionSchema = z.object({
  id: z.string(),
  question: z.string().min(1, 'Question is required'),
  required: z.boolean(),
});

// Form validation schemas
export const createFormSchema = z.object({
  workspaceId: z.number(),
  title: z.string().min(1, 'Form title is required').max(200),
  description: z.string().max(1000).optional(),
  productName: z.string().min(1, 'Product name is required').max(200),
  productDescription: z.string().max(1000).optional(),
  customQuestions: z.array(customQuestionSchema).optional(),
});

export const updateFormSchema = z.object({
  id: z.number(),
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional(),
  productName: z.string().min(1).max(200).optional(),
  productDescription: z.string().max(1000).optional(),
  customQuestions: z.array(customQuestionSchema).optional(),
  isActive: z.boolean().optional(),
});

export const getFormByIdSchema = z.object({
  id: z.number(),
});

export const getFormBySlugSchema = z.object({
  slug: z.string(),
});

export const listFormsSchema = z.object({
  workspaceId: z.number(),
});

export const deleteFormSchema = z.object({
  id: z.number(),
});

export const toggleFormActiveSchema = z.object({
  id: z.number(),
  isActive: z.boolean(),
});
