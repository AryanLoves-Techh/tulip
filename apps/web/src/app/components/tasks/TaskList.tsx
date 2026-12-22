import type { Task } from "@/types/task";
import TaskCard from "./TaskCard";
import { on } from "node:stream";

interface TaskListProps {
  tasks: Task[];
  onTaskUpdated: (task : Task) => void;
  onTaskDeleted: (taskId: string) => void;
}


export default function TaskList({ tasks, onTaskUpdated, onTaskDeleted, }: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <div className="border-y border-border py-16 text-center">
        <p className="text-2xl font-semibold tracking-tight">
          A fresh beginning.
        </p>

        <p className="mt-3 text-sm text-text-secondary">
          Your task list is empty. Add something you'd like to accomplish.
        </p>
      </div>
    );
  }

  return (
    <div className="border-t border-border">
      {tasks.map((task, index) => (
        <TaskCard
          key={task.id}
          task={task}
          index={index + 1}
          onTaskUpdated = {onTaskUpdated}
          onTaskDeleted={onTaskDeleted}
        />
      ))}
    </div>
  );
}
