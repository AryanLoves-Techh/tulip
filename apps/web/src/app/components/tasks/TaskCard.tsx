"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import type { Task } from "@/types/task";
import { updateTask, deleteTask } from "@/services/task.service";

interface TaskCardProps {
  task: Task;
  index: number;
  onTaskUpdated: (task: Task) => void;
  onTaskDeleted: (taskId: string) => void;
}

export default function TaskCard({
  task,
  index,
  onTaskUpdated,
  onTaskDeleted,
}: TaskCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleEdit = () => {
    setTitle(task.title);
    setDescription(task.description ?? "");
    setError(null);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setError(null);
  };

  const handleToggleComplete = async () => {
    try {
      setLoading(true);
      setError(null);

      const updatedTask = await updateTask(task.id, {
        completed: !task.completed,
      });

      onTaskUpdated(updatedTask);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to update task status"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!title.trim()) {
      setError("Task title cannot be empty.");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const updatedTask = await updateTask(task.id, {
        title: title.trim(),
        description: description.trim() || null,
      });

      onTaskUpdated(updatedTask);
      setIsEditing(false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${task.title}"?`
    );

    if (!confirmed) return;

    try {
      setDeleting(true);
      setError(null);

      await deleteTask(task.id);

      onTaskDeleted(task.id);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to delete task"
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <article
      className={`group border-b border-border py-6 transition-colors ${
        task.completed ? "opacity-60" : ""
      }`}
    >
      {isEditing ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor={`title-${task.id}`}
              className="mb-2 block text-xs text-text-secondary"
            >
              Task title
            </label>
            <input
              id={`title-${task.id}`}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
              className="w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm outline-none focus:border-accent"
            />
          </div>

          <div>
            <label
              htmlFor={`description-${task.id}`}
              className="mb-2 block text-xs text-text-secondary"
            >
              Description
            </label>
            <textarea
              id={`description-${task.id}`}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
              className="w-full resize-y rounded-lg border border-border bg-surface px-4 py-3 text-sm outline-none focus:border-accent"
            />
          </div>

          {error && <p className="text-sm text-red-400">{error}</p>}

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={loading || !title.trim()}
              className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground hover:bg-accent-hover disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save changes"}
            </button>
            <button
              type="button"
              onClick={handleCancel}
              disabled={loading}
              className="rounded-lg border border-border px-4 py-2 text-sm text-text-secondary hover:bg-surface-hover"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="grid grid-cols-[40px_1fr_auto] items-start gap-4">
          <span className="pt-1 text-xs tabular-nums text-text-secondary">
            {String(index).padStart(2, "0")}
          </span>

          <div className="min-w-0">
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={task.completed}
                onChange={handleToggleComplete}
                disabled={loading}
                className="mt-1 h-4 w-4 cursor-pointer accent-accent"
                aria-label={`Mark ${task.title} as ${
                  task.completed ? "incomplete" : "complete"
                }`}
              />
              <div className="min-w-0">
                <h4
                  className={`text-base font-medium ${
                    task.completed
                      ? "text-text-secondary line-through"
                      : "text-text-primary"
                  }`}
                >
                  {task.title}
                </h4>
                {task.description && (
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">
                    {task.description}
                  </p>
                )}
              </div>
            </div>

            <p className="mt-3 pl-7 text-[11px] uppercase tracking-wider text-text-secondary">
              Created{" "}
              {new Date(task.createdAt).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </p>

            {error && <p className="mt-2 pl-7 text-sm text-red-400">{error}</p>}
          </div>

          <div className="flex flex-col items-end gap-3">
            <span
              className={`whitespace-nowrap rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-wider ${
                task.completed
                  ? "border-accent/40 bg-accent/10 text-accent-hover"
                  : "border-border text-text-secondary"
              }`}
            >
              {task.completed ? "Completed" : "In progress"}
            </span>
            <button
              type="button"
              onClick={handleEdit}
              className="text-xs text-text-secondary transition-colors hover:text-accent-hover"
            >
              Edit ↗
            </button>

             <button
                type="button"
                onClick={handleDelete}
                disabled={deleting || loading}
                className="text-xs text-red-400 hover:text-red-300 disabled:opacity-50"
                >
                {deleting ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
