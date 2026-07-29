import { useContext } from "react";
import { ActiveTeamContext } from "../context/active-team-context";

export function useActiveTeam() {
  const context = useContext(ActiveTeamContext);

  if (!context) {
    throw new Error(
      "useActiveTeam must be used within ActiveTeamProvider",
    );
  }

  return context;
}