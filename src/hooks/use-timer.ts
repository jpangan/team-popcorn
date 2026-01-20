"use client";

import { useState, useEffect, useCallback, useRef } from "react";

interface UseTimerOptions {
  initialTime?: number; // seconds
  onComplete?: () => void;
}

export function useTimer({ initialTime = 120, onComplete }: UseTimerOptions = {}) {
  const [time, setTime] = useState(initialTime);
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const start = useCallback(() => {
    if (isRunning) return;
    setIsRunning(true);
    startTimeRef.current = Date.now() - elapsedTime * 1000;
  }, [isRunning, elapsedTime]);

  const pause = useCallback(() => {
    setIsRunning(false);
    clearTimer();
  }, [clearTimer]);

  const reset = useCallback(
    (newTime?: number) => {
      clearTimer();
      setIsRunning(false);
      setTime(newTime ?? initialTime);
      setElapsedTime(0);
      startTimeRef.current = null;
    },
    [clearTimer, initialTime]
  );

  const stop = useCallback(() => {
    clearTimer();
    setIsRunning(false);
    return elapsedTime;
  }, [clearTimer, elapsedTime]);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTime((prev) => {
          if (prev <= 1) {
            clearTimer();
            setIsRunning(false);
            onComplete?.();
            return 0;
          }
          return prev - 1;
        });
        setElapsedTime((prev) => prev + 1);
      }, 1000);
    }

    return () => clearTimer();
  }, [isRunning, clearTimer, onComplete]);

  const formatTime = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  }, []);

  return {
    time,
    elapsedTime,
    isRunning,
    start,
    pause,
    reset,
    stop,
    formatTime,
    formattedTime: formatTime(time),
    formattedElapsed: formatTime(elapsedTime),
  };
}
