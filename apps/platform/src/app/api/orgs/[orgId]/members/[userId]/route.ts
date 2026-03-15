import type { AuthRole } from "@brandtivate/auth/adapter";
import { clerkAdapter } from "@brandtivate/auth/clerk";
import { type NextRequest, NextResponse } from "next/server";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ orgId: string; userId: string }> }
) {
  const session = await clerkAdapter.getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { orgId, userId } = await params;

  const isAdmin = await clerkAdapter.checkRole(orgId, session.userId, "admin");
  if (!isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await request.json()) as { role?: AuthRole };

  if (!body.role) {
    return NextResponse.json({ error: "Role is required" }, { status: 400 });
  }

  const validRoles: AuthRole[] = ["admin", "creator", "operator"];
  if (!validRoles.includes(body.role)) {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  }

  try {
    await clerkAdapter.updateMemberRole({
      orgId,
      userId,
      role: body.role,
    });
    return NextResponse.json({ success: true });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update role";
    return NextResponse.json({ error: message }, { status: 422 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ orgId: string; userId: string }> }
) {
  const session = await clerkAdapter.getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { orgId, userId } = await params;

  const isAdmin = await clerkAdapter.checkRole(orgId, session.userId, "admin");
  if (!isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (userId === session.userId) {
    return NextResponse.json(
      { error: "Cannot remove yourself" },
      { status: 400 }
    );
  }

  try {
    await clerkAdapter.removeMember(orgId, userId);
    return NextResponse.json({ success: true });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to remove member";
    return NextResponse.json({ error: message }, { status: 422 });
  }
}
