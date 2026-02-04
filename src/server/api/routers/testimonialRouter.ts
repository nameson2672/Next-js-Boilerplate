import { TRPCError } from '@trpc/server';
import { and, eq, gte } from 'drizzle-orm';
import { reviewForms, testimonials, workspaces } from '@/models/Schema';
import { getUserId } from '@/server/api/auth';
import {
  createTRPCRouter,
  protectedProcedure,
  publicProcedure,
} from '@/server/api/trpc';
import {
  approveTestimonialSchema,
  deleteTestimonialSchema,
  getTestimonialByIdSchema,
  listTestimonialsSchema,
  publishTestimonialSchema,
  submitTestimonialSchema,
  updateTestimonialTagsSchema,
} from '../schemas/testimonialSchema';

export const testimonialRouter = createTRPCRouter({
  // Submit a testimonial (public)
  submit: publicProcedure
    .input(submitTestimonialSchema)
    .mutation(async ({ ctx, input }) => {
      // Get form by slug
      const [form] = await ctx.db
        .select()
        .from(reviewForms)
        .where(eq(reviewForms.slug, input.formSlug));

      if (!form) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Form not found',
        });
      }

      if (!form.isActive) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'This form is no longer accepting submissions',
        });
      }

      const [testimonial] = await ctx.db
        .insert(testimonials)
        .values({
          workspaceId: form.workspaceId,
          formId: form.id,
          reviewerName: input.reviewerName,
          reviewerEmail: input.reviewerEmail || null,
          reviewerCompany: input.reviewerCompany,
          reviewerRole: input.reviewerRole,
          reviewerAvatar: input.reviewerAvatar || null,
          rating: input.rating,
          content: input.content,
          customAnswers: input.customAnswers as Record<string, string> | undefined,
          isApproved: false,
          isPublished: false,
        })
        .returning();

      return testimonial;
    }),

  // List testimonials for a workspace
  list: protectedProcedure
    .input(listTestimonialsSchema)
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

      // Build query with filters
      const conditions = [eq(testimonials.workspaceId, input.workspaceId)];

      if (input.isApproved !== undefined) {
        conditions.push(eq(testimonials.isApproved, input.isApproved));
      }

      if (input.isPublished !== undefined) {
        conditions.push(eq(testimonials.isPublished, input.isPublished));
      }

      if (input.minRating !== undefined) {
        conditions.push(gte(testimonials.rating, input.minRating));
      }

      const allTestimonials = await ctx.db
        .select()
        .from(testimonials)
        .where(and(...conditions))
        .orderBy(testimonials.submittedAt);

      // Filter by tags if provided (client-side filtering for JSONB)
      let filteredTestimonials = allTestimonials;
      if (input.tags && input.tags.length > 0) {
        filteredTestimonials = allTestimonials.filter((t) => {
          const testimonialTags = (t.tags as string[]) || [];
          return input.tags!.some(tag => testimonialTags.includes(tag));
        });
      }

      return filteredTestimonials;
    }),

  // Get single testimonial
  getById: protectedProcedure
    .input(getTestimonialByIdSchema)
    .query(async ({ ctx, input }) => {
      const userId = getUserId(ctx.auth);

      const [testimonial] = await ctx.db
        .select({
          testimonial: testimonials,
          workspace: workspaces,
        })
        .from(testimonials)
        .innerJoin(workspaces, eq(testimonials.workspaceId, workspaces.id))
        .where(and(eq(testimonials.id, input.id), eq(workspaces.userId, userId)));

      if (!testimonial) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Testimonial not found',
        });
      }

      return testimonial.testimonial;
    }),

  // Approve/unapprove testimonial
  approve: protectedProcedure
    .input(approveTestimonialSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = getUserId(ctx.auth);

      // Verify ownership
      const [testimonial] = await ctx.db
        .select({
          testimonial: testimonials,
          workspace: workspaces,
        })
        .from(testimonials)
        .innerJoin(workspaces, eq(testimonials.workspaceId, workspaces.id))
        .where(and(eq(testimonials.id, input.id), eq(workspaces.userId, userId)));

      if (!testimonial) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Testimonial not found',
        });
      }

      const [updated] = await ctx.db
        .update(testimonials)
        .set({
          isApproved: input.isApproved,
          approvedAt: input.isApproved ? new Date() : null,
        })
        .where(eq(testimonials.id, input.id))
        .returning();

      return updated;
    }),

  // Publish/unpublish testimonial
  publish: protectedProcedure
    .input(publishTestimonialSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = getUserId(ctx.auth);

      // Verify ownership
      const [testimonial] = await ctx.db
        .select({
          testimonial: testimonials,
          workspace: workspaces,
        })
        .from(testimonials)
        .innerJoin(workspaces, eq(testimonials.workspaceId, workspaces.id))
        .where(and(eq(testimonials.id, input.id), eq(workspaces.userId, userId)));

      if (!testimonial) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Testimonial not found',
        });
      }

      const [updated] = await ctx.db
        .update(testimonials)
        .set({ isPublished: input.isPublished })
        .where(eq(testimonials.id, input.id))
        .returning();

      return updated;
    }),

  // Update testimonial tags
  updateTags: protectedProcedure
    .input(updateTestimonialTagsSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = getUserId(ctx.auth);

      // Verify ownership
      const [testimonial] = await ctx.db
        .select({
          testimonial: testimonials,
          workspace: workspaces,
        })
        .from(testimonials)
        .innerJoin(workspaces, eq(testimonials.workspaceId, workspaces.id))
        .where(and(eq(testimonials.id, input.id), eq(workspaces.userId, userId)));

      if (!testimonial) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Testimonial not found',
        });
      }

      const [updated] = await ctx.db
        .update(testimonials)
        .set({ tags: input.tags })
        .where(eq(testimonials.id, input.id))
        .returning();

      return updated;
    }),

  // Delete testimonial
  delete: protectedProcedure
    .input(deleteTestimonialSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = getUserId(ctx.auth);

      // Verify ownership
      const [testimonial] = await ctx.db
        .select({
          testimonial: testimonials,
          workspace: workspaces,
        })
        .from(testimonials)
        .innerJoin(workspaces, eq(testimonials.workspaceId, workspaces.id))
        .where(and(eq(testimonials.id, input.id), eq(workspaces.userId, userId)));

      if (!testimonial) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Testimonial not found',
        });
      }

      await ctx.db.delete(testimonials).where(eq(testimonials.id, input.id));

      return { success: true };
    }),
});
