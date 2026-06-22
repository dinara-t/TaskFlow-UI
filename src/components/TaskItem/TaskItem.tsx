import type { Task } from "../../types/task";
import Button from "../Button/Button";

type Props = {
  task: Task;
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onArchive: (task: Task) => void;
  onDuplicate: (task: Task) => void;
};

function pillClass(kind: "neutral" | "warn" | "danger") {
  if (kind === "danger") return "bg-rose-50 text-rose-700 ring-rose-200";
  if (kind === "warn") return "bg-amber-50 text-amber-800 ring-amber-200";
  return "bg-gray-input/35 text-gray-text/70 ring-brown/10";
}

export default function taskItem({
  task,
  onToggle,
  onEdit,
  onArchive,
  onDuplicate,
}: Props) {
  const titleClass = task.completed
    ? "line-through text-gray-text/55"
    : "text-gray-text";

  const showOverdue = Boolean(task.overdue) && !task.completed;

  return (
    <div className="flex items-start justify-between gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-brown/10">
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          className="mt-1 h-4 w-4 accent-orange"
          checked={task.completed}
          onChange={() => onToggle(task)}
          aria-label={`Toggle ${task.title}`}
        />
        <div className="min-w-0">
          <div className={`truncate text-sm font-semibold ${titleClass}`}>
            {task.title}
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
            <span
              className={`rounded-full px-2 py-1 ring-1 ${pillClass("neutral")}`}
            >
              {task.category ? task.category.name : "No category"}
            </span>

            {task.dueDate ? (
              <span
                className={`rounded-full px-2 py-1 ring-1 ${pillClass(
                  showOverdue ? "danger" : "neutral",
                )}`}
              >
                Due {task.dueDate}
              </span>
            ) : null}

            {task.urgency ? (
              <span
                className={`rounded-full px-2 py-1 ring-1 ${pillClass(
                  task.urgency === "HIGH" ? "warn" : "neutral",
                )}`}
              >
                {task.urgency}
              </span>
            ) : null}

            {typeof task.recurrenceDays === "number" &&
            Number.isFinite(task.recurrenceDays) &&
            task.recurrenceDays > 0 ? (
              <span
                className={`rounded-full px-2 py-1 ring-1 ${pillClass(
                  "neutral",
                )}`}
              >
                Every {task.recurrenceDays}d
              </span>
            ) : null}

            {showOverdue ? (
              <span
                className={`rounded-full px-2 py-1 ring-1 ${pillClass("danger")}`}
              >
                Overdue
              </span>
            ) : null}
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-gray-text/55">
            <span>ID: {task.id}</span>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 flex-col items-end gap-2 sm:flex-row sm:items-center">
        <Button variant="secondary" size="sm" onClick={() => onDuplicate(task)}>
          Duplicate
        </Button>
        <Button variant="secondary" size="sm" onClick={() => onEdit(task)}>
          Edit
        </Button>
        <Button variant="danger" size="sm" onClick={() => onArchive(task)}>
          Archive
        </Button>
      </div>
    </div>
  );
}
