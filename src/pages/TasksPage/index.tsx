import { useCallback, useEffect, useMemo, useState } from "react";
import type { PageResponse } from "../../types/api";
import type { Category } from "../../types/category";
import type { Project } from "../../types/project";
import type {
  CreateTaskDto,
  Task,
  TaskPagedQuery,
  TaskSortBy,
  SortOrder,
  UpdateTaskDto,
  Urgency,
} from "../../types/task";
import { categoryService } from "../../services/category-services";
import { projectService } from "../../services/project-services";
import { taskService } from "../../services/task-services";
import { formatApiError } from "../../types/api";
import TaskFilters from "../../components/TaskFilters/TaskFilters";
import TaskList from "../../components/TaskList/TaskList";
import Button from "../../components/Button/Button";
import Modal from "../../components/Modal/Modal";
import TaskForm from "../../components/TaskForm/TaskForm";
import Pagination from "../../components/Pagination/Pagination";

function StatPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-gray-input/35 px-3 py-2 text-xs text-gray-text/70 ring-1 ring-brown/10">
      <span className="font-semibold text-gray-text">{value}</span> {label}
    </div>
  );
}

type CompletedFilter = "all" | "true" | "false";

const EMPTY_PAGE: PageResponse<Task> = {
  items: [],
  page: 0,
  size: 10,
  totalItems: 0,
  totalPages: 0,
  hasNext: false,
  hasPrevious: false,
};

export default function TasksPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [taskPage, settaskPage] = useState<PageResponse<Task>>(EMPTY_PAGE);
  const [loading, setLoading] = useState(false);
  const [optionsLoading, setOptionsLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const [categoryId, setCategoryId] = useState<number | "">("");
  const [projectId, setProjectId] = useState<number | "">("");
  const [sortBy, setSortBy] = useState<TaskSortBy>("createdAt");
  const [order, setOrder] = useState<SortOrder>("DESC");

  const [completed, setCompleted] = useState<CompletedFilter>("all");
  const [overdue, setOverdue] = useState(false);
  const [urgency, setUrgency] = useState<Urgency | "">("");
  const [dueAfter, setDueAfter] = useState<string>("");
  const [dueBefore, setDueBefore] = useState<string>("");

  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);

  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [activetask, setActivetask] = useState<Task | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const query: TaskPagedQuery = useMemo(() => {
    const completedValue =
      completed === "all" ? null : completed === "true" ? true : false;

    return {
      category: categoryId === "" ? null : categoryId,
      project: projectId === "" ? null : projectId,
      sortBy,
      order,
      completed: completedValue,
      overdue: overdue ? true : null,
      urgency: urgency === "" ? null : urgency,
      dueAfter: dueAfter.trim() ? dueAfter.trim() : null,
      dueBefore: dueBefore.trim() ? dueBefore.trim() : null,
      page,
      size,
    };
  }, [
    categoryId,
    projectId,
    sortBy,
    order,
    completed,
    overdue,
    urgency,
    dueAfter,
    dueBefore,
    page,
    size,
  ]);

  const tasks = taskPage.items;

  const stats = useMemo(() => {
    const total = tasks.length;
    const done = tasks.filter((t) => t.completed).length;
    const open = total - done;
    const overdueCount = tasks.filter((t) => t.overdue && !t.completed).length;
    return { total, done, open, overdueCount };
  }, [tasks]);

  const loadOptions = useCallback(async () => {
    setOptionsLoading(true);
    try {
      const [categoryData, projectData] = await Promise.all([
        categoryService.list(),
        projectService.list(),
      ]);

      setCategories(categoryData);
      setProjects(projectData);
    } catch (e) {
      setErr(formatApiError(e));
    } finally {
      setOptionsLoading(false);
    }
  }, []);

  const loadtasks = useCallback(async () => {
    setErr(null);
    setLoading(true);
    try {
      const data = await taskService.listPaged(query);
      settaskPage(data);
    } catch (e) {
      setErr(formatApiError(e));
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    loadOptions();
  }, [loadOptions]);

  useEffect(() => {
    loadtasks();
  }, [loadtasks]);

  async function refreshCurrentPage() {
    await loadtasks();
  }

  async function toggle(task: Task) {
    setErr(null);
    try {
      await taskService.update(task.id, {
        completed: !task.completed,
      } satisfies UpdateTaskDto);
      await refreshCurrentPage();
    } catch (e) {
      setErr(formatApiError(e));
    }
  }

  async function archive(task: Task) {
    setErr(null);
    try {
      await taskService.archive(task.id);

      const isLastItemOnPage = taskPage.items.length === 1;
      if (isLastItemOnPage && page > 0) {
        setPage((prev) => prev - 1);
        return;
      }

      await refreshCurrentPage();
    } catch (e) {
      setErr(formatApiError(e));
    }
  }

  async function duplicate(task: Task) {
    setErr(null);
    try {
      const shiftDays =
        typeof task.recurrenceDays === "number" &&
        Number.isFinite(task.recurrenceDays)
          ? task.recurrenceDays
          : null;

      await taskService.duplicate(task.id, shiftDays);

      if (page !== 0) {
        setPage(0);
        return;
      }

      await refreshCurrentPage();
    } catch (e) {
      setErr(formatApiError(e));
    }
  }

  function openEdit(task: Task) {
    setActivetask(task);
    setEditOpen(true);
  }

  async function create(dto: CreateTaskDto) {
    setErr(null);
    setSubmitting(true);
    try {
      await taskService.create(dto);
      setCreateOpen(false);

      if (page !== 0) {
        setPage(0);
        return;
      }

      await refreshCurrentPage();
    } catch (e) {
      setErr(formatApiError(e));
    } finally {
      setSubmitting(false);
    }
  }

  async function save(dto: UpdateTaskDto) {
    if (!activetask) return;

    setErr(null);
    setSubmitting(true);
    try {
      await taskService.update(activetask.id, dto);
      setEditOpen(false);
      setActivetask(null);
      await refreshCurrentPage();
    } catch (e) {
      setErr(formatApiError(e));
    } finally {
      setSubmitting(false);
    }
  }

  const pageTotalItems = String(taskPage.totalItems);
  const pageHasData = taskPage.totalItems > 0;

  return (
    <div className="grid gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-text">tasks</h1>
          <div className="mt-2 flex flex-wrap gap-2">
            <StatPill label="on this page" value={String(stats.total)} />
            <StatPill label="open" value={String(stats.open)} />
            <StatPill label="done" value={String(stats.done)} />
            <StatPill label="overdue" value={String(stats.overdueCount)} />
            <StatPill label="overall" value={pageTotalItems} />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            onClick={() => {
              loadOptions();
              loadtasks();
            }}
            disabled={loading || optionsLoading}
          >
            Refresh
          </Button>
          <Button
            onClick={() => setCreateOpen(true)}
            disabled={optionsLoading || categories.length === 0}
          >
            New task
          </Button>
        </div>
      </div>

      <TaskFilters
        categories={categories}
        projects={projects}
        categoryId={categoryId}
        projectId={projectId}
        sortBy={sortBy}
        order={order}
        completed={completed}
        overdue={overdue}
        urgency={urgency}
        dueAfter={dueAfter}
        dueBefore={dueBefore}
        onChange={(next) => {
          setCategoryId(next.categoryId);
          setProjectId(next.projectId);
          setSortBy(next.sortBy);
          setOrder(next.order);
          setCompleted(next.completed);
          setOverdue(next.overdue);
          setUrgency(next.urgency);
          setDueAfter(next.dueAfter);
          setDueBefore(next.dueBefore);
          setPage(0);
        }}
      />

      {err ? (
        <div className="whitespace-pre-line rounded-xl bg-rose-500/10 p-4 text-sm text-rose-700 ring-1 ring-rose-200">
          {err}
        </div>
      ) : null}

      {loading ? (
        <div className="rounded-xl bg-white p-6 text-sm text-gray-text/70 ring-1 ring-brown/10">
          Loading…
        </div>
      ) : (
        <>
          <TaskList
            tasks={tasks}
            onToggle={toggle}
            onEdit={openEdit}
            onArchive={archive}
            onDuplicate={duplicate}
          />

          {pageHasData ? (
            <Pagination
              page={taskPage.page}
              totalPages={taskPage.totalPages}
              totalItems={taskPage.totalItems}
              size={taskPage.size}
              hasNext={taskPage.hasNext}
              hasPrevious={taskPage.hasPrevious}
              onPageChange={setPage}
              onSizeChange={(nextSize) => {
                setSize(nextSize);
                setPage(0);
              }}
              disabled={loading}
            />
          ) : null}
        </>
      )}

      <Modal
        open={createOpen}
        title="Create task"
        onClose={() => (submitting ? null : setCreateOpen(false))}
      >
        <TaskForm
          mode="create"
          categories={categories}
          projects={projects}
          onSubmit={create}
          submitting={submitting}
        />
      </Modal>

      <Modal
        open={editOpen}
        title="Edit task"
        onClose={() => {
          if (submitting) return;
          setEditOpen(false);
          setActivetask(null);
        }}
      >
        {activetask ? (
          <TaskForm
            mode="edit"
            task={activetask}
            categories={categories}
            projects={projects}
            onSubmit={save}
            submitting={submitting}
          />
        ) : null}
      </Modal>
    </div>
  );
}