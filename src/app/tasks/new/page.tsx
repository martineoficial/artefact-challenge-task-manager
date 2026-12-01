import Link from "next/link";
import { TaskForm } from "@/components/TaskForm";

export default function NewTaskPage() {
  return (
    <main>
      <h1>New task</h1>
      <TaskForm />
      <p><Link href="/">← Back</Link></p>
    </main>
  );
}
