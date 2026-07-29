import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "../hooks/useAuth";
import { teamService } from "../services/team-services";
import { formatApiError } from "../types/api";
import type { Team } from "../types/team";
import {
  ActiveTeamContext,
  type ActiveTeamContextValue,
} from "./active-team-context";

const ACTIVE_TEAM_STORAGE_KEY = "taskflow_active_team_id";

function readStoredTeamId(): number | null {
  const raw = window.localStorage.getItem(ACTIVE_TEAM_STORAGE_KEY);

  if (!raw) {
    return null;
  }

  const parsed = Number(raw);

  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

export function ActiveTeamProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { isAuthenticated } = useAuth();

  const [teams, setTeams] = useState<Team[]>([]);
  const [activeTeamId, setActiveTeamIdState] =
    useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshTeams = useCallback(async () => {
    if (!isAuthenticated) {
      setTeams([]);
      setActiveTeamIdState(null);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await teamService.list();

      setTeams(data);

      setActiveTeamIdState((currentId) => {
        const storedId = readStoredTeamId();
        const preferredIds = [currentId, storedId];

        for (const preferredId of preferredIds) {
          if (
            preferredId !== null &&
            data.some((team) => team.id === preferredId)
          ) {
            window.localStorage.setItem(
              ACTIVE_TEAM_STORAGE_KEY,
              String(preferredId),
            );

            return preferredId;
          }
        }

        const firstTeamId = data[0]?.id ?? null;

        if (firstTeamId === null) {
          window.localStorage.removeItem(
            ACTIVE_TEAM_STORAGE_KEY,
          );
        } else {
          window.localStorage.setItem(
            ACTIVE_TEAM_STORAGE_KEY,
            String(firstTeamId),
          );
        }

        return firstTeamId;
      });
    } catch (cause) {
      setTeams([]);
      setActiveTeamIdState(null);
      setError(formatApiError(cause));
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void refreshTeams();
  }, [refreshTeams]);

  const setActiveTeamId = useCallback((teamId: number) => {
    if (!Number.isInteger(teamId) || teamId <= 0) {
      return;
    }

    window.localStorage.setItem(
      ACTIVE_TEAM_STORAGE_KEY,
      String(teamId),
    );

    setActiveTeamIdState(teamId);
  }, []);

  const activeTeam = useMemo(
    () =>
      teams.find((team) => team.id === activeTeamId) ?? null,
    [activeTeamId, teams],
  );

  const value = useMemo<ActiveTeamContextValue>(
    () => ({
      teams,
      activeTeam,
      activeTeamId,
      loading,
      error,
      setActiveTeamId,
      refreshTeams,
    }),
    [
      teams,
      activeTeam,
      activeTeamId,
      loading,
      error,
      setActiveTeamId,
      refreshTeams,
    ],
  );

  return (
    <ActiveTeamContext.Provider value={value}>
      {children}
    </ActiveTeamContext.Provider>
  );
}