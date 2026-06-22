export type Project = {
  id: number;
  name: string;
  description: string | null;
};

export type CreateProjectDto = {
  name: string;
  description?: string | null;
};

export type UpdateProjectDto = {
  name: string;
  description?: string | null;
};