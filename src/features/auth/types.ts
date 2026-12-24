export type DestinationType = "email" | "phone";

export interface AuthUserSummary {
  id: string;
  fullName: string;
  email: string | null;
  phoneNumber: string | null;
  roles: string[];
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: "Bearer";
  user: AuthUserSummary;
}

export interface GenericMessageResponse {
  message: string;
}

export interface SignupRequest {
  fullName: string;
  email?: string;
  phoneNumber?: string;
  gender?: string;
  dateOfBirth?: string;
  password: string;
  confirmPassword: string;
}

export interface VerifySignupRequest {
  destination: string;
  otp: string;
  deviceInfo?: string;
}

export interface LoginRequest {
  identifier: string;
  password: string;
  deviceInfo?: string;
}
