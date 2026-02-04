import { z } from 'zod';

// Workspace validation schemas
export const createWorkspaceSchema = z.object({
  name: z.string().min(1, 'Workspace name is required').max(100),
  description: z.string().max(500).optional(),
});

export const updateWorkspaceSchema = z.object({
  id: z.number(),
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
});

export const getWorkspaceByIdSchema = z.object({
  id: z.number(),
});

export const deleteWorkspaceSchema = z.object({
  id: z.number(),
});
