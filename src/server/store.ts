import { randomUUID } from "node:crypto";

export type Task = {
  id: string;
  titulo: string;
  descricao?: string;
  dataCriacao: number; // epoch ms
};

// Decision: keep the in-memory array on globalThis so it survives
// Next.js dev hot reloads (module re-evaluation would reset it otherwise).
const g = globalThis as unknown as { __tasks?: Task[] };
const tasks: Task[] = (g.__tasks ??= []);

export const store = {
  all: () => [...tasks].sort((a, b) => b.dataCriacao - a.dataCriacao),
  find: (id: string) => tasks.find((t) => t.id === id),
  create: (data: { titulo: string; descricao?: string }): Task => {
    const task: Task = { id: randomUUID(), dataCriacao: Date.now(), ...data };
    tasks.push(task);
    return task;
  },
  update: (id: string, data: { titulo: string; descricao?: string }) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return undefined;
    task.titulo = data.titulo;
    task.descricao = data.descricao;
    return task;
  },
  remove: (id: string) => {
    const i = tasks.findIndex((t) => t.id === id);
    if (i === -1) return false;
    tasks.splice(i, 1);
    return true;
  },
};
