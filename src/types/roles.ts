export const ROLES = ["ORG_ADMIN", "EMPLOYEE"] as const;
export type UserRole = (typeof ROLES)[number];
