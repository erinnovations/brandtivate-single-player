"use client";

import type { AuthRole } from "@brandtivate/auth/adapter";
import { AUTH_ROLES } from "@brandtivate/auth/adapter";
import { Button } from "@brandtivate/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@brandtivate/ui/components/dialog";
import { Input } from "@brandtivate/ui/components/input";
import { Label } from "@brandtivate/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@brandtivate/ui/components/select";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface Member {
  email: string;
  firstName: string | null;
  lastName: string | null;
  role: AuthRole;
  userId: string;
}

interface MembersClientProps {
  currentUserId: string;
  isAdmin: boolean;
  members: Member[];
  orgId: string;
}

const ROLE_LABELS: Record<AuthRole, string> = {
  admin: "Admin",
  creator: "Creator",
  operator: "Operator",
};

const ROLE_DESCRIPTIONS: Record<AuthRole, string> = {
  admin: "Full access, manage members and settings",
  creator: "Create and edit projects",
  operator: "Operate games at events",
};

export function MembersClient({
  currentUserId,
  isAdmin,
  members,
  orgId,
}: MembersClientProps) {
  const router = useRouter();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<AuthRole>("operator");
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  async function handleInvite() {
    if (!inviteEmail.trim()) {
      return;
    }
    setInviteLoading(true);
    setInviteError(null);

    try {
      const res = await fetch(`/api/orgs/${orgId}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: inviteEmail, role: inviteRole }),
      });

      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error ?? "Failed to send invite");
      }

      setInviteEmail("");
      setInviteRole("operator");
      setInviteOpen(false);
      router.refresh();
    } catch (err) {
      setInviteError(
        err instanceof Error ? err.message : "Failed to send invite"
      );
    } finally {
      setInviteLoading(false);
    }
  }

  async function handleRoleChange(userId: string, role: AuthRole) {
    setActionLoading(userId);
    try {
      const res = await fetch(`/api/orgs/${orgId}/members/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });

      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error ?? "Failed to update role");
      }

      router.refresh();
    } catch {
      // Revert is handled by refresh
    } finally {
      setActionLoading(null);
    }
  }

  async function handleRemove(userId: string) {
    setActionLoading(userId);
    try {
      const res = await fetch(`/api/orgs/${orgId}/members/${userId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error ?? "Failed to remove member");
      }

      router.refresh();
    } catch {
      // Error silently handled, page refreshes to show current state
    } finally {
      setActionLoading(null);
    }
  }

  function getMemberName(member: Member): string {
    const parts = [member.firstName, member.lastName].filter(Boolean);
    return parts.length > 0 ? parts.join(" ") : member.email;
  }

  return (
    <div className="mt-6 space-y-6">
      {isAdmin && (
        <Dialog onOpenChange={setInviteOpen} open={inviteOpen}>
          <DialogTrigger asChild>
            <Button>Invite Member</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Invite Team Member</DialogTitle>
              <DialogDescription>
                Send an invitation to join your organization.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="invite-email">Email address</Label>
                <Input
                  id="invite-email"
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="colleague@company.com"
                  type="email"
                  value={inviteEmail}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="invite-role">Role</Label>
                <Select
                  onValueChange={(v) => setInviteRole(v as AuthRole)}
                  value={inviteRole}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {AUTH_ROLES.map((role) => (
                      <SelectItem key={role} value={role}>
                        {ROLE_LABELS[role]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-muted-foreground text-xs">
                  {ROLE_DESCRIPTIONS[inviteRole]}
                </p>
              </div>
              {inviteError && (
                <p className="text-destructive text-sm">{inviteError}</p>
              )}
            </div>
            <DialogFooter>
              <Button
                disabled={inviteLoading || !inviteEmail.trim()}
                onClick={handleInvite}
              >
                {inviteLoading ? "Sending..." : "Send Invite"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      <div className="rounded-md border">
        <div className="grid grid-cols-[1fr_120px_80px] gap-4 border-b px-4 py-3 font-medium text-muted-foreground text-sm">
          <span>Member</span>
          <span>Role</span>
          <span />
        </div>
        {members.map((member) => (
          <div
            className="grid grid-cols-[1fr_120px_80px] items-center gap-4 border-b px-4 py-3 last:border-b-0"
            key={member.userId}
          >
            <div className="min-w-0">
              <p className="truncate font-medium text-sm">
                {getMemberName(member)}
                {member.userId === currentUserId && (
                  <span className="ml-1.5 text-muted-foreground text-xs">
                    (you)
                  </span>
                )}
              </p>
              <p className="truncate text-muted-foreground text-xs">
                {member.email}
              </p>
            </div>
            <div>
              {isAdmin && member.userId !== currentUserId ? (
                <Select
                  disabled={actionLoading === member.userId}
                  onValueChange={(v) =>
                    handleRoleChange(member.userId, v as AuthRole)
                  }
                  value={member.role}
                >
                  <SelectTrigger className="h-8 w-full text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {AUTH_ROLES.map((role) => (
                      <SelectItem key={role} value={role}>
                        {ROLE_LABELS[role]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <span className="text-sm">{ROLE_LABELS[member.role]}</span>
              )}
            </div>
            <div>
              {isAdmin && member.userId !== currentUserId && (
                <Button
                  disabled={actionLoading === member.userId}
                  onClick={() => handleRemove(member.userId)}
                  size="sm"
                  variant="ghost"
                >
                  Remove
                </Button>
              )}
            </div>
          </div>
        ))}
        {members.length === 0 && (
          <p className="px-4 py-8 text-center text-muted-foreground text-sm">
            No members found.
          </p>
        )}
      </div>
    </div>
  );
}
