import { createContext } from "react";
import type { Team } from "../types/team";

export type ActiveTeamContextValue = {
  teams: Team[];
  activeTeam: Team | null;
  activeTeamId: number | null;
  loading: boolean;
  error: string | null;
  setActiveTeamId: (teamId: number) => void;
  refreshTeams: () => Promise<void>;
};

export const ActiveTeamContext =
  createContext<ActiveTeamContextValue | null>(null);