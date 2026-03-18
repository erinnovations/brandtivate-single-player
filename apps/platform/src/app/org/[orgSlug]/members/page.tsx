import { clerkAdapter } from "@brandtivate/auth/clerk";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { MembersClient } from "./members-client";

export default async function MembersPage({
  params,
}: {
  params: Promise<{ orgSlug: string }>;
}) {
  await connection();
  const { orgSlug } = await params;
  const session = await clerkAdapter.getSession();

  if (!session) {
    redirect("/sign-in");
  }

  const orgs = await clerkAdapter.listUserOrgs(session.userId);
  const clerkOrg = orgs.find((o) => o.slug === orgSlug);

  if (!clerkOrg) {
    redirect("/");
  }

  const isAdmin = await clerkAdapter.checkRole(
    clerkOrg.id,
    session.userId,
    "admin"
  );

  const members = await clerkAdapter.listMembers(clerkOrg.id);

  const enrichedMembers = await Promise.all(
    members.map(async (m) => {
      const user = await clerkAdapter.getUserById(m.userId);
      return {
        userId: m.userId,
        role: m.role,
        email: user?.email ?? "",
        firstName: user?.firstName ?? null,
        lastName: user?.lastName ?? null,
        imageUrl: user?.imageUrl ?? null,
      };
    })
  );

  return (
    <div className="max-w-3xl">
      <h1 className="font-semibold text-2xl tracking-tight">Team Members</h1>
      <p className="mt-1 text-muted-foreground">
        Manage your organization&apos;s team members and their roles.
      </p>
      <MembersClient
        currentUserId={session.userId}
        isAdmin={isAdmin}
        members={enrichedMembers}
        orgId={clerkOrg.id}
      />
    </div>
  );
}
