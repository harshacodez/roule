import { auth } from "../firebase";
import type { Elysia } from "elysia";

export const isAuthenticated = (app: Elysia) =>
  app.derive(async ({ headers, set }: any) => {
    if (!headers.authorization) {
      set.status = 401;
      throw new Error("Unauthorized");
    }

    const token = headers.authorization.replace("Bearer ", "");
    const decodedToken = await auth.verifyIdToken(token);

    return { decodedToken };
  });

export default isAuthenticated;