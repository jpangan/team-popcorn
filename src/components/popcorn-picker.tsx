"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Member } from "@/types";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PopcornPickerProps {
  members: Member[];
  currentMember: Member | null;
  isSelecting: boolean;
  remainingCount: number;
  onPick: () => void;
  disabled?: boolean;
}

export function PopcornPicker({
  members,
  currentMember,
  isSelecting,
  remainingCount,
  onPick,
  disabled,
}: PopcornPickerProps) {
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
  const [displayedMember, setDisplayedMember] = useState<Member | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const animationRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  // Wheel-style animation that cycles through members sequentially
  const animateSelection = useCallback(() => {
    if (members.length === 0) return;

    const duration = 3000; // 3 seconds total
    const startTime = performance.now();
    startTimeRef.current = startTime;

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Easing function - starts fast, slows down exponentially
      // Using cubic ease-out for smooth deceleration
      const easeOut = 1 - Math.pow(1 - progress, 4);

      // Calculate how many "spins" we do - starts with many, ends with fewer
      // We want to go through the list multiple times
      const totalRotations = 3 + members.length; // At least 3 full rotations
      const currentPosition = easeOut * totalRotations * members.length;
      const currentIndex = Math.floor(currentPosition) % members.length;

      setHighlightedIndex(currentIndex);
      setDisplayedMember(members[currentIndex]);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    animationRef.current = requestAnimationFrame(animate);
  }, [members]);

  // Start animation when isSelecting becomes true
  useEffect(() => {
    if (isSelecting && members.length > 0) {
      animateSelection();

      return () => {
        if (animationRef.current) {
          cancelAnimationFrame(animationRef.current);
        }
      };
    }
  }, [isSelecting, animateSelection, members.length]);

  // When selection completes, show the actual selected member
  useEffect(() => {
    if (!isSelecting && currentMember) {
      setDisplayedMember(currentMember);
      const index = members.findIndex((m) => m.id === currentMember.id);
      setHighlightedIndex(index);
      setShowConfetti(true);

      const timer = setTimeout(() => setShowConfetti(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [isSelecting, currentMember, members]);

  // Reset when no current member
  useEffect(() => {
    if (!currentMember && !isSelecting) {
      setDisplayedMember(null);
      setHighlightedIndex(-1);
    }
  }, [currentMember, isSelecting]);

  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Main display circle */}
      <div className="relative">
        {/* Outer glow ring */}
        <div
          className={cn(
            "absolute -inset-4 rounded-full transition-all duration-500",
            isSelecting
              ? "bg-gradient-to-r from-primary/20 via-primary/40 to-primary/20 animate-spin-slow blur-md"
              : currentMember
              ? "bg-primary/20 blur-sm"
              : "bg-transparent"
          )}
        />

        {/* Main circle */}
        <div
          className={cn(
            "relative w-36 h-36 rounded-full flex items-center justify-center transition-all duration-300 border-4",
            isSelecting
              ? "bg-gradient-to-br from-background to-muted border-primary/50 scale-105"
              : currentMember
              ? "bg-gradient-to-br from-primary/5 to-primary/10 border-primary"
              : "bg-muted border-muted-foreground/20"
          )}
        >
          {displayedMember ? (
            <div
              key={displayedMember.id}
              className={cn(
                "transition-all",
                isSelecting ? "duration-75" : "duration-300"
              )}
            >
              <Avatar className="w-24 h-24 border-2 border-background shadow-lg">
                <AvatarFallback
                  className={cn(
                    "text-3xl font-bold transition-colors",
                    isSelecting
                      ? "bg-primary/20 text-primary duration-75"
                      : "bg-primary text-primary-foreground duration-300"
                  )}
                >
                  {getInitials(displayedMember.name)}
                </AvatarFallback>
              </Avatar>
            </div>
          ) : (
            <span className="text-5xl">🍿</span>
          )}
        </div>

        {/* Confetti effect */}
        {showConfetti && (
          <div className="absolute inset-0 pointer-events-none overflow-visible">
            {[...Array(12)].map((_, i) => (
              <div
                key={i}
                className="absolute left-1/2 top-1/2 w-2 h-2 rounded-full animate-confetti"
                style={{
                  backgroundColor: [
                    "#f472b6",
                    "#60a5fa",
                    "#34d399",
                    "#fbbf24",
                    "#a78bfa",
                  ][i % 5],
                  animationDelay: `${i * 50}ms`,
                }}
              />
            ))}
          </div>
        )}

        {/* Spinning ring during selection */}
        {isSelecting && (
          <div className="absolute -inset-2">
            <div className="w-full h-full rounded-full border-4 border-transparent border-t-primary border-r-primary/50 animate-spin" />
          </div>
        )}
      </div>

      {/* Name display */}
      <div className="text-center min-h-[4rem]">
        {displayedMember ? (
          <h3
            key={displayedMember.id}
            className={cn(
              "text-2xl font-bold",
              isSelecting && "text-primary"
            )}
          >
            {displayedMember.name}
          </h3>
        ) : isSelecting ? (
          <h3 className="text-xl text-muted-foreground animate-pulse">
            Picking...
          </h3>
        ) : (
          <h3 className="text-xl text-muted-foreground">
            Click to pick who&apos;s next!
          </h3>
        )}
        <p className="text-muted-foreground mt-1">
          {remainingCount} {remainingCount === 1 ? "person" : "people"} remaining
        </p>
      </div>

      {/* Pick button */}
      <Button
        size="lg"
        onClick={onPick}
        disabled={disabled || isSelecting || remainingCount === 0}
        className={cn(
          "px-8 transition-all",
          !disabled && !isSelecting && remainingCount > 0 && "hover:scale-105"
        )}
      >
        {isSelecting ? (
          <>
            <PopcornIcon className="h-5 w-5 mr-2 animate-bounce" />
            Picking...
          </>
        ) : currentMember ? (
          "Pick Next Person"
        ) : (
          <>
            <PopcornIcon className="h-5 w-5 mr-2" />
            Pick First Person
          </>
        )}
      </Button>

      {/* Member chips with smooth highlight */}
      <div className="flex flex-wrap justify-center gap-2 mt-4 max-w-md">
        {members.map((member, index) => {
          const isHighlighted = highlightedIndex === index;
          const isSelected = currentMember?.id === member.id && !isSelecting;

          return (
            <div
              key={member.id}
              className={cn(
                "relative px-4 py-2 rounded-full text-sm font-medium transition-all",
                isHighlighted || isSelected
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground",
                isHighlighted && isSelecting && "scale-110",
                isSelected && "ring-2 ring-offset-2 ring-primary"
              )}
              style={{
                transitionDuration: isSelecting ? "100ms" : "300ms",
              }}
            >
              {member.name}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PopcornIcon({ className }: { className?: string }) {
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
      <path d="M18 8a2 2 0 0 0 0-4 2 2 0 0 0-4 0 2 2 0 0 0-4 0 2 2 0 0 0-4 0 2 2 0 0 0 0 4" />
      <path d="M10 22 9 8" />
      <path d="m14 22 1-14" />
      <path d="M20 8c.5 0 .9.4.9 1v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9c0-.6.4-1 1-1Z" />
    </svg>
  );
}
