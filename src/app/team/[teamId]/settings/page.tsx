"use client";

import { use } from "react";
import { useTeam } from "@/hooks/use-teams";
import { useSettings } from "@/hooks/use-settings";
import { StandupMode } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface SettingsPageProps {
  params: Promise<{ teamId: string }>;
}

const STANDUP_MODES: {
  value: StandupMode;
  label: string;
  description: string;
  icon: string;
}[] = [
  {
    value: "full",
    label: "Full Stand-up",
    description: "Timer + Updates (yesterday, today, blockers)",
    icon: "⏱️",
  },
  {
    value: "updates-only",
    label: "Updates Only",
    description: "Just the updates form, no timer pressure",
    icon: "📝",
  },
  {
    value: "quick",
    label: "Quick Round",
    description: "Just pick who's next - no timer or forms",
    icon: "⚡",
  },
];

const TIMER_PRESETS = [
  { value: 60, label: "1 min" },
  { value: 90, label: "1.5 min" },
  { value: 120, label: "2 min" },
  { value: 180, label: "3 min" },
  { value: 300, label: "5 min" },
];

export default function SettingsPage({ params }: SettingsPageProps) {
  const { teamId } = use(params);
  const { team, loading: teamLoading } = useTeam(teamId);
  const { settings, loading: settingsLoading, updateMode, updateTimerDuration } =
    useSettings(teamId);

  const handleModeChange = (mode: StandupMode) => {
    updateMode(mode);
    const modeLabel = STANDUP_MODES.find((m) => m.value === mode)?.label;
    toast.success(`Stand-up mode changed to ${modeLabel}`);
  };

  const handleTimerChange = (duration: number) => {
    updateTimerDuration(duration);
    toast.success(`Timer set to ${duration / 60} minutes`);
  };

  if (teamLoading || settingsLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </main>
    );
  }

  if (!team) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-4">
        <h1 className="text-2xl font-bold">Team not found</h1>
        <Link href="/">
          <Button>Go Home</Button>
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <Link
            href={`/team/${teamId}`}
            className="text-muted-foreground hover:text-foreground transition-colors mb-4 inline-flex items-center gap-2"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Back to {team.name}
          </Link>
        </div>

        <header className="mb-8">
          <h1 className="text-3xl font-bold mb-1">Settings</h1>
          <p className="text-muted-foreground">
            Configure how stand-ups work for {team.name}
          </p>
        </header>

        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Stand-up Mode</CardTitle>
              <CardDescription>
                Choose how you want to run your daily stand-ups
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {STANDUP_MODES.map((mode) => (
                <button
                  key={mode.value}
                  onClick={() => handleModeChange(mode.value)}
                  className={cn(
                    "w-full p-4 rounded-lg border-2 text-left transition-all",
                    settings.standupMode === mode.value
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  )}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{mode.icon}</span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold">{mode.label}</h3>
                        {settings.standupMode === mode.value && (
                          <CheckIcon className="h-5 w-5 text-primary" />
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {mode.description}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>

          {settings.standupMode === "full" && (
            <Card>
              <CardHeader>
                <CardTitle>Timer Duration</CardTitle>
                <CardDescription>
                  Set how long each person has for their update
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {TIMER_PRESETS.map((preset) => (
                    <Button
                      key={preset.value}
                      variant={
                        settings.timerDuration === preset.value
                          ? "default"
                          : "outline"
                      }
                      onClick={() => handleTimerChange(preset.value)}
                    >
                      {preset.label}
                    </Button>
                  ))}
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <Label htmlFor="custom-timer" className="whitespace-nowrap">
                    Custom (seconds):
                  </Label>
                  <Input
                    id="custom-timer"
                    type="number"
                    min={30}
                    max={600}
                    value={settings.timerDuration}
                    onChange={(e) => {
                      const value = parseInt(e.target.value, 10);
                      if (value >= 30 && value <= 600) {
                        handleTimerChange(value);
                      }
                    }}
                    className="w-24"
                  />
                </div>
              </CardContent>
            </Card>
          )}

          <div className="pt-4">
            <Link href={`/team/${teamId}`}>
              <Button variant="outline" className="w-full">
                Done
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

function ArrowLeftIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="m12 19-7-7 7-7" />
      <path d="M19 12H5" />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}
