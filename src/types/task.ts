import type { Category } from "./category";
import type { Project } from "./project";

export type Urgency = "LOW" | "MEDIUM" | "HIGH";

export type Task = {
  id: number;
  title: string;
  completed: boolean;
  archived: boolean;
  dueDate: string | null;
  urgency: Urgency | null;
  recurrenceDays: number | null;
  overdue: boolean;
  teamId: number;
  teamName: string;
  category: Category | null;
  project: Project | null;
};

export type CreateTaskDto = {
  title: string;
  completed: boolean;
  teamId: number;
  categoryId: number;
  projectId?: number | null;
  dueDate?: string | null;
  urgency?: Urgency | null;
  recurrenceDays?: number | null;
};

export type UpdateTaskDto = Partial<Omit<CreateTaskDto, "teamId">>;

export type SortOrder = "ASC" | "DESC";

export type TaskSortBy =
  | "createdAt"
  | "title"
  | "completed"
  | "dueDate"
  | "urgency";

export type TaskQuery = {
  team?: number | null;
  category?: number | null;
  project?: number | null;
  sortBy?: TaskSortBy;
  order?: SortOrder;
  completed?: boolean | null;
  overdue?: boolean | null;
  dueBefore?: string | null;
  dueAfter?: string | null;
  urgency?: Urgency | null;
};

export type TaskPagedQuery = TaskQuery & {
  page?: number;
  size?: number;
};
