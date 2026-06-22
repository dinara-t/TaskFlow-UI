import type { Task } from "../../types/task";
import TaskItem from "../TaskItem/TaskItem";

type Props = {
  tasks: Task[];
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onArchive: (task: Task) => void;
  onDuplicate: (task: Task) => void;
};

export default function taskList({
  tasks,
  onToggle,
  onEdit,
  onArchive,
  onDuplicate,
}: Props) {
  if (!tasks.length) {
    return (
      <div className="rounded-2xl bg-gray-input/35 p-8 text-sm text-gray-text/70 ring-1 ring-brown/10">
        <div className="flex items-start gap-4">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-orange text-white font-bold shadow-soft">
            ✓
          </div>
          <div>
            <div className="text-base font-semibold text-gray-text">
              No tasks found
            </div>
            <div className="mt-1">
              Try changing filters, or create a new task.
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      {tasks.map((t) => (
        <TaskItem
          key={t.id}
          task={t}
          onToggle={onToggle}
          onEdit={onEdit}
          onArchive={onArchive}
          onDuplicate={onDuplicate}
        />
      ))}
    </div>
  );
}
