import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { publicProcedure, router } from "../trpc";
import { store } from "../store";

// Validation lives on the server (source of truth); the client repeats it only for UX.
const taskInput = z.object({
  titulo: z.string().trim().min(1, "Title is required"),
  descricao: z.string().trim().optional(),
});

const notFound = (id: string) =>
  new TRPCError({ code: "NOT_FOUND", message: `Task "${id}" not found` });

export const taskRouter = router({
  // Cursor-based pagination (cursor = offset) to support infinite scroll.
  list: publicProcedure
    .input(
      z.object({
        limit: z.number().int().min(1).max(50).default(10),
        cursor: z.number().int().min(0).nullish(),
      })
    )
    .query(({ input }) => {
      const all = store.all();
      const start = input.cursor ?? 0;
      const items = all.slice(start, start + input.limit);
      const next = start + input.limit;
      return { items, nextCursor: next < all.length ? next : undefined };
    }),

  byId: publicProcedure.input(z.object({ id: z.string() })).query(({ input }) => {
    const task = store.find(input.id);
    if (!task) throw notFound(input.id);
    return task;
  }),

  create: publicProcedure.input(taskInput).mutation(({ input }) => store.create(input)),

  update: publicProcedure
    .input(taskInput.extend({ id: z.string() }))
    .mutation(({ input }) => {
      const { id, ...data } = input;
      const task = store.update(id, data);
      if (!task) throw notFound(id);
      return task;
    }),

  delete: publicProcedure.input(z.object({ id: z.string() })).mutation(({ input }) => {
    if (!store.remove(input.id)) throw notFound(input.id);
    return { id: input.id };
  }),
});
