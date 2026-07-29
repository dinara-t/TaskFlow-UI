import { useMemo, useState } from "react";
import type { Category } from "../../types/category";
import type { Project } from "../../types/project";
import type {
  CreateTaskDto,
  Task,
  UpdateTaskDto,
  Urgency,
} from "../../types/task";
import Button from "../Button/Button";
import CategorySelect from "../CategorySelect/CategorySelect";
import Input from "../Form/Input";
import { isPositiveInt, minLen } from "../../utils/validators";

type CreateProps = {
  mode: "create";
  teamId: number;
  categories: Category[];
  projects: Project[];
  onSubmit: (dto: CreateTaskDto) => void;
  submitting?: boolean;
};

type EditProps = {
  mode: "edit";
  task: Task;
  categories: Category[];
  projects: Project[];
  onSubmit: (dto: UpdateTaskDto) => void;
  submitting?: boolean;
};

type Props = CreateProps | EditProps;

type FormState = {
  title: string;
  completed: boolean;
  categoryId: number | "";
  projectId: number | "";
  dueDate: string;
  urgency: Urgency | "";
  recurrenceDays: string;
};

function toIsoDate(value: unknown): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed) return "";
  return trimmed.length >= 10 ? trimmed.slice(0, 10) : trimmed;
}

export default function TaskForm(props: Props) {
  const categories = props.categories;
  const projects = props.projects;

  const initial: FormState = useMemo(() => {
    if (props.mode !== "edit") {
      return {
        title: "",
        completed: false,
        categoryId: "",
        projectId: "",
        dueDate: "",
        urgency: "",
        recurrenceDays: "",
      };
    }

    const categoryId: number | "" =
      typeof props.task.category?.id === "number" ? props.task.category.id : "";

    const projectId: number | "" =
      typeof props.task.project?.id === "number" ? props.task.project.id : "";

    return {
      title: props.task.title ?? "",
      completed: Boolean(props.task.completed),
      categoryId,
      projectId,
      dueDate: toIsoDate(props.task.dueDate),
      urgency: (props.task.urgency ?? "") as Urgency | "",
      recurrenceDays:
        typeof props.task.recurrenceDays === "number" &&
        Number.isFinite(props.task.recurrenceDays)
          ? String(props.task.recurrenceDays)
          : "",
    };
  }, [props]);

  const [title, setTitle] = useState(initial.title);
  const [completed, setCompleted] = useState(initial.completed);
  const [categoryId, setCategoryId] = useState<number | "">(
    initial.categoryId,
  );
  const [projectId, setProjectId] = useState<number | "">(initial.projectId);
  const [dueDate, setDueDate] = useState(initial.dueDate);
  const [urgency, setUrgency] = useState<Urgency | "">(initial.urgency);
  const [recurrenceDays, setRecurrenceDays] = useState(
    initial.recurrenceDays,
  );
  const [error, setError] = useState<string | null>(null);

  const defaultCategoryId: number | "" =
    categories.length > 0 ? categories[0].id : "";

  const effectiveCategoryId: number | "" =
    categoryId === "" ? defaultCategoryId : categoryId;

  function submit() {
    setError(null);

    if (!minLen(title, 2)) {
      setError("Title must be longer than 1 character");
      return;
    }

    if (!isPositiveInt(effectiveCategoryId)) {
      setError("Category is required");
      return;
    }

    const recurrence =
      recurrenceDays.trim() === ""
        ? null
        : Number.isFinite(Number(recurrenceDays))
          ? Number(recurrenceDays)
          : null;

    if (
      recurrence !== null &&
      (!Number.isInteger(recurrence) || recurrence < 0)
    ) {
      setError("Recurrence days must be 0 or a positive whole number");
      return;
    }

    const commonDto = {
      title: title.trim(),
      completed: Boolean(completed),
      categoryId: Number(effectiveCategoryId),
      projectId: projectId === "" ? null : Number(projectId),
      dueDate: dueDate.trim() ? dueDate.trim() : null,
      urgency: urgency === "" ? null : urgency,
      recurrenceDays: recurrence,
    };

    if (props.mode === "create") {
      props.onSubmit({
        ...commonDto,
        teamId: props.teamId,
      } satisfies CreateTaskDto);
      return;
    }

    props.onSubmit(commonDto satisfies UpdateTaskDto);
  }

  return (
    <div className="grid gap-3">
      <Input
        label="Title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Enter task title"
      />

      <label className="inline-flex items-center gap-2 text-sm text-gray-text/80">
        <input
          type="checkbox"
          className="h-4 w-4 accent-orange"
          checked={completed}
          onChange={(event) => setCompleted(event.target.checked)}
        />
        Completed
      </label>

      <CategorySelect
        categories={categories}
        value={effectiveCategoryId}
        onChange={setCategoryId}
        label="Category"
      />

      <label className="block">
        <div className="mb-1 text-sm text-gray-text/80">Project</div>
        <select
          aria-label="Project"
          className="w-full rounded-xl bg-white px-3 py-2 text-gray-text ring-1 ring-brown/12 focus-ring"
          value={projectId}
          onChange={(event) =>
            setProjectId(
              event.target.value === "" ? "" : Number(event.target.value),
            )
          }
        >
          <option value="">No project</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>
      </label>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <div className="mb-1 text-sm text-gray-text/80">Due date</div>
          <input
            type="date"
            className="w-full rounded-xl bg-white px-3 py-2 text-gray-text ring-1 ring-brown/12 focus-ring"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
          />
        </label>

        <label className="block">
          <div className="mb-1 text-sm text-gray-text/80">Urgency</div>
          <select
            className="w-full rounded-xl bg-white px-3 py-2 text-gray-text ring-1 ring-brown/12 focus-ring"
            value={urgency}
            onChange={(event) =>
              setUrgency(event.target.value as Urgency | "")
            }
          >
            <option value="">None</option>
            <option value="LOW">LOW</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="HIGH">HIGH</option>
          </select>
        </label>
      </div>

      <Input
        label="Recurrence (days)"
        type="number"
        min={0}
        step={1}
        value={recurrenceDays}
        onChange={(event) => setRecurrenceDays(event.target.value)}
        placeholder="e.g. 7"
      />

      {error ? (
        <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700 ring-1 ring-rose-200">
          {error}
        </div>
      ) : null}

      <div className="flex justify-end">
        <Button onClick={submit} disabled={Boolean(props.submitting)}>
          {props.mode === "create" ? "Create" : "Save"}
        </Button>
      </div>
    </div>
  );
}
