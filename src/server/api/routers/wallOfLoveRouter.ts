import { TRPCError } from '@trpc/server';
import { and, eq, gte, inArray } from 'drizzle-orm';
import { testimonials, wallOfLove, workspaces } from '@/models/Schema';
import { getUserId } from '@/server/api/auth';
import {
  createTRPCRouter,
  protectedProcedure,
  publicProcedure,
} from '@/server/api/trpc';
import { generateEmbedCode } from '@/utils/embedCodeGenerator';
import { generateUniqueSlug } from '@/utils/generateSlug';
import {
  createWallSchema,
  deleteWallSchema,
  generateEmbedCodeSchema,
  getWallByIdSchema,
  getWallBySlugSchema,
  listWallsSchema,
  updateWallSchema,
} from '../schemas/wallOfLoveSchema';

export const wallOfLoveRouter = createTRPCRouter({
  // Create a new wall of love
  create: protectedProcedure
    .input(createWallSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = getUserId(ctx.auth);

      // Verify workspace ownership
      const [workspace] = await ctx.db
        .select()
        .from(workspaces)
        .where(and(eq(workspaces.id, input.workspaceId), eq(workspaces.userId, userId)));

      if (!workspace) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Workspace not found',
        });
      }

      const slug = generateUniqueSlug(input.name);

      const [wall] = await ctx.db
        .insert(wallOfLove)
        .values({
          workspaceId: input.workspaceId,
          name: input.name,
          slug,
          title: input.title,
          description: input.description,
          theme: input.theme,
          layout: input.layout,
        })
        .returning();

      return wall;
    }),

  // List all walls for a workspace
  list: protectedProcedure
    .input(listWallsSchema)
    .query(async ({ ctx, input }) => {
      const userId = getUserId(ctx.auth);

      // Verify workspace ownership
      const [workspace] = await ctx.db
        .select()
        .from(workspaces)
        .where(and(eq(workspaces.id, input.workspaceId), eq(workspaces.userId, userId)));

      if (!workspace) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Workspace not found',
        });
      }

      const walls = await ctx.db
        .select()
        .from(wallOfLove)
        .where(eq(wallOfLove.workspaceId, input.workspaceId))
        .orderBy(wallOfLove.createdAt);

      return walls;
    }),

  // Get wall by ID (protected)
  getById: protectedProcedure
    .input(getWallByIdSchema)
    .query(async ({ ctx, input }) => {
      const userId = getUserId(ctx.auth);

      const [wall] = await ctx.db
        .select({
          wall: wallOfLove,
          workspace: workspaces,
        })
        .from(wallOfLove)
        .innerJoin(workspaces, eq(wallOfLove.workspaceId, workspaces.id))
        .where(and(eq(wallOfLove.id, input.id), eq(workspaces.userId, userId)));

      if (!wall) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Wall of Love not found',
        });
      }

      return wall.wall;
    }),

  // Get wall by slug (public - for embed)
  getBySlug: publicProcedure
    .input(getWallBySlugSchema)
    .query(async ({ ctx, input }) => {
      const [wall] = await ctx.db
        .select()
        .from(wallOfLove)
        .where(eq(wallOfLove.slug, input.slug));

      if (!wall) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Wall of Love not found',
        });
      }

      // Apply filters to get testimonials based on wall configuration
      const conditions = [
        eq(testimonials.workspaceId, wall.workspaceId),
        eq(testimonials.isApproved, true),
        eq(testimonials.isPublished, true),
      ];

      if (wall.filterByRating) {
        conditions.push(gte(testimonials.rating, wall.filterByRating));
      }

      if (wall.selectedTestimonialIds && wall.selectedTestimonialIds.length > 0) {
        conditions.push(inArray(testimonials.id, wall.selectedTestimonialIds as number[]));
      }

      let allTestimonials = await ctx.db
        .select()
        .from(testimonials)
        .where(and(...conditions))
        .orderBy(testimonials.submittedAt);

      // Filter by tags if provided (client-side filtering for JSONB)
      if (wall.filterByTags && wall.filterByTags.length > 0) {
        allTestimonials = allTestimonials.filter((t) => {
          const testimonialTags = (t.tags as string[]) || [];
          return (wall.filterByTags as string[]).some(tag => testimonialTags.includes(tag));
        });
      }

      // Limit number of testimonials
      const limitedTestimonials = wall.maxTestimonials
        ? allTestimonials.slice(0, wall.maxTestimonials)
        : allTestimonials;

      return {
        wall,
        testimonials: limitedTestimonials,
      };
    }),

  // Update wall configuration
  update: protectedProcedure
    .input(updateWallSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = getUserId(ctx.auth);

      // Verify ownership
      const [wall] = await ctx.db
        .select({
          wall: wallOfLove,
          workspace: workspaces,
        })
        .from(wallOfLove)
        .innerJoin(workspaces, eq(wallOfLove.workspaceId, workspaces.id))
        .where(and(eq(wallOfLove.id, input.id), eq(workspaces.userId, userId)));

      if (!wall) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Wall of Love not found',
        });
      }

      const [updated] = await ctx.db
        .update(wallOfLove)
        .set({
          name: input.name,
          title: input.title,
          description: input.description,
          theme: input.theme,
          layout: input.layout,
          maxTestimonials: input.maxTestimonials,
          filterByRating: input.filterByRating,
          filterByTags: input.filterByTags,
          selectedTestimonialIds: input.selectedTestimonialIds,
          showRating: input.showRating,
          showDate: input.showDate,
          showCompany: input.showCompany,
          customCss: input.customCss,
          backgroundColor: input.backgroundColor,
          textColor: input.textColor,
          accentColor: input.accentColor,
        })
        .where(eq(wallOfLove.id, input.id))
        .returning();

      return updated;
    }),

  // Delete wall
  delete: protectedProcedure
    .input(deleteWallSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = getUserId(ctx.auth);

      // Verify ownership
      const [wall] = await ctx.db
        .select({
          wall: wallOfLove,
          workspace: workspaces,
        })
        .from(wallOfLove)
        .innerJoin(workspaces, eq(wallOfLove.workspaceId, workspaces.id))
        .where(and(eq(wallOfLove.id, input.id), eq(workspaces.userId, userId)));

      if (!wall) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Wall of Love not found',
        });
      }

      await ctx.db.delete(wallOfLove).where(eq(wallOfLove.id, input.id));

      return { success: true };
    }),

  // Generate embed code
  generateEmbedCode: protectedProcedure
    .input(generateEmbedCodeSchema)
    .query(async ({ ctx, input }) => {
      const userId = getUserId(ctx.auth);

      // Verify ownership
      const [wall] = await ctx.db
        .select({
          wall: wallOfLove,
          workspace: workspaces,
        })
        .from(wallOfLove)
        .innerJoin(workspaces, eq(wallOfLove.workspaceId, workspaces.id))
        .where(and(eq(wallOfLove.id, input.wallId), eq(workspaces.userId, userId)));

      if (!wall) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Wall of Love not found',
        });
      }

      const embedCode = generateEmbedCode(wall.wall.slug, {
        width: input.width,
        height: input.height,
      });

      return {
        embedCode,
        previewUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/embed/wall/${wall.wall.slug}`,
      };
    }),
});
