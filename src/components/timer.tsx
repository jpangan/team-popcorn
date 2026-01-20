"use client";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface TimerProps {
  time: number;
  initialTime: number;
  isRunning: boolean;
  formattedTime: string;
  formattedElapsed: string;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
}

export function Timer({
  time,
  initialTime,
  isRunning,
  formattedTime,
  formattedElapsed,
  onStart,
  onPause,
  onReset,
}: TimerProps) {
  const progress = ((initialTime - time) / initialTime) * 100;
  const isLowTime = time <= 30 && time > 0;
  const isExpired = time === 0;

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        className={cn(
          "text-5xl font-mono font-bold transition-colors",
          isExpired
            ? "text-destructive"
            : isLowTime
            ? "text-orange-500 animate-pulse"
            : "text-foreground"
        )}
      >
        {formattedTime}
      </div>

      <Progress value={progress} className="w-48 h-2" />

      <div className="text-sm text-muted-foreground">
        Elapsed: {formattedElapsed}
      </div>

      <div className="flex gap-2">
        {isRunning ? (
          <Button variant="outline" onClick={onPause}>
            <PauseIcon className="h-4 w-4 mr-2" />
            Pause
          </Button>
        ) : (
          <Button onClick={onStart} disabled={isExpired}>
            <PlayIcon className="h-4 w-4 mr-2" />
            {time === initialTime ? "Start" : "Resume"}
          </Button>
        )}
        <Button variant="ghost" onClick={onReset}>
          <RefreshIcon className="h-4 w-4 mr-2" />
          Reset
        </Button>
      </div>
    </div>
  );
}

function PlayIcon({ className }: { className?: string }) {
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
      <polygon points="6 3 20 12 6 21 6 3" />
    </svg>
  );
}

function PauseIcon({ className }: { className?: string }) {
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
      <rect x="14" y="4" width="4" height="16" rx="1" />
      <rect x="6" y="4" width="4" height="16" rx="1" />
    </svg>
  );
}

function RefreshIcon({ className }: { className?: string }) {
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
      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
      <path d="M3 21v-5h5" />
    </svg>
  );
}
