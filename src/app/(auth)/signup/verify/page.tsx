"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Flex, Form, Spin } from "antd";
import { useSignupMutation } from "@/features/auth/authApi";
import {
  OtpVerificationForm,
  type OtpFormValues,
  validateOtp,
} from "@/features/auth/components/OtpVerificationForm";
import type { DestinationType, SignupRequest } from "@/features/auth/types";
import { useAuth } from "@/features/auth/useAuth";

export const PENDING_SIGNUP_STORAGE_KEY = "sahai_pending_signup";
const RESEND_COOLDOWN_SECONDS = 30;

interface PendingSignupState {
  destination: string;
  mode: DestinationType;
  payload?: SignupRequest;
  message?: string;
}

function extractRtkErrorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === "object" && "message" in err) {
    const msg = (err as { message?: unknown }).message;
    if (typeof msg === "string" && msg.trim()) {
      return msg;
    }
  }
  return fallback;
}

export default function SignupVerifyPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [form] = Form.useForm<OtpFormValues>();
  const [signup, { isLoading: isResending }] = useSignupMutation();

  const [pending, setPending] = useState<PendingSignupState | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);
  const [verifying, setVerifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const verifiedRef = useRef(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(PENDING_SIGNUP_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PendingSignupState;
        if (parsed?.destination) {
          setPending(parsed);
        }
      }
    } catch {
      // Ignore malformed storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isAuthLoading && isAuthenticated && !verifiedRef.current) {
      router.replace("/profile");
    }
  }, [isAuthenticated, isAuthLoading, router]);

  useEffect(() => {
    if (
      hydrated &&
      !pending &&
      !isAuthLoading &&
      !isAuthenticated &&
      !verifiedRef.current
    ) {
      router.replace("/signup");
    }
  }, [hydrated, pending, isAuthLoading, isAuthenticated, router]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleBackToSignup = () => {
    router.push("/signup");
  };

  const handleResendOtp = async () => {
    if (!pending?.payload || cooldown > 0 || isResending) return;
    setErrorMessage(null);
    try {
      await signup(pending.payload).unwrap();
      setCooldown(RESEND_COOLDOWN_SECONDS);
      form.resetFields();
    } catch (err) {
      setErrorMessage(
        extractRtkErrorMessage(
          err,
          "Unable to resend OTP right now. Please try again.",
        ),
      );
    }
  };

  const handleVerifyFinish = async (values: OtpFormValues) => {
    if (!pending?.destination) return;
    setErrorMessage(null);

    const otpError = validateOtp(values.otp ?? "");
    if (otpError) {
      setErrorMessage(otpError);
      return;
    }

    setVerifying(true);
    try {
      const result = await signIn("credentials", {
        mode: "verify-signup",
        destination: pending.destination,
        otp: values.otp.trim(),
        deviceInfo:
          typeof navigator !== "undefined" ? navigator.userAgent : undefined,
        redirect: false,
      });

      if (!result || result.error) {
        setErrorMessage(
          result?.error || "Incorrect OTP. Please check and try again.",
        );
        return;
      }

      verifiedRef.current = true;
      sessionStorage.removeItem(PENDING_SIGNUP_STORAGE_KEY);
      router.replace("/signup/area-profile");
    } catch {
      setErrorMessage("Unable to verify OTP right now. Please try again.");
    } finally {
      setVerifying(false);
    }
  };

  if (!hydrated || isAuthLoading || isAuthenticated || !pending) {
    return (
      <Flex justify="center" align="center" style={{ minHeight: 220 }}>
        <Spin size="large" />
      </Flex>
    );
  }

  return (
    <OtpVerificationForm
      form={form}
      variant="signup"
      destination={pending.destination}
      destinationType={pending.mode}
      cooldown={cooldown}
      submitting={verifying}
      resending={isResending}
      canResend={Boolean(pending.payload)}
      errorMessage={errorMessage}
      onClearError={() => setErrorMessage(null)}
      onFinish={handleVerifyFinish}
      onResend={handleResendOtp}
      onChangeDestination={handleBackToSignup}
      onBack={handleBackToSignup}
    />
  );
}
