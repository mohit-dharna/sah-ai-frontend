import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import type { TokenPair } from "@/features/auth/types";
import { SERVICE_BASE_URLS } from "@/lib/axios";

async function authenticateWithBackend(
  endpoint: string,
  body: Record<string, string | undefined>,
  fallbackError: string,
): Promise<TokenPair> {
  const baseUrl = SERVICE_BASE_URLS.auth;
  const response = await fetch(`${baseUrl}${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok || !payload) {
    console.error("Auth request failed:", payload ?? fallbackError);
    throw new Error(fallbackError);
  }

  return payload as TokenPair;
}

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        mode: { label: "Mode", type: "text" },
        identifier: { label: "Email or Phone", type: "text" },
        password: { label: "Password", type: "password" },
        destination: { label: "Destination", type: "text" },
        otp: { label: "OTP", type: "text" },
        deviceInfo: { label: "Device Info", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials) {
          throw new Error("Missing credentials");
        }

        const mode = credentials.mode || "login";
        const deviceInfo = credentials.deviceInfo || undefined;
        let tokenPair: TokenPair;

        if (mode === "verify-signup") {
          const destination = credentials.destination?.trim();
          const otp = credentials.otp?.trim();
          if (!destination || !otp) {
            throw new Error("Destination and verification code are required");
          }
          tokenPair = await authenticateWithBackend(
            "/auth/signup/verify",
            { destination, otp, deviceInfo },
            "Invalid or expired verification code",
          );
        } else {
          const identifier = credentials.identifier?.trim();
          const password = credentials.password;
          if (!identifier || !password) {
            throw new Error("Email or phone and password are required");
          }
          tokenPair = await authenticateWithBackend(
            "/auth/login",
            { identifier, password, deviceInfo },
            "Invalid credentials",
          );
        }

        return {
          id: tokenPair.user.id,
          name: tokenPair.user.fullName,
          email: tokenPair.user.email,
          user: tokenPair.user,
          accessToken: tokenPair.accessToken,
          refreshToken: tokenPair.refreshToken,
          accessTokenExpires: Date.now() + tokenPair.expiresIn * 1000,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.user = user.user;
        token.accessToken = user.accessToken;
        token.refreshToken = user.refreshToken;
        token.accessTokenExpires = user.accessTokenExpires;
      }
      return token;
    },
    async session({ session, token }) {
      if (token.user) {
        session.user = {
          ...session.user,
          ...token.user,
          name: token.user.fullName,
          email: token.user.email,
        };
      }
      if (token.accessToken) {
        session.accessToken = token.accessToken;
      }
      return session;
    },
  },
};
