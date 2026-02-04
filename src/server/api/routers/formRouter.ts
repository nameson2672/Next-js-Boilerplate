import { reviewForms, workspaces } from '@/models/Schema';
import { getUserId } from '@/server/api/auth';
import {
  createTRPCRouter,
  protectedProcedure,
  publicProcedure,
} from '@/server/api/trpc';
import { generateUniqueSlug } from '@/utils/generateSlug';
import { TRPCError } from '@trpc/server';
import { and, eq } from 'drizzle-orm';
import {
  createFormSchema,
  deleteFormSchema,
  getFormByIdSchema,
  getFormBySlugSchema,
  listFormsSchema,
  toggleFormActiveSchema,
  updateFormSchema,
} from '../schemas/formSchema';

export const formRouter = createTRPCRouter({
  // Create a new review form
  create: protectedProcedure
    .input(createFormSchema)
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

      const slug = generateUniqueSlug(input.title);

      const [form] = await ctx.db
        .insert(reviewForms)
        .values({
          workspaceId: input.workspaceId,
          title: input.title,
          slug,
          description: input.description,
          productName: input.productName,
          productDescription: input.productDescription,
          customQuestions: input.customQuestions,
          isActive: false,
        })
        .returning();

      return form;
    }),

  // List all forms for a workspace
  list: protectedProcedure
    .input(listFormsSchema)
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

      const forms = await ctx.db
        .select()
        .from(reviewForms)
        .where(eq(reviewForms.workspaceId, input.workspaceId))
        .orderBy(reviewForms.createdAt);

      return forms;
    }),

  // Get form by ID (protected)
  getById: protectedProcedure
    .input(getFormByIdSchema)
    .query(async ({ ctx, input }) => {
      const userId = getUserId(  ctx.auth);

      const [form] = await ctx.db
        .select({
          form: reviewForms,
          workspace: workspaces,
        })
        .from(reviewForms)
        .innerJoin(workspaces, eq(reviewForms.workspaceId, workspaces.id))
        .where(and(eq(reviewForms.id, input.id), eq(workspaces.userId, userId)));

      if (!form) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Form not found',
        });
      }

      return form.form;
    }),

  // Get form by slug (public - for form submission)
  getBySlug: publicProcedure
    .input(getFormBySlugSchema)
    .query(async ({ ctx, input }) => {
      const [form] = await ctx.db
        .select()
        .from(reviewForms)
        .where(eq(reviewForms.slug, input.slug));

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

      return form;
    }),

  // Update a form
  update: protectedProcedure
    .input(updateFormSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = getUserId(ctx.auth);

      // Verify ownership through workspace
      const [form] = await ctx.db
        .select({
          form: reviewForms,
          workspace: workspaces,
        })
        .from(reviewForms)
        .innerJoin(workspaces, eq(reviewForms.workspaceId, workspaces.id))
        .where(and(eq(reviewForms.id, input.id), eq(workspaces.userId, userId)));

      if (!form) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Form not found',
        });
      }

      const [updated] = await ctx.db
        .update(reviewForms)
        .set({
          title: input.title,
          description: input.description,
          productName: input.productName,
          productDescription: input.productDescription,
          customQuestions: input.customQuestions,
          isActive: input.isActive,
        })
        .where(eq(reviewForms.id, input.id))
        .returning();

      return updated;
    }),

  // Toggle form active status
  toggleActive: protectedProcedure
    .input(toggleFormActiveSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = getUserId(ctx.auth);

      // Verify ownership
      const [form] = await ctx.db
        .select({
          form: reviewForms,
          workspace: workspaces,
        })
        .from(reviewForms)
        .innerJoin(workspaces, eq(reviewForms.workspaceId, workspaces.id))
        .where(and(eq(reviewForms.id, input.id), eq(workspaces.userId, userId)));

      if (!form) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Form not found',
        });
      }

      const [updated] = await ctx.db
        .update(reviewForms)
        .set({ isActive: input.isActive })
        .where(eq(reviewForms.id, input.id))
        .returning();

      return updated;
    }),

  // Delete a form
  delete: protectedProcedure
    .input(deleteFormSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = getUserId(ctx.auth);

      // Verify ownership
      const [form] = await ctx.db
        .select({
          form: reviewForms,
          workspace: workspaces,
        })
        .from(reviewForms)
        .innerJoin(workspaces, eq(reviewForms.workspaceId, workspaces.id))
        .where(and(eq(reviewForms.id, input.id), eq(workspaces.userId, userId)));

      if (!form) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Form not found',
        });
      }

      await ctx.db.delete(reviewForms).where(eq(reviewForms.id, input.id));

      return { success: true };
    }),
});
