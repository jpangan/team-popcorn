"use client";

import { useState } from "react";
import { Member } from "@/types";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface StandupFormProps {
  member: Member;
  onSubmit: (data: { yesterday: string; today: string; blockers: string }) => void;
  onSkip: () => void;
}

export function StandupForm({ member, onSubmit, onSkip }: StandupFormProps) {
  const [yesterday, setYesterday] = useState("");
  const [today, setToday] = useState("");
  const [blockers, setBlockers] = useState("");

  const handleSubmit = () => {
    onSubmit({ yesterday, today, blockers });
    setYesterday("");
    setToday("");
    setBlockers("");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <Avatar>
            <AvatarFallback>
              {member.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase()
                .slice(0, 2)}
            </AvatarFallback>
          </Avatar>
          <span>{member.name}&apos;s Update</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="yesterday">What did you work on yesterday?</Label>
          <Textarea
            id="yesterday"
            placeholder="I worked on..."
            value={yesterday}
            onChange={(e) => setYesterday(e.target.value)}
            rows={3}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="today">What are you working on today?</Label>
          <Textarea
            id="today"
            placeholder="Today I will..."
            value={today}
            onChange={(e) => setToday(e.target.value)}
            rows={3}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="blockers">Any blockers?</Label>
          <Textarea
            id="blockers"
            placeholder="(Optional) I'm blocked by..."
            value={blockers}
            onChange={(e) => setBlockers(e.target.value)}
            rows={2}
          />
        </div>

        <div className="flex gap-2 pt-2">
          <Button onClick={handleSubmit} className="flex-1">
            Submit & Next
          </Button>
          <Button variant="outline" onClick={onSkip}>
            Skip
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
