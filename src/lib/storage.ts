import { Team, StandupSession, TeamSettings } from "@/types";

const TEAMS_KEY = "team-popcorn-teams";
const STANDUPS_KEY = "team-popcorn-standups";
const SETTINGS_KEY = "team-popcorn-settings";

// Teams
export function getTeams(): Team[] {
  if (typeof window === "undefined") return [];
  const data = localStorage.getItem(TEAMS_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveTeams(teams: Team[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(TEAMS_KEY, JSON.stringify(teams));
}

export function getTeamById(id: string): Team | undefined {
  const teams = getTeams();
  return teams.find((team) => team.id === id);
}

export function createTeam(name: string): Team {
  const teams = getTeams();
  const newTeam: Team = {
    id: crypto.randomUUID(),
    name,
    members: [],
    createdAt: new Date().toISOString(),
  };
  teams.push(newTeam);
  saveTeams(teams);
  return newTeam;
}

export function updateTeam(id: string, updates: Partial<Omit<Team, "id">>): Team | undefined {
  const teams = getTeams();
  const index = teams.findIndex((team) => team.id === id);
  if (index === -1) return undefined;

  teams[index] = { ...teams[index], ...updates };
  saveTeams(teams);
  return teams[index];
}

export function deleteTeam(id: string): boolean {
  const teams = getTeams();
  const filtered = teams.filter((team) => team.id !== id);
  if (filtered.length === teams.length) return false;

  saveTeams(filtered);
  // Also delete associated standups
  const standups = getStandups();
  const filteredStandups = standups.filter((s) => s.teamId !== id);
  saveStandups(filteredStandups);
  return true;
}

// Standups
export function getStandups(): StandupSession[] {
  if (typeof window === "undefined") return [];
  const data = localStorage.getItem(STANDUPS_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveStandups(standups: StandupSession[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STANDUPS_KEY, JSON.stringify(standups));
}

export function getStandupsByTeam(teamId: string): StandupSession[] {
  const standups = getStandups();
  return standups
    .filter((s) => s.teamId === teamId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getStandupById(id: string): StandupSession | undefined {
  const standups = getStandups();
  return standups.find((s) => s.id === id);
}

export function createStandup(teamId: string): StandupSession {
  const standups = getStandups();
  const newStandup: StandupSession = {
    id: crypto.randomUUID(),
    teamId,
    date: new Date().toISOString(),
    entries: [],
  };
  standups.push(newStandup);
  saveStandups(standups);
  return newStandup;
}

export function updateStandup(
  id: string,
  updates: Partial<Omit<StandupSession, "id" | "teamId">>
): StandupSession | undefined {
  const standups = getStandups();
  const index = standups.findIndex((s) => s.id === id);
  if (index === -1) return undefined;

  standups[index] = { ...standups[index], ...updates };
  saveStandups(standups);
  return standups[index];
}

export function deleteStandup(id: string): boolean {
  const standups = getStandups();
  const filtered = standups.filter((s) => s.id !== id);
  if (filtered.length === standups.length) return false;

  saveStandups(filtered);
  return true;
}

// Settings
export const DEFAULT_SETTINGS: Omit<TeamSettings, "teamId"> = {
  standupMode: "full",
  timerDuration: 120, // 2 minutes
};

export function getAllSettings(): TeamSettings[] {
  if (typeof window === "undefined") return [];
  const data = localStorage.getItem(SETTINGS_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveAllSettings(settings: TeamSettings[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function getTeamSettings(teamId: string): TeamSettings {
  const allSettings = getAllSettings();
  const found = allSettings.find((s) => s.teamId === teamId);
  return found || { teamId, ...DEFAULT_SETTINGS };
}

export function updateTeamSettings(
  teamId: string,
  updates: Partial<Omit<TeamSettings, "teamId">>
): TeamSettings {
  const allSettings = getAllSettings();
  const index = allSettings.findIndex((s) => s.teamId === teamId);

  const newSettings: TeamSettings = {
    teamId,
    ...DEFAULT_SETTINGS,
    ...(index !== -1 ? allSettings[index] : {}),
    ...updates,
  };

  if (index === -1) {
    allSettings.push(newSettings);
  } else {
    allSettings[index] = newSettings;
  }

  saveAllSettings(allSettings);
  return newSettings;
}
