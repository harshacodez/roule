import type { Elysia } from "elysia";

type DecodedToken = { uid: string; firebase?: { sign_in_provider?: string } };

/**
 * Requires a real (non-anonymous) Firebase user. Use after isAuthenticated.
 * Blocks anonymous users from coin purchases and other actions that must not
 * be tied to anonymous accounts.
 */
export const requireRealUser = (app: Elysia) =>
  app.derive(({ decodedToken, set }: { decodedToken?: DecodedToken; set: any }) => {
    const provider = decodedToken?.firebase?.sign_in_provider;
    if (provider === "anonymous") {
      set.status = 403;
      throw new Error(
        "This action requires a logged-in account. Please sign in with Google or email."
      );
    }
    return {};
  });

export default requireRealUser;
