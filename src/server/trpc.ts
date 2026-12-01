import { initTRPC } from "@trpc/server";
import { ZodError } from "zod";

// Single tRPC instance shared by all routers.
// errorFormatter: turn Zod's raw JSON dump into a readable message for the UI.
const t = initTRPC.create({
  errorFormatter({ shape, error }) {
    if (error.cause instanceof ZodError) {
      return { ...shape, message: error.cause.issues.map((i) => i.message).join("; ") };
    }
    return shape;
  },
});

export const router = t.router;
export const publicProcedure = t.procedure;
export const createCallerFactory = t.createCallerFactory;
