import type { auth } from '@clerk/nextjs/server';
import { TRPCError } from '@trpc/server';

/**
 * Extract and validate userId from Clerk auth session
 * Throws UNAUTHORIZED error if userId is null
 */
export function getUserId(session: Awaited<ReturnType<typeof auth>>): string {
  const userId = session.userId;
  if (!userId) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'User ID not found in session',
    });
  }
  return userId;
}
