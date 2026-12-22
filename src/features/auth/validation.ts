import type { DestinationType } from "./types";

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const E164_PHONE_REGEX = /^\+[1-9]\d{6,14}$/;
export const OTP_REGEX = /^\d{6}$/;
export const MIN_PASSWORD_LENGTH = 8;

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function normalizePhoneNumber(raw: string): string {
  return raw.trim().replace(/[\s()-]/g, "");
}

export function validateEmail(raw: string): string | null {
  const email = normalizeEmail(raw);
  if (!email) {
    return "Email address is required";
  }
  if (!EMAIL_REGEX.test(email)) {
    return "Enter a valid email address";
  }
  return null;
}

export function validatePhoneNumber(raw: string): string | null {
  const phone = normalizePhoneNumber(raw);
  if (!phone) {
    return "Phone number is required";
  }
  if (!E164_PHONE_REGEX.test(phone)) {
    return "Enter a valid E.164 phone number (e.g. +919876543210)";
  }
  return null;
}

export function normalizeAndValidateDestination(
  raw: string,
  type: DestinationType,
): { value: string; error: string | null } {
  if (type === "email") {
    return {
      value: normalizeEmail(raw),
      error: validateEmail(raw),
    };
  }
  return {
    value: normalizePhoneNumber(raw),
    error: validatePhoneNumber(raw),
  };
}

export function validatePassword(password: string): string | null {
  if (!password) {
    return "Password is required";
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
  }
  return null;
}

export function validateOtp(raw: string): string | null {
  const otp = raw.trim();
  if (!otp) {
    return "Verification code is required";
  }
  if (!OTP_REGEX.test(otp)) {
    return "Enter the 6-digit verification code";
  }
  return null;
}
