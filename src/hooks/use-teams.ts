"use client";

import { useState, useEffect, useCallback } from "react";
import { Team, Member } from "@/types";
import {
  getTeams,
  getTeamById,
  createTeam,
  updateTeam,
  deleteTeam,
} from "@/lib/storage";

export function useTeams() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTeams(getTeams());
    setLoading(false);
  }, []);

  const refresh = useCallback(() => {
    setTeams(getTeams());
  }, []);

  const addTeam = useCallback((name: string) => {
    const newTeam = createTeam(name);
    setTeams((prev) => [...prev, newTeam]);
    return newTeam;
  }, []);

  const removeTeam = useCallback((id: string) => {
    const success = deleteTeam(id);
    if (success) {
      setTeams((prev) => prev.filter((team) => team.id !== id));
    }
    return success;
  }, []);

  const editTeam = useCallback((id: string, updates: Partial<Omit<Team, "id">>) => {
    const updated = updateTeam(id, updates);
    if (updated) {
      setTeams((prev) => prev.map((team) => (team.id === id ? updated : team)));
    }
    return updated;
  }, []);

  return { teams, loading, addTeam, removeTeam, editTeam, refresh };
}

export function useTeam(teamId: string) {
  const [team, setTeam] = useState<Team | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const found = getTeamById(teamId);
    setTeam(found || null);
    setLoading(false);
  }, [teamId]);

  const refresh = useCallback(() => {
    const found = getTeamById(teamId);
    setTeam(found || null);
  }, [teamId]);

  const addMember = useCallback(
    (name: string) => {
      if (!team) return null;
      const newMember: Member = {
        id: crypto.randomUUID(),
        name,
      };
      const updated = updateTeam(teamId, {
        members: [...team.members, newMember],
      });
      if (updated) {
        setTeam(updated);
      }
      return newMember;
    },
    [team, teamId]
  );

  const removeMember = useCallback(
    (memberId: string) => {
      if (!team) return false;
      const updated = updateTeam(teamId, {
        members: team.members.filter((m) => m.id !== memberId),
      });
      if (updated) {
        setTeam(updated);
        return true;
      }
      return false;
    },
    [team, teamId]
  );

  const editMember = useCallback(
    (memberId: string, updates: Partial<Omit<Member, "id">>) => {
      if (!team) return null;
      const updated = updateTeam(teamId, {
        members: team.members.map((m) =>
          m.id === memberId ? { ...m, ...updates } : m
        ),
      });
      if (updated) {
        setTeam(updated);
        return updated.members.find((m) => m.id === memberId);
      }
      return null;
    },
    [team, teamId]
  );

  const updateTeamName = useCallback(
    (name: string) => {
      const updated = updateTeam(teamId, { name });
      if (updated) {
        setTeam(updated);
      }
      return updated;
    },
    [teamId]
  );

  return {
    team,
    loading,
    addMember,
    removeMember,
    editMember,
    updateTeamName,
    refresh,
  };
}
