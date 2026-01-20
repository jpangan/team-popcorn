"use client";

import { useState, useEffect, useCallback } from "react";
import { StandupSession, StandupEntry, Member } from "@/types";
import {
  getStandupsByTeam,
  getStandupById,
  createStandup,
  updateStandup,
  deleteStandup,
} from "@/lib/storage";

export function useStandupHistory(teamId: string) {
  const [standups, setStandups] = useState<StandupSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setStandups(getStandupsByTeam(teamId));
    setLoading(false);
  }, [teamId]);

  const refresh = useCallback(() => {
    setStandups(getStandupsByTeam(teamId));
  }, [teamId]);

  const remove = useCallback((id: string) => {
    const success = deleteStandup(id);
    if (success) {
      setStandups((prev) => prev.filter((s) => s.id !== id));
    }
    return success;
  }, []);

  return { standups, loading, refresh, remove };
}

interface UseStandupSessionOptions {
  teamId: string;
  members: Member[];
}

export function useStandupSession({ teamId, members }: UseStandupSessionOptions) {
  const [session, setSession] = useState<StandupSession | null>(null);
  const [remainingMembers, setRemainingMembers] = useState<Member[]>([]);
  const [currentMember, setCurrentMember] = useState<Member | null>(null);
  const [isSelecting, setIsSelecting] = useState(false);

  const startSession = useCallback(() => {
    const newSession = createStandup(teamId);
    setSession(newSession);
    setRemainingMembers([...members]);
    setCurrentMember(null);
    return newSession;
  }, [teamId, members]);

  const pickNextMember = useCallback(() => {
    if (remainingMembers.length === 0) return null;

    setIsSelecting(true);

    // Simulate a "slot machine" effect by cycling through members
    return new Promise<Member>((resolve) => {
      const duration = 2000; // 2 seconds of animation
      const interval = 100; // Update every 100ms
      const iterations = duration / interval;
      let count = 0;

      const animate = setInterval(() => {
        const randomIndex = Math.floor(Math.random() * remainingMembers.length);
        setCurrentMember(remainingMembers[randomIndex]);
        count++;

        if (count >= iterations) {
          clearInterval(animate);
          // Final selection
          const finalIndex = Math.floor(Math.random() * remainingMembers.length);
          const selected = remainingMembers[finalIndex];
          setCurrentMember(selected);
          setIsSelecting(false);
          resolve(selected);
        }
      }, interval);
    });
  }, [remainingMembers]);

  const submitEntry = useCallback(
    (entry: Omit<StandupEntry, "memberId" | "memberName">) => {
      if (!session || !currentMember) return null;

      const fullEntry: StandupEntry = {
        ...entry,
        memberId: currentMember.id,
        memberName: currentMember.name,
      };

      const updatedSession = updateStandup(session.id, {
        entries: [...session.entries, fullEntry],
      });

      if (updatedSession) {
        setSession(updatedSession);
        setRemainingMembers((prev) =>
          prev.filter((m) => m.id !== currentMember.id)
        );
        setCurrentMember(null);
      }

      return updatedSession;
    },
    [session, currentMember]
  );

  const completeSession = useCallback(() => {
    if (!session) return null;

    const completed = updateStandup(session.id, {
      completedAt: new Date().toISOString(),
    });

    if (completed) {
      setSession(completed);
    }

    return completed;
  }, [session]);

  const resetSession = useCallback(() => {
    setSession(null);
    setRemainingMembers([]);
    setCurrentMember(null);
    setIsSelecting(false);
  }, []);

  return {
    session,
    remainingMembers,
    currentMember,
    isSelecting,
    isComplete: remainingMembers.length === 0 && session !== null,
    startSession,
    pickNextMember,
    submitEntry,
    completeSession,
    resetSession,
    completedCount: session?.entries.length ?? 0,
    totalCount: members.length,
  };
}

export function useStandupDetail(standupId: string) {
  const [standup, setStandup] = useState<StandupSession | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const found = getStandupById(standupId);
    setStandup(found || null);
    setLoading(false);
  }, [standupId]);

  return { standup, loading };
}
