export interface Member {
  id: string;
  name: string;
  avatar?: string;
}

export interface Team {
  id: string;
  name: string;
  members: Member[];
  createdAt: string;
}

export interface StandupEntry {
  memberId: string;
  memberName: string;
  yesterday: string;
  today: string;
  blockers: string;
  duration: number; // seconds
}

export interface StandupSession {
  id: string;
  teamId: string;
  date: string;
  entries: StandupEntry[];
  completedAt?: string;
}

export type StandupMode = "full" | "updates-only" | "quick";

export interface TeamSettings {
  teamId: string;
  standupMode: StandupMode;
  timerDuration: number; // seconds
}
