export type TeamMemberRole = "OWNER" | "ADMIN" | "MEMBER";

export type Team = {
  id: number;
  name: string;
  description: string | null;
  ownerId: number;
  ownerEmail: string;
  currentUserRole: TeamMemberRole;
  memberCount: number;
  createdAt: string;
  updatedAt: string;
};

export type CreateTeamDto = {
  name: string;
  description: string | null;
};

export type UpdateTeamDto = {
  name: string;
  description: string | null;
};

export type TeamMember = {
  id: number;
  teamId: number;
  userId: number;
  name: string;
  email: string;
  role: TeamMemberRole;
  createdAt: string;
};

export type AddTeamMemberDto = {
  email: string;
  role: TeamMemberRole;
};