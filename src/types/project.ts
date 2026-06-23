export type Project = {
  id: number;
  name: string;
  description: string | null;
  teamId?: number | null;
  teamName?: string | null;
};

export type CreateProjectDto = {
  name: string;
  description: string | null;
  teamId: number;
};

export type UpdateProjectDto = {
  name: string;
  description: string | null;
};