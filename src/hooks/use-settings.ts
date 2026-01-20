"use client";

import { useState, useEffect, useCallback } from "react";
import { TeamSettings, StandupMode } from "@/types";
import { getTeamSettings, updateTeamSettings, DEFAULT_SETTINGS } from "@/lib/storage";

export function useSettings(teamId: string) {
  const [settings, setSettings] = useState<TeamSettings>({
    teamId,
    ...DEFAULT_SETTINGS,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSettings(getTeamSettings(teamId));
    setLoading(false);
  }, [teamId]);

  const updateMode = useCallback(
    (mode: StandupMode) => {
      const updated = updateTeamSettings(teamId, { standupMode: mode });
      setSettings(updated);
      return updated;
    },
    [teamId]
  );

  const updateTimerDuration = useCallback(
    (duration: number) => {
      const updated = updateTeamSettings(teamId, { timerDuration: duration });
      setSettings(updated);
      return updated;
    },
    [teamId]
  );

  const update = useCallback(
    (updates: Partial<Omit<TeamSettings, "teamId">>) => {
      const updated = updateTeamSettings(teamId, updates);
      setSettings(updated);
      return updated;
    },
    [teamId]
  );

  return {
    settings,
    loading,
    updateMode,
    updateTimerDuration,
    update,
  };
}
