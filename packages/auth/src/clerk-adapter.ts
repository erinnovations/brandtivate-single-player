import { auth, clerkClient, currentUser } from "@clerk/nextjs/server";

import {
  type AuthAdapter,
  type AuthMembership,
  type AuthOrg,
  type AuthRole,
  type AuthSession,
  type AuthUser,
  type CreateOrgParams,
  type InviteMemberParams,
  OAUTH_PROVIDERS,
  ROLE_HIERARCHY,
  type UpdateMemberRoleParams,
} from "./adapter";

function mapClerkRole(role: string): AuthRole {
  if (role === "org:admin") {
    return "admin";
  }
  if (role === "org:creator") {
    return "creator";
  }
  return "operator";
}

function toClerkRole(role: AuthRole): string {
  return `org:${role}`;
}

function mapClerkUser(user: {
  emailAddresses: { emailAddress: string }[];
  firstName: string | null;
  id: string;
  imageUrl: string;
  lastName: string | null;
}): AuthUser {
  return {
    id: user.id,
    email: user.emailAddresses[0]?.emailAddress ?? "",
    firstName: user.firstName,
    lastName: user.lastName,
    imageUrl: user.imageUrl,
  };
}

function mapClerkOrg(
  org: { id: string; imageUrl: string; name: string; slug: string | null },
  fallbackSlug = ""
): AuthOrg {
  return {
    id: org.id,
    name: org.name,
    slug: org.slug ?? fallbackSlug,
    imageUrl: org.imageUrl,
  };
}

export const clerkAdapter: AuthAdapter = {
  async getSession(): Promise<AuthSession | null> {
    const session = await auth();
    if (!session.userId) {
      return null;
    }
    return {
      userId: session.userId,
      orgId: session.orgId ?? null,
      orgSlug: session.orgSlug ?? null,
      role: session.orgRole ? mapClerkRole(session.orgRole) : null,
    };
  },

  async getUser(): Promise<AuthUser | null> {
    const user = await currentUser();
    if (!user) {
      return null;
    }
    return mapClerkUser(user);
  },

  async getUserById(userId: string): Promise<AuthUser | null> {
    const client = await clerkClient();
    try {
      const user = await client.users.getUser(userId);
      return mapClerkUser(user);
    } catch {
      return null;
    }
  },

  getSignInUrl(): string {
    return "/sign-in";
  },

  getSignUpUrl(): string {
    return "/sign-up";
  },

  getOAuthProviders() {
    return [...OAUTH_PROVIDERS];
  },

  async createOrg(params: CreateOrgParams): Promise<AuthOrg> {
    const client = await clerkClient();
    const org = await client.organizations.createOrganization({
      name: params.name,
      slug: params.slug,
      createdBy: params.createdBy,
    });
    return mapClerkOrg(org, params.slug);
  },

  async getOrg(orgId: string): Promise<AuthOrg | null> {
    const client = await clerkClient();
    try {
      const org = await client.organizations.getOrganization({
        organizationId: orgId,
      });
      return mapClerkOrg(org);
    } catch {
      return null;
    }
  },

  async listUserOrgs(userId: string): Promise<AuthOrg[]> {
    const client = await clerkClient();
    try {
      const memberships = await client.users.getOrganizationMembershipList({
        userId,
      });
      return memberships.data.map((m) => mapClerkOrg(m.organization));
    } catch {
      return [];
    }
  },

  async inviteMember(params: InviteMemberParams): Promise<void> {
    const client = await clerkClient();
    await client.organizations.createOrganizationInvitation({
      organizationId: params.orgId,
      emailAddress: params.email,
      role: toClerkRole(params.role),
      inviterUserId: (await auth()).userId ?? "",
    });
  },

  async removeMember(orgId: string, userId: string): Promise<void> {
    const client = await clerkClient();
    await client.organizations.deleteOrganizationMembership({
      organizationId: orgId,
      userId,
    });
  },

  async updateMemberRole(params: UpdateMemberRoleParams): Promise<void> {
    const client = await clerkClient();
    await client.organizations.updateOrganizationMembership({
      organizationId: params.orgId,
      userId: params.userId,
      role: toClerkRole(params.role),
    });
  },

  async listMembers(orgId: string): Promise<AuthMembership[]> {
    const client = await clerkClient();
    const members = await client.organizations.getOrganizationMembershipList({
      organizationId: orgId,
    });
    return members.data.map((m) => ({
      userId: m.publicUserData?.userId ?? "",
      orgId,
      role: mapClerkRole(m.role),
    }));
  },

  async checkRole(
    orgId: string,
    userId: string,
    role: AuthRole
  ): Promise<boolean> {
    const client = await clerkClient();
    const members = await client.organizations.getOrganizationMembershipList({
      organizationId: orgId,
    });
    const membership = members.data.find(
      (m) => m.publicUserData?.userId === userId
    );
    if (!membership) {
      return false;
    }

    const memberRole = mapClerkRole(membership.role);
    return ROLE_HIERARCHY.indexOf(memberRole) >= ROLE_HIERARCHY.indexOf(role);
  },
};
