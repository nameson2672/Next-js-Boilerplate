import { formRouter } from '@/server/api/routers/formRouter';
import { postRouter } from '@/server/api/routers/postRouter';
import { testimonialRouter } from '@/server/api/routers/testimonialRouter';
import { wallOfLoveRouter } from '@/server/api/routers/wallOfLoveRouter';
import { workspaceRouter } from '@/server/api/routers/workspaceRouter';
import { createCallerFactory, createTRPCRouter } from '@/server/api/trpc';

/**
 * This is the primary router for your server.
 *
 * All routers added in /api/routers should be manually added here.
 */
export const appRouter = createTRPCRouter({
  post: postRouter,
  workspace: workspaceRouter,
  form: formRouter,
  testimonial: testimonialRouter,
  wallOfLove: wallOfLoveRouter,
});

// export type definition of API
export type AppRouter = typeof appRouter;

/**
 * Create a server-side caller for the tRPC API.
 * @example
 * const trpc = createCaller(createContext);
 * const res = await trpc.post.all();
 *       ^? Post[]
 */
export const createCaller = createCallerFactory(appRouter);
