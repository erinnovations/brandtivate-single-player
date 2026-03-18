export const AUTH_ROLES = ["admin", "creator", "operator"] as const;
export type AuthRole = (typeof AUTH_ROLES)[number];

export const OAUTH_PROVIDERS = ["google", "microsoft", "linkedin"] as const;
export type OAuthProvider = (typeof OAUTH_PROVIDERS)[number];

export const ROLE_HIERARCHY: readonly AuthRole[] = [
  "operator",
  "creator",
  "admin",
] as const;

export interface AuthUser {
  email: string;
  firstName: string | null;
  id: string;
  imageUrl: string | null;
  lastName: string | null;
}

export interface AuthSession {
  orgId: string | null;
  orgSlug: string | null;
  role: AuthRole | null;
  userId: string;
}

export interface AuthOrg {
  id: string;
  imageUrl: string | null;
  name: string;
  slug: string;
}

export interface AuthMembership {
  orgId: string;
  role: AuthRole;
  userId: string;
}

export interface CreateOrgParams {
  createdBy: string;
  name: string;
  slug: string;
}

export interface InviteMemberParams {
  email: string;
  orgId: string;
  role: AuthRole;
}

export interface UpdateMemberRoleParams {
  orgId: string;
  role: AuthRole;
  userId: string;
}

export interface AuthAdapter {
  /** Check if the current user has the required role */
  checkRole(orgId: string, userId: string, role: AuthRole): Promise<boolean>;

  /** Create an organization */
  createOrg(params: CreateOrgParams): Promise<AuthOrg>;

  /** Get configured OAuth providers */
  getOAuthProviders(): OAuthProvider[];

  /** Get an organization by ID */
  getOrg(orgId: string): Promise<AuthOrg | null>;
  /** Get the current authenticated session (server-side) */
  getSession(): Promise<AuthSession | null>;

  /** Get the sign-in URL */
  getSignInUrl(): string;

  /** Get the sign-up URL */
  getSignUpUrl(): string;

  /** Get the current authenticated user (server-side) */
  getUser(): Promise<AuthUser | null>;

  /** Get a user by their external ID */
  getUserById(userId: string): Promise<AuthUser | null>;

  /** Invite a member to an organization */
  inviteMember(params: InviteMemberParams): Promise<void>;

  /** List members of an organization */
  listMembers(orgId: string): Promise<AuthMembership[]>;

  /** List organizations for the current user */
  listUserOrgs(userId: string): Promise<AuthOrg[]>;

  /** Remove a member from an organization */
  removeMember(orgId: string, userId: string): Promise<void>;

  /** Update a member's role */
  updateMemberRole(params: UpdateMemberRoleParams): Promise<void>;
}
