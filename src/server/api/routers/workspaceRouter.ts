import { reviewForms, testimonials, wallOfLove, workspaces } from '@/models/Schema';
import { getUserId } from '@/server/api/auth';
import {
  createTRPCRouter,
  protectedProcedure,
} from '@/server/api/trpc';
import { generateUniqueSlug } from '@/utils/generateSlug';
import { TRPCError } from '@trpc/server';
import { and, eq, sql } from 'drizzle-orm';
import {
  createWorkspaceSchema,
  deleteWorkspaceSchema,
  getWorkspaceByIdSchema,
  updateWorkspaceSchema,
} from '../schemas/workspaceSchema';

export const workspaceRouter = createTRPCRouter({
  // Create a new workspace
  create: protectedProcedure
    .input(createWorkspaceSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = getUserId(ctx.auth);
      const slug = generateUniqueSlug(input.name);

      const [workspace] = await ctx.db
        .insert(workspaces)
        .values({
          userId,
          name: input.name,
          slug,
          description: input.description,
        })
        .returning();

      return workspace;
    }),

  // List all workspaces for the current user
  list: protectedProcedure.query(async ({ ctx }) => {
    const userId = getUserId(ctx.auth);

    const userWorkspaces = await ctx.db
      .select({
        id: workspaces.id,
        name: workspaces.name,
        slug: workspaces.slug,
        description: workspaces.description,
        createdAt: workspaces.createdAt,
        updatedAt: workspaces.updatedAt,
        formsCount: sql<number>`cast(count(distinct ${reviewForms.id}) as int)`.as('forms_count'),
        testimonialsCount: sql<number>`cast(count(distinct ${testimonials.id}) as int)`.as('testimonials_count'),
        wallsCount: sql<number>`cast(count(distinct ${wallOfLove.id}) as int)`.as('walls_count'),
      })
      .from(workspaces)
      .leftJoin(reviewForms, eq(reviewForms.workspaceId, workspaces.id))
      .leftJoin(testimonials, eq(testimonials.workspaceId, workspaces.id))
      .leftJoin(wallOfLove, eq(wallOfLove.workspaceId, workspaces.id))
      .where(eq(workspaces.userId, userId))
      .groupBy(workspaces.id)
      .orderBy(workspaces.createdAt);

    return userWorkspaces;
  }),

  // Get a single workspace by ID with stats
  getById: protectedProcedure
    .input(getWorkspaceByIdSchema)
    .query(async ({ ctx, input }) => {
      const userId = getUserId(ctx.auth);

      const [workspace] = await ctx.db
        .select({
          id: workspaces.id,
          name: workspaces.name,
          slug: workspaces.slug,
          description: workspaces.description,
          createdAt: workspaces.createdAt,
          updatedAt: workspaces.updatedAt,
          formsCount: sql<number>`cast(count(distinct ${reviewForms.id}) as int)`.as('forms_count'),
          testimonialsCount: sql<number>`cast(count(distinct ${testimonials.id}) as int)`.as('testimonials_count'),
          wallsCount: sql<number>`cast(count(distinct ${wallOfLove.id}) as int)`.as('walls_count'),
        })
        .from(workspaces)
        .leftJoin(reviewForms, eq(reviewForms.workspaceId, workspaces.id))
        .leftJoin(testimonials, eq(testimonials.workspaceId, workspaces.id))
        .leftJoin(wallOfLove, eq(wallOfLove.workspaceId, workspaces.id))
        .where(and(eq(workspaces.id, input.id), eq(workspaces.userId, userId)))
        .groupBy(workspaces.id);

      if (!workspace) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Workspace not found',
        });
      }

      return workspace;
    }),

  // Update a workspace
  update: protectedProcedure
    .input(updateWorkspaceSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = getUserId(ctx.auth);

      // Verify ownership
      const [existing] = await ctx.db
        .select()
        .from(workspaces)
        .where(and(eq(workspaces.id, input.id), eq(workspaces.userId, userId)));

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Workspace not found',
        });
      }

      const [updated] = await ctx.db
        .update(workspaces)
        .set({
          name: input.name,
          description: input.description,
        })
        .where(eq(workspaces.id, input.id))
        .returning();

      return updated;
    }),

  // Delete a workspace (cascades to forms, testimonials, walls)
  delete: protectedProcedure
    .input(deleteWorkspaceSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = getUserId(ctx.auth);

      // Verify ownership
      const [existing] = await ctx.db
        .select()
        .from(workspaces)
        .where(and(eq(workspaces.id, input.id), eq(workspaces.userId, userId)));

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Workspace not found',
        });
      }

      await ctx.db.delete(workspaces).where(eq(workspaces.id, input.id));

      return { success: true };
    }),
});
