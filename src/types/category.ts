export type Category = {
  id: number;
  name: string;
  teamId: number;
  teamName: string;
};

export type CreateCategoryDto = {
  name: string;
  teamId: number;
};

export type UpdateCategoryDto = {
  name: string;
};
