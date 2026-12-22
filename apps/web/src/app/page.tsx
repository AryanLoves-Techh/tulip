"use client";

import { useEffect, useState } from "react";
import { getTasks } from "@/services/task.service";
import type { Task } from "@/types/task";

import TaskList from "./components/tasks/TaskList";
import CreateTaskForm from "./components/tasks/CreateTaskForm";

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleTaskCreated = (newTask: Task) => {
    setTasks((previousTasks) => [newTask, ...previousTasks]);
  };

  const completedTasks = tasks.filter((task) => task.completed).length;
  const pendingTasks = tasks.length - completedTasks;

  const handleTaskUpdated = (updatedtask: Task) => {
    setTasks((previousTasks) => 
      previousTasks.map((task) => 
        task.id == updatedtask.id? updatedtask : task
    ))
  };

  const handleTaskDeleted = (taskId: string) => {
    setTasks((previousTasks) =>
      previousTasks.filter((task) => task.id !== taskId)
    );
  };

  const completionRate =
    tasks.length === 0
      ? 0
      : Math.round((completedTasks / tasks.length) * 100);

  useEffect(() => {
    const fetchTask = async () => {
      try {
        const data = await getTasks();
        setTasks(data);
      } catch (err: unknown) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTask();
  }, []);

  return (
    <div className="min-h-screen bg-background text-text-primary md:flex">

      {/* Sidebar */}
      <aside className="w-full border-b border-border bg-surface px-6 py-6 md:min-h-screen md:w-64 md:border-b-0 md:border-r md:px-7">

        {/* Brand */}
        <div className="mb-10">
          <h1 className="text-2xl font-bold tracking-tight">
            tulip<span className="text-accent">.</span>
          </h1>
          <p className="mt-1 text-xs tracking-wide text-text-secondary">
            YOUR PERSONAL WORKSPACE
          </p>
        </div>

        {/* Navigation */}
        <nav>
          <p className="mb-3 text-[10px] font-semibold tracking-[0.2em] text-text-secondary">
            WORKSPACE
          </p>

          <div className="flex items-center gap-3 rounded-lg bg-background px-3 py-3 text-sm font-medium text-text-primary">
            <span className="h-2 w-2 rounded-full bg-accent" />
            My Tasks
          </div>
        </nav>

        {/* Sidebar footer */}
        <div className="mt-10 border-t border-border pt-5 md:mt-auto">
          <p className="text-xs text-text-secondary">
            A little progress every day.
          </p>
        </div>
      </aside>

      {/* Main workspace */}
      <main className="min-w-0 flex-1 px-6 py-10 md:px-12 md:py-14 lg:px-16">

        <div className="mx-auto max-w-5xl">

          {/* Page heading */}
          
          <header className="mb-10">

            <div className="mb-8 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                Your workspace
              </p>

              <span className="rounded-full border border-border px-3 py-1.5 text-xs text-text-secondary">
                Personal space
              </span>
            </div>

            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">

              <div>
                <p className="mb-3 text-sm text-text-secondary">
                  A little progress goes a long way.
                </p>

                <h2 className="text-5xl font-semibold tracking-tighter sm:text-6xl">
                  Make it
                  <br />
                  <span className="text-accent">count.</span>
                </h2>
              </div>

              <div className="max-w-xs sm:pb-2">
                <p className="text-sm leading-7 text-text-secondary">
                  Your ideas deserve a place to grow. Keep track of what matters,
                  focus on the next step, and make today productive.
                </p>
              </div>

            </div>
          </header>


          <section className="mb-12 grid grid-cols-1 gap-4 sm:grid-cols-3">

            {/* Total tasks */}
            <div className="rounded-xl border border-border bg-surface p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-text-secondary">
                Total tasks
              </p>

              <p className="mt-4 text-4xl font-semibold tracking-tight">
                {tasks.length.toString().padStart(2, "0")}
              </p>

              <p className="mt-2 text-xs text-text-secondary">
                Everything on your list
              </p>
            </div>

            {/* Pending tasks */}
            <div className="rounded-xl border border-border bg-surface p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-text-secondary">
                In progress
              </p>

              <p className="mt-4 text-4xl font-semibold tracking-tight">
                {pendingTasks.toString().padStart(2, "0")}
              </p>

              <p className="mt-2 text-xs text-text-secondary">
                Waiting for your attention
              </p>
            </div>

            {/* Completed tasks */}
            <div className="rounded-xl border border-border bg-surface p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-text-secondary">
                Completed
              </p>

              <p className="mt-4 text-4xl font-semibold tracking-tight text-accent">
                {completedTasks.toString().padStart(2, "0")}
              </p>

              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-background">
                <div
                  className="h-full rounded-full bg-accent transition-all duration-500"
                  style={{ width: `${completionRate}%` }}
                />
              </div>

              <p className="mt-2 text-xs text-text-secondary">
                {completionRate}% completion rate
              </p>
            </div>

          </section>


          {/* Create task */}
          <section className="mb-12">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold">
                Create something new
              </h3>
              <span className="text-xs text-text-secondary">
                MAKE IT HAPPEN
              </span>
            </div>

            <CreateTaskForm onTaskCreated={handleTaskCreated} />
          </section>

          {/* Task list */}
          <section>
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-lg font-semibold tracking-tight">
                Your collection
              </h3>

              <span className="text-xs text-text-secondary">
                {tasks.length} {tasks.length === 1 ? "TASK" : "TASKS"}
              </span>
            </div>

            {loading ? (
              <p className="text-sm text-text-secondary">
                Loading your tasks...
              </p>
            ) : error ? (
              <p className="text-sm text-red-400">
                Error: {error}
              </p>
            ) : (
              <TaskList 
                tasks={tasks}
                onTaskUpdated = {handleTaskUpdated} 
                onTaskDeleted={handleTaskDeleted}
              />
            )}
          </section>

        </div>
      </main>
    </div>
  );
}
