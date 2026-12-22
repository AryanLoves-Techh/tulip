"use client";

import { useState } from "react";
import { createTask } from "@/services/task.service";
import type { Task } from "@/types/task";

interface CreateTaskFormProps {
  onTaskCreated: (task: Task) => void;
}

export default function CreateTaskForm({
  onTaskCreated,
}: CreateTaskFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    try {
      setLoading(true);
      setError(null);

      const newTask = await createTask({
        title: title.trim(),
        description: description.trim() || undefined,
      });

      onTaskCreated(newTask);
      setTitle("");
      setDescription("");
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border bg-surface p-5 sm:p-6"
    >
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            New entry
          </p>

          <h3 className="mt-2 text-xl font-semibold tracking-tight">
            What's on your mind?
          </h3>
        </div>

        <span className="hidden text-xs text-text-secondary sm:block">
          ADD TO YOUR LIST
        </span>
      </div>

      <div className="space-y-4">
        <div>
          <label
            htmlFor="task-title"
            className="mb-2 block text-xs font-medium text-text-secondary"
          >
            Task title
          </label>

          <input
            id="task-title"
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Give your next idea a name..."
            required
            className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-text-primary outline-none transition-colors placeholder:text-text-secondary/60 focus:border-accent"
          />
        </div>

        <div>
          <label
            htmlFor="task-description"
            className="mb-2 block text-xs font-medium text-text-secondary"
          >
            Description
            <span className="ml-2 font-normal">— optional</span>
          </label>

          <textarea
            id="task-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Add a little more context..."
            rows={3}
            className="w-full resize-y rounded-lg border border-border bg-background px-4 py-3 text-sm leading-6 text-text-primary outline-none transition-colors placeholder:text-text-secondary/60 focus:border-accent"
          />
        </div>
      </div>

      {error && (
        <p className="mt-4 text-sm text-red-400">
          {error}
        </p>
      )}

      <div className="mt-5 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-text-secondary">
          Small steps make meaningful progress.
        </p>

        <button
          type="submit"
          disabled={loading || !title.trim()}
          className="rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-[#14191D] transition-all duration-200 hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-40"
        >
          {loading ? "Adding task..." : "Add task ↗"}
        </button>
      </div>
    </form>
  );
}
