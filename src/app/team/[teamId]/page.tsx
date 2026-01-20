"use client";

import { use, useState } from "react";
import { useTeam } from "@/hooks/use-teams";
import { useStandupHistory } from "@/hooks/use-standup";
import { MemberList } from "@/components/member-list";
import { HistoryList } from "@/components/history-list";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface TeamPageProps {
  params: Promise<{ teamId: string }>;
}

export default function TeamPage({ params }: TeamPageProps) {
  const { teamId } = use(params);
  const router = useRouter();
  const { team, loading, addMember, removeMember, editMember, updateTeamName } =
    useTeam(teamId);
  const { standups, remove: removeStandup, refresh: refreshHistory } = useStandupHistory(teamId);
  const [isEditingName, setIsEditingName] = useState(false);
  const [editedName, setEditedName] = useState("");

  const handleAddMember = (name: string) => {
    const member = addMember(name);
    if (member) {
      toast.success(`${member.name} added to the team`);
    }
  };

  const handleRemoveMember = (id: string) => {
    const member = team?.members.find((m) => m.id === id);
    if (removeMember(id)) {
      toast.success(`${member?.name} removed from the team`);
    }
  };

  const handleEditMember = (id: string, name: string) => {
    if (editMember(id, { name })) {
      toast.success("Member updated");
    }
  };

  const handleUpdateName = () => {
    if (editedName.trim()) {
      updateTeamName(editedName.trim());
      toast.success("Team name updated");
      setIsEditingName(false);
    }
  };

  const handleDeleteStandup = (id: string) => {
    if (removeStandup(id)) {
      toast.success("Stand-up deleted");
    }
  };

  const openEditNameDialog = () => {
    setEditedName(team?.name || "");
    setIsEditingName(true);
  };

  if (loading) {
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
        <p className="text-muted-foreground">
          This team may have been deleted or doesn&apos;t exist.
        </p>
        <Link href="/">
          <Button>Go Home</Button>
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <Link
            href="/"
            className="text-muted-foreground hover:text-foreground transition-colors mb-4 inline-flex items-center gap-2"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Back to Teams
          </Link>
        </div>

        <header className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-1">{team.name}</h1>
            <p className="text-muted-foreground">
              {team.members.length}{" "}
              {team.members.length === 1 ? "member" : "members"}
            </p>
          </div>
          <div className="flex gap-2">
            <Link href={`/team/${teamId}/settings`}>
              <Button variant="outline" size="icon" title="Settings">
                <SettingsIcon className="h-4 w-4" />
              </Button>
            </Link>
            <Button variant="outline" onClick={openEditNameDialog}>
              Edit Name
            </Button>
            <Link href={`/team/${teamId}/standup`}>
              <Button disabled={team.members.length < 2}>
                Start Stand-up
              </Button>
            </Link>
          </div>
        </header>

        {team.members.length < 2 && (
          <div className="mb-6 p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground">
              Add at least 2 team members to start a stand-up session.
            </p>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Team Members</CardTitle>
              <CardDescription>
                Manage who participates in stand-ups
              </CardDescription>
            </CardHeader>
            <CardContent>
              <MemberList
                members={team.members}
                onAdd={handleAddMember}
                onRemove={handleRemoveMember}
                onEdit={handleEditMember}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Stand-up History</CardTitle>
              <CardDescription>
                View past stand-up sessions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <HistoryList
                standups={standups}
                onDelete={handleDeleteStandup}
              />
            </CardContent>
          </Card>
        </div>

        <Dialog open={isEditingName} onOpenChange={setIsEditingName}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Team Name</DialogTitle>
              <DialogDescription>
                Enter a new name for your team
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-team-name">Team Name</Label>
                <Input
                  id="edit-team-name"
                  value={editedName}
                  onChange={(e) => setEditedName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleUpdateName()}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditingName(false)}>
                Cancel
              </Button>
              <Button onClick={handleUpdateName} disabled={!editedName.trim()}>
                Save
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

function SettingsIcon({ className }: { className?: string }) {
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
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
