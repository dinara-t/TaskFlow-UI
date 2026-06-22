import type {
  CreateProjectDto,
  Project,
  UpdateProjectDto,
} from "../types/project";
import { http } from "./http-client";

export const projectService = {
  list: () => http<Project[]>("/projects"),

  create: (dto: CreateProjectDto) =>
    http<Project>("/projects", {
      method: "POST",
      body: dto,
    }),

  update: (id: number, dto: UpdateProjectDto) =>
    http<Project>(`/projects/${id}`, {
      method: "PUT",
      body: dto,
    }),

  remove: (id: number) => http<void>(`/projects/${id}`, { method: "DELETE" }),
};