import type { PageResponse } from "../types/api";
import type {
  CreateTaskDto,
  Task,
  TaskPagedQuery,
  TaskQuery,
  UpdateTaskDto,
} from "../types/task";
import { http } from "./http-client";
import { toQueryString } from "../utils/query";

function buildTaskQuery(query: TaskQuery | TaskPagedQuery) {
  return toQueryString({
    team: query.team ?? undefined,
    category: query.category ?? undefined,
    project: query.project ?? undefined,
    sortBy: query.sortBy ?? undefined,
    order: query.order ?? undefined,
    overdue: query.overdue ?? undefined,
    dueBefore: query.dueBefore ?? undefined,
    dueAfter: query.dueAfter ?? undefined,
    urgency: query.urgency ?? undefined,
    completed: query.completed ?? undefined,
    page: "page" in query ? (query.page ?? undefined) : undefined,
    size: "size" in query ? (query.size ?? undefined) : undefined,
  });
}

export const taskService = {
  list: (query: TaskQuery) => http<Task[]>(`/tasks${buildTaskQuery(query)}`),

  listPaged: (query: TaskPagedQuery) =>
    http<PageResponse<Task>>(`/tasks/paged${buildTaskQuery(query)}`),

  create: (dto: CreateTaskDto) =>
    http<Task>("/tasks", { method: "POST", body: dto }),

  update: (id: number, dto: UpdateTaskDto) =>
    http<Task>(`/tasks/${id}`, { method: "PUT", body: dto }),

  archive: (id: number) => http<void>(`/tasks/${id}`, { method: "DELETE" }),

  duplicate: (id: number, shiftDays?: number | null) =>
    http<Task>(
      `/tasks/${id}/duplicate${toQueryString({
        shiftDays:
          typeof shiftDays === "number" &&
          Number.isFinite(shiftDays) &&
          shiftDays !== 0
            ? shiftDays
            : undefined,
      })}`,
      { method: "POST" },
    ),
};
