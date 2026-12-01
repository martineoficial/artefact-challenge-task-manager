import Link from "next/link";
import { createCaller } from "@/server/routers/_app";
import { TaskList } from "@/components/TaskList";

// SSR: always render on request so the list is fresh (data is in-memory).
export const dynamic = "force-dynamic";

export default async function HomePage() {
  // Server-side call straight into the router: HTML already contains the first page of tasks.
  const initial = await createCaller({}).task.list({ limit: 10 });

  return (
    <main>
      <header>
        <h1>Tasks</h1>
        <Link className="btn" href="/tasks/new">+ New task</Link>
      </header>
      <TaskList initial={initial} />
    </main>
  );
}
