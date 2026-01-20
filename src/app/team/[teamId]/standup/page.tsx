"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { useTeam } from "@/hooks/use-teams";
import { useStandupSession } from "@/hooks/use-standup";
import { useTimer } from "@/hooks/use-timer";
import { useSettings } from "@/hooks/use-settings";
import { PopcornPicker } from "@/components/popcorn-picker";
import { Timer } from "@/components/timer";
import { StandupForm } from "@/components/standup-form";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import Link from "next/link";

interface StandupPageProps {
  params: Promise<{ teamId: string }>;
}

const MODE_LABELS = {
  full: "Full Stand-up",
  "updates-only": "Updates Only",
  quick: "Quick Round",
};

export default function StandupPage({ params }: StandupPageProps) {
  const { teamId } = use(params);
  const router = useRouter();
  const { team, loading: teamLoading } = useTeam(teamId);
  const { settings, loading: settingsLoading } = useSettings(teamId);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [showExitDialog, setShowExitDialog] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);

  const {
    session,
    remainingMembers,
    currentMember,
    isSelecting,
    isComplete,
    startSession,
    pickNextMember,
    submitEntry,
    completeSession,
    completedCount,
    totalCount,
  } = useStandupSession({
    teamId,
    members: team?.members || [],
  });

  const showTimer = settings.standupMode === "full";
  const showForm = settings.standupMode === "full" || settings.standupMode === "updates-only";

  const timer = useTimer({
    initialTime: settings.timerDuration,
    onComplete: () => {
      if (showTimer) {
        toast.warning("Time's up!");
      }
    },
  });

  const handleStartSession = () => {
    startSession();
    setSessionStarted(true);
  };

  const handlePickMember = async () => {
    if (showTimer) {
      timer.reset(settings.timerDuration);
    }
    setStartTime(Date.now());
    await pickNextMember();
    if (showTimer) {
      timer.start();
    }
  };

  const getDuration = () => {
    if (showTimer) {
      return timer.elapsedTime;
    }
    return Math.floor((Date.now() - startTime) / 1000);
  };

  const handleSubmitEntry = (data: {
    yesterday: string;
    today: string;
    blockers: string;
  }) => {
    const duration = showTimer ? timer.stop() : getDuration();
    submitEntry({ ...data, duration });
    if (showTimer) {
      timer.reset(settings.timerDuration);
    }

    if (remainingMembers.length <= 1) {
      completeSession();
      toast.success("Stand-up complete! Great job, team!");
    } else {
      toast.success(`${currentMember?.name}'s update recorded`);
    }
  };

  const handleSkip = () => {
    const duration = showTimer ? timer.stop() : getDuration();
    submitEntry({
      yesterday: "",
      today: "",
      blockers: "",
      duration,
    });
    if (showTimer) {
      timer.reset(settings.timerDuration);
    }

    if (remainingMembers.length <= 1) {
      completeSession();
      toast.success("Stand-up complete!");
    }
  };

  const handleNext = () => {
    const duration = getDuration();
    submitEntry({
      yesterday: "",
      today: "",
      blockers: "",
      duration,
    });

    if (remainingMembers.length <= 1) {
      completeSession();
      toast.success("Stand-up complete!");
    } else {
      toast.success(`${currentMember?.name} done!`);
    }
  };

  const handleExit = () => {
    if (session && !isComplete) {
      setShowExitDialog(true);
    } else {
      router.push(`/team/${teamId}`);
    }
  };

  const handleConfirmExit = () => {
    router.push(`/team/${teamId}`);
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

  if (team.members.length < 2) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-4">
        <h1 className="text-2xl font-bold">Not enough members</h1>
        <p className="text-muted-foreground">
          You need at least 2 team members to start a stand-up.
        </p>
        <Link href={`/team/${teamId}`}>
          <Button>Add Members</Button>
        </Link>
      </main>
    );
  }

  // Session completed screen
  if (isComplete && session?.completedAt) {
    const totalDuration = session.entries.reduce((acc, e) => acc + e.duration, 0);
    const avgDuration = session.entries.length > 0
      ? Math.round(totalDuration / session.entries.length)
      : 0;

    return (
      <main className="min-h-screen p-8">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <div className="text-6xl mb-4">🎉</div>
            <h1 className="text-3xl font-bold mb-2">Stand-up Complete!</h1>
            <p className="text-muted-foreground">Great job, {team.name}!</p>
          </div>

          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Summary</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-3xl font-bold">{session.entries.length}</div>
                <div className="text-sm text-muted-foreground">Participants</div>
              </div>
              <div>
                <div className="text-3xl font-bold">
                  {Math.floor(totalDuration / 60)}:{(totalDuration % 60)
                    .toString()
                    .padStart(2, "0")}
                </div>
                <div className="text-sm text-muted-foreground">Total Time</div>
              </div>
              <div>
                <div className="text-3xl font-bold">
                  {Math.floor(avgDuration / 60)}:{(avgDuration % 60)
                    .toString()
                    .padStart(2, "0")}
                </div>
                <div className="text-sm text-muted-foreground">Avg per Person</div>
              </div>
            </CardContent>
          </Card>

          {showForm && session.entries.some(e => e.yesterday || e.today || e.blockers) && (
            <div className="space-y-4 mb-8">
              {session.entries.map((entry, index) => (
                <Card key={index}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex items-center justify-between">
                      {entry.memberName}
                      <span className="text-sm font-normal text-muted-foreground">
                        {Math.floor(entry.duration / 60)}:
                        {(entry.duration % 60).toString().padStart(2, "0")}
                      </span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm space-y-2">
                    {entry.yesterday && (
                      <div>
                        <span className="font-medium">Yesterday:</span>{" "}
                        {entry.yesterday}
                      </div>
                    )}
                    {entry.today && (
                      <div>
                        <span className="font-medium">Today:</span> {entry.today}
                      </div>
                    )}
                    {entry.blockers && (
                      <div className="text-destructive">
                        <span className="font-medium">Blockers:</span>{" "}
                        {entry.blockers}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <div className="flex gap-4 justify-center">
            <Link href={`/team/${teamId}`}>
              <Button>Back to Team</Button>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // Pre-session screen
  if (!sessionStarted) {
    return (
      <main className="min-h-screen p-8">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <Link
              href={`/team/${teamId}`}
              className="text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-2"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              Back to {team.name}
            </Link>
          </div>

          <div className="text-center">
            <div className="text-6xl mb-6">🍿</div>
            <h1 className="text-3xl font-bold mb-2">Ready for Stand-up?</h1>
            <p className="text-muted-foreground mb-4">
              {team.members.length} team members will share their updates
            </p>
            <Badge variant="secondary" className="mb-8">
              {MODE_LABELS[settings.standupMode]}
              {settings.standupMode === "full" && ` (${settings.timerDuration / 60}min timer)`}
            </Badge>

            <Card className="mb-8 text-left">
              <CardHeader>
                <CardTitle>Participants</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {team.members.map((member) => (
                    <div
                      key={member.id}
                      className="px-3 py-1 rounded-full bg-muted text-sm"
                    >
                      {member.name}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="flex flex-col gap-3 items-center">
              <Button size="lg" onClick={handleStartSession}>
                Start Stand-up
              </Button>
              <Link
                href={`/team/${teamId}/settings`}
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                Change settings
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  // Active session screen
  return (
    <main className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">{team.name} Stand-up</h1>
            <p className="text-muted-foreground">
              {completedCount} of {totalCount} complete
              <Badge variant="outline" className="ml-2">
                {MODE_LABELS[settings.standupMode]}
              </Badge>
            </p>
          </div>
          <Button variant="outline" onClick={handleExit}>
            Exit
          </Button>
        </div>

        <Progress value={(completedCount / totalCount) * 100} className="mb-8 h-2" />

        <div className={showForm ? "grid gap-8 lg:grid-cols-2" : ""}>
          <div className="flex flex-col items-center justify-center p-8 border rounded-lg bg-card">
            <PopcornPicker
              members={remainingMembers}
              currentMember={currentMember}
              isSelecting={isSelecting}
              remainingCount={remainingMembers.length}
              onPick={handlePickMember}
              disabled={!!currentMember && !isComplete}
            />

            {/* Quick mode: just show Next button */}
            {settings.standupMode === "quick" && currentMember && (
              <div className="mt-6">
                <Button size="lg" onClick={handleNext}>
                  Done - Pick Next
                </Button>
              </div>
            )}
          </div>

          {showForm && (
            <div className="space-y-6">
              {currentMember && (
                <>
                  {showTimer && (
                    <div className="flex justify-center p-4 border rounded-lg bg-card">
                      <Timer
                        time={timer.time}
                        initialTime={settings.timerDuration}
                        isRunning={timer.isRunning}
                        formattedTime={timer.formattedTime}
                        formattedElapsed={timer.formattedElapsed}
                        onStart={timer.start}
                        onPause={timer.pause}
                        onReset={() => timer.reset(settings.timerDuration)}
                      />
                    </div>
                  )}

                  <StandupForm
                    member={currentMember}
                    onSubmit={handleSubmitEntry}
                    onSkip={handleSkip}
                  />
                </>
              )}

              {!currentMember && !isComplete && remainingMembers.length > 0 && (
                <div className="text-center p-8 border rounded-lg bg-card">
                  <p className="text-muted-foreground">
                    Click &quot;Pick First Person&quot; to begin!
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        <Dialog open={showExitDialog} onOpenChange={setShowExitDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Exit Stand-up?</DialogTitle>
              <DialogDescription>
                The stand-up is still in progress. Your progress will be saved,
                but the session will remain incomplete.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowExitDialog(false)}>
                Continue Stand-up
              </Button>
              <Button variant="destructive" onClick={handleConfirmExit}>
                Exit Anyway
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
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
