import type {
  AddTeamMemberDto,
  CreateTeamDto,
  Team,
  TeamMember,
  UpdateTeamDto,
} from "../types/team";
import { http } from "./http-client";

export const teamService = {
  list: () => http<Team[]>("/teams"),

  get: (id: number) => http<Team>(`/teams/${id}`),

  create: (dto: CreateTeamDto) =>
    http<Team>("/teams", {
      method: "POST",
      body: dto,
    }),

  update: (id: number, dto: UpdateTeamDto) =>
    http<Team>(`/teams/${id}`, {
      method: "PUT",
      body: dto,
    }),

  remove: (id: number) => http<void>(`/teams/${id}`, { method: "DELETE" }),

  members: (teamId: number) => http<TeamMember[]>(`/teams/${teamId}/members`),

  addMember: (teamId: number, dto: AddTeamMemberDto) =>
    http<TeamMember>(`/teams/${teamId}/members`, {
      method: "POST",
      body: dto,
    }),

  removeMember: (teamId: number, memberId: number) =>
    http<void>(`/teams/${teamId}/members/${memberId}`, {
      method: "DELETE",
    }),
};