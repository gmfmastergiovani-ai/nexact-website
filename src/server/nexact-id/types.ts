export type NexactIdTokenType = "access" | "refresh";

export type NexactIdJwtPayload = {
  email: string;
  exp: number;
  iat: number;
  jti: string;
  nexactId: string;
  role: string;
  sessionId: string;
  sub: string;
  type: NexactIdTokenType;
};

export type NexactIdClientContext = {
  ipAddress?: string | null;
  userAgent?: string | null;
};

export type NexactIdAuthResponse = {
  accessToken: string;
  emailDelivery?: {
    error?: string;
    id: null | string;
    provider: "disabled" | "resend";
    sent: boolean;
  };
  expiresInSeconds: number;
  refreshToken: string;
  session: {
    expiresAt: string;
    id: string;
  };
  tokenType: "Bearer";
  user: {
    email: string;
    emailVerified: boolean;
    fullName: string;
    id: string;
    nexactId: string;
    role: string;
  };
};

export type NexactIdSessionSummary = {
  createdAt: string;
  expiresAt: string;
  id: string;
  ipAddress?: string | null;
  revokedAt?: string | null;
  userAgent?: string | null;
};
