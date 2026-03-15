import type { AuthRole } from "@brandtivate/auth/adapter";
import { clerkAdapter } from "@brandtivate/auth/clerk";
import { type NextRequest, NextResponse } from "next/server";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ orgId: string }> }
) {
  const session = await clerkAdapter.getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { orgId } = await params;

  const isMember = await clerkAdapter.checkRole(
    orgId,
    session.userId,
    "operator"
  );
  if (!isMember) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const members = await clerkAdapter.listMembers(orgId);

  const enriched = await Promise.all(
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

  return NextResponse.json(enriched);
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ orgId: string }> }
) {
  const session = await clerkAdapter.getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { orgId } = await params;

  const isAdmin = await clerkAdapter.checkRole(orgId, session.userId, "admin");
  if (!isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await request.json()) as {
    email?: string;
    role?: AuthRole;
  };

  if (!body.email) {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }

  const role = body.role ?? "operator";
  const validRoles: AuthRole[] = ["admin", "creator", "operator"];
  if (!validRoles.includes(role)) {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  }

  try {
    await clerkAdapter.inviteMember({ orgId, email: body.email, role });
    return NextResponse.json({ success: true });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to send invite";
    return NextResponse.json({ error: message }, { status: 422 });
  }
}
