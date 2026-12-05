import { createSafeActionClient } from "next-safe-action";
// The shared authenticated action client needs the auth module's public session API.
import { getSession } from "@/modules/auth/server";
import { logger } from "@/lib/logger";
class AuthenticationError extends Error {}
export const publicAction = createSafeActionClient({
  handleServerError(error) {
    if (error instanceof AuthenticationError) return "Authentication required";
    logger.error({ errorName: error.name }, "Unexpected action error");
    return "Something went wrong";
  },
});
export const authedAction = publicAction.use(async ({ next }) => {
  const session = await getSession();
  if (!session?.user) throw new AuthenticationError();
  return next({ ctx: { user: session.user } });
});
