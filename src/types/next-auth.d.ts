import type { DefaultSession } from "next-auth";
import type { AuthUserSummary } from "@/features/auth/types";

declare module "next-auth" {
  interface Session {
    user: AuthUserSummary & DefaultSession["user"];
    accessToken?: string;
  }

  interface User {
    id: string;
    user: AuthUserSummary;
    accessToken: string;
    refreshToken: string;
    accessTokenExpires: number;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    user: AuthUserSummary;
    accessToken: string;
    refreshToken: string;
    accessTokenExpires: number;
  }
}
