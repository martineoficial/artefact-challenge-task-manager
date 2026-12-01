import { createCallerFactory, router } from "../trpc";
import { taskRouter } from "./task";

export const appRouter = router({ task: taskRouter });
export type AppRouter = typeof appRouter;

// Used by Server Components to call procedures directly (no HTTP hop) for SSR.
export const createCaller = createCallerFactory(appRouter);
