"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { trpc } from "@/trpc/client";

type Props = { task?: { id: string; titulo: string; descricao?: string } };

// One form for both create and edit: `task` present => edit mode.
export function TaskForm({ task }: Props) {
  const router = useRouter();
  const utils = trpc.useUtils();
  const [titulo, setTitulo] = useState(task?.titulo ?? "");
  const [descricao, setDescricao] = useState(task?.descricao ?? "");
  const [fieldError, setFieldError] = useState<string | null>(null);

  const onSuccess = async () => {
    await utils.task.list.invalidate();
    router.push("/");
    router.refresh(); // re-run the SSR list page
  };
  const create = trpc.task.create.useMutation({ onSuccess });
  const update = trpc.task.update.useMutation({ onSuccess });
  const mutation = task ? update : create;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    // Client-side validation (UX only; the server validates again).
    if (!titulo.trim()) return setFieldError("Title is required");
    setFieldError(null);
    const data = { titulo, descricao: descricao || undefined };
    if (task) update.mutate({ id: task.id, ...data });
    else create.mutate(data);
  };

  return (
    <form onSubmit={submit} noValidate>
      <label>
        Title *
        <input value={titulo} onChange={(e) => setTitulo(e.target.value)} />
        {fieldError && <span className="field-err">{fieldError}</span>}
      </label>
      <label>
        Description
        <textarea rows={4} value={descricao} onChange={(e) => setDescricao(e.target.value)} />
      </label>
      {mutation.isError && <div className="msg err">{mutation.error.message}</div>}
      <button className="primary" disabled={mutation.isPending}>
        {mutation.isPending ? "Saving…" : task ? "Save changes" : "Create task"}
      </button>
    </form>
  );
}
