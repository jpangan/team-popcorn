"use client";

import { useState } from "react";
import { StandupSession } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface HistoryListProps {
  standups: StandupSession[];
  onDelete: (id: string) => void;
}

export function HistoryList({ standups, onDelete }: HistoryListProps) {
  const [selectedStandup, setSelectedStandup] = useState<StandupSession | null>(
    null
  );
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins === 0) return `${secs}s`;
    return `${mins}m ${secs}s`;
  };

  const getTotalDuration = (standup: StandupSession) => {
    return standup.entries.reduce((acc, entry) => acc + entry.duration, 0);
  };

  if (standups.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No stand-up history yet. Start your first stand-up!
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {standups.map((standup) => (
        <div
          key={standup.id}
          className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer"
          onClick={() => setSelectedStandup(standup)}
        >
          <div>
            <div className="font-medium">{formatDate(standup.date)}</div>
            <div className="text-sm text-muted-foreground">
              {standup.entries.length} participants &bull;{" "}
              {formatDuration(getTotalDuration(standup))} total
            </div>
          </div>
          <Badge variant={standup.completedAt ? "default" : "secondary"}>
            {standup.completedAt ? "Completed" : "In Progress"}
          </Badge>
        </div>
      ))}

      <Dialog
        open={!!selectedStandup}
        onOpenChange={() => setSelectedStandup(null)}
      >
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Stand-up - {selectedStandup && formatDate(selectedStandup.date)}
            </DialogTitle>
            <DialogDescription>
              {selectedStandup && (
                <>
                  Started at {formatTime(selectedStandup.date)}
                  {selectedStandup.completedAt &&
                    ` • Completed at ${formatTime(selectedStandup.completedAt)}`}
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          {selectedStandup && (
            <div className="space-y-6 py-4">
              {selectedStandup.entries.map((entry, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold">{entry.memberName}</h4>
                    <span className="text-sm text-muted-foreground">
                      {formatDuration(entry.duration)}
                    </span>
                  </div>
                  <div className="space-y-3 text-sm">
                    <div>
                      <div className="font-medium text-muted-foreground mb-1">
                        Yesterday
                      </div>
                      <p className="whitespace-pre-wrap">
                        {entry.yesterday || "—"}
                      </p>
                    </div>
                    <div>
                      <div className="font-medium text-muted-foreground mb-1">
                        Today
                      </div>
                      <p className="whitespace-pre-wrap">
                        {entry.today || "—"}
                      </p>
                    </div>
                    {entry.blockers && (
                      <div>
                        <div className="font-medium text-destructive mb-1">
                          Blockers
                        </div>
                        <p className="whitespace-pre-wrap">{entry.blockers}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              <div className="flex justify-end pt-4 border-t">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    setDeleteConfirm(selectedStandup.id);
                    setSelectedStandup(null);
                  }}
                >
                  Delete Stand-up
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Stand-up</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this stand-up record? This action
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (deleteConfirm) {
                  onDelete(deleteConfirm);
                  setDeleteConfirm(null);
                }
              }}
            >
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
