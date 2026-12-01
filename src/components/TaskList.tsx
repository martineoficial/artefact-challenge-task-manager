"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { trpc } from "@/trpc/client";

type Page = Parameters<typeof toInitial>[0];
// Helper only to infer the page type from the server response.
const toInitial = (p: { items: { id: string; titulo: string; descricao?: string; dataCriacao: number }[]; nextCursor?: number }) => p;

export function TaskList({ initial }: { initial: Page }) {
  const utils = trpc.useUtils();
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Infinite scroll: first page comes from SSR (initialData), the rest is fetched on demand.
  const query = trpc.task.list.useInfiniteQuery(
    { limit: 10 },
    {
      getNextPageParam: (last) => last.nextCursor,
      initialData: { pages: [initial], pageParams: [undefined] },
    }
  );

  const del = trpc.task.delete.useMutation({
    onSuccess: () => {
      setFeedback({ type: "ok", text: "Task deleted." });
      utils.task.list.invalidate();
    },
    onError: (e) => setFeedback({ type: "err", text: e.message }),
  });

  // Sentinel element observed to trigger the next page.
  const sentinel = useRef<HTMLDivElement>(null);
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query;
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && hasNextPage && !isFetchingNextPage) fetchNextPage();
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const tasks = query.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <>
      {feedback && <div className={`msg ${feedback.type}`} role="status">{feedback.text}</div>}
      {query.isError && <div className="msg err">Could not load tasks: {query.error.message}</div>}

      {tasks.length === 0 ? (
        <p>No tasks yet. Create the first one!</p>
      ) : (
        <ul>
          {tasks.map((t) => (
            <li key={t.id} className="task">
              <div>
                <strong>{t.titulo}</strong>
                {t.descricao && <p>{t.descricao}</p>}
                <small>{new Date(t.dataCriacao).toLocaleString("en-US")}</small>
              </div>
              <div className="actions">
                <Link className="btn" href={`/tasks/${t.id}/edit`}>Edit</Link>
                <button
                  disabled={del.isPending && del.variables?.id === t.id}
                  onClick={() => { setFeedback(null); del.mutate({ id: t.id }); }}
                >
                  {del.isPending && del.variables?.id === t.id ? "Deleting…" : "Delete"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div ref={sentinel} style={{ height: 1 }} />
      {isFetchingNextPage && <p>Loading more…</p>}
    </>
  );
}
