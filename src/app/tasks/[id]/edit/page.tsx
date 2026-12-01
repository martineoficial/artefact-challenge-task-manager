import Link from "next/link";
import { TRPCError } from "@trpc/server";
import { createCaller } from "@/server/routers/_app";
import { TaskForm } from "@/components/TaskForm";

export const dynamic = "force-dynamic";

// In Next 15, `params` is a Promise.
export default async function EditTaskPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let task;
  try {
    task = await createCaller({}).task.byId({ id });
  } catch (e) {
    if (e instanceof TRPCError && e.code === "NOT_FOUND") {
      return (
        <main>
          <div className="msg err">{e.message}</div>
          <Link href="/">← Back</Link>
        </main>
      );
    }
    throw e;
  }
  return (
    <main>
      <h1>Edit task</h1>
      <TaskForm task={task} />
      <p><Link href="/">← Back</Link></p>
    </main>
  );
}
