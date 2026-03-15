import { auth, clerkClient, currentUser } from "@clerk/nextjs/server";

import type {
  AuthAdapter,
  AuthMembership,
  AuthOrg,
  AuthRole,
  AuthSession,
  AuthUser,
  CreateOrgParams,
  InviteMemberParams,
  OAuthProvider,
  UpdateMemberRoleParams,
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
    return {
      id: user.id,
      email: user.emailAddresses[0]?.emailAddress ?? "",
      firstName: user.firstName,
      lastName: user.lastName,
      imageUrl: user.imageUrl,
    };
  },

  async getUserById(userId: string): Promise<AuthUser | null> {
    const client = await clerkClient();
    try {
      const user = await client.users.getUser(userId);
      return {
        id: user.id,
        email: user.emailAddresses[0]?.emailAddress ?? "",
        firstName: user.firstName,
        lastName: user.lastName,
        imageUrl: user.imageUrl,
      };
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

  getOAuthProviders(): OAuthProvider[] {
    return ["google", "microsoft", "linkedin"];
  },

  async createOrg(params: CreateOrgParams): Promise<AuthOrg> {
    const client = await clerkClient();
    const org = await client.organizations.createOrganization({
      name: params.name,
      slug: params.slug,
      createdBy: params.createdBy,
    });
    return {
      id: org.id,
      name: org.name,
      slug: org.slug ?? params.slug,
      imageUrl: org.imageUrl,
    };
  },

  async getOrg(orgId: string): Promise<AuthOrg | null> {
    const client = await clerkClient();
    try {
      const org = await client.organizations.getOrganization({
        organizationId: orgId,
      });
      return {
        id: org.id,
        name: org.name,
        slug: org.slug ?? "",
        imageUrl: org.imageUrl,
      };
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
      return memberships.data.map((m) => ({
        id: m.organization.id,
        name: m.organization.name,
        slug: m.organization.slug ?? "",
        imageUrl: m.organization.imageUrl,
      }));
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
    const roleHierarchy: AuthRole[] = ["operator", "creator", "admin"];
    return roleHierarchy.indexOf(memberRole) >= roleHierarchy.indexOf(role);
  },
};
