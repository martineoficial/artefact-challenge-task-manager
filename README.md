# Task Manager (Next.js 15 + tRPC)

Simple task manager. Tasks live **in memory** on the server (no database); data resets when the server restarts.
All data is fictional.

## Run
```bash
npm install
npm run dev     # http://localhost:3000
# or
npm run build && npm start
```

## How it works
- **Backend** – `src/server/routers/task.ts`: tRPC router with `list`, `byId`, `create`, `update`, `delete`. Input validated with Zod (title required); missing tasks raise `NOT_FOUND` errors. Exposed at `/api/trpc`.
- **Storage** – `src/server/store.ts`: in-memory array kept on `globalThis` so it survives dev hot reloads.
- **SSR** – `src/app/page.tsx` calls the router directly on the server (`createCaller`) and passes the first page to the client as `initialData`.
- **Infinite scroll (bonus)** – cursor-based `list` + `useInfiniteQuery` + `IntersectionObserver`.
- **Forms** – `src/components/TaskForm.tsx`: one component for create/edit with client-side validation, loading and error states.
- **Feedback** – success/error messages on delete; backend errors displayed in forms.

## Key decisions
- tRPC gives end-to-end types (`AppRouter`) with no codegen or manual API contracts.
- Server validation is the source of truth; the client check is only for UX.
- Kept dependencies minimal: no UI library, plain CSS.
