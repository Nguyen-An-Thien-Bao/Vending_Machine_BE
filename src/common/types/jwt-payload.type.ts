export interface JwtPayload {
  sub: string; // User email or username
  userId: string;
  scopes: string[];
  sessionId: string;
  exp: number; // Expiration timestamp (Unix time in seconds)
  iss: string; // Issuer (e.g., "thingsboard.io")
  iat: number; // Issued at timestamp (Unix time in seconds)
  firstName: string;
  enabled: boolean;
  isPublic: boolean;
  tenantId: string;
  customerId: string;
}
