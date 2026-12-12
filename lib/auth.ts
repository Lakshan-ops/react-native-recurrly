import { isClerkAPIResponseError } from "@clerk/expo";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Must match the minimum length set in the Clerk Dashboard
 * (User & authentication > Password). The API stays the source of truth:
 * its password-rule errors are shown verbatim.
 */
export const PASSWORD_MIN_LENGTH = 15;
export const CODE_LENGTH = 6;
export const RESEND_COOLDOWN_SECONDS = 30;

export const normalizeEmail = (value: string) => value.trim().toLowerCase();

export const validateEmail = (value: string): string | null => {
  const email = value.trim();
  if (!email) return "Enter your email address.";
  if (!EMAIL_PATTERN.test(email)) return "That email doesn't look right. Check for typos.";
  return null;
};

export const validateSignInPassword = (value: string): string | null =>
  value ? null : "Enter your password.";

export const validateNewPassword = (value: string): string | null => {
  if (!value) return "Create a password to protect your account.";
  if (value.length < PASSWORD_MIN_LENGTH) {
    return `Use at least ${PASSWORD_MIN_LENGTH} characters.`;
  }
  return null;
};

export const validateCode = (value: string): string | null => {
  if (!value) return "Enter the 6-digit code from your email.";
  if (!new RegExp(`^\\d{${CODE_LENGTH}}$`).test(value)) {
    return `The code is ${CODE_LENGTH} digits.`;
  }
  return null;
};

export type PasswordStrength = {
  score: 0 | 1 | 2 | 3;
  label: string;
};

export const getPasswordStrength = (value: string): PasswordStrength => {
  if (!value) return { score: 0, label: "" };
  if (value.length < PASSWORD_MIN_LENGTH) return { score: 1, label: "Too short" };

  const hasMixedCharacters = /[a-z]/.test(value) && /[A-Z]/.test(value) && /\d/.test(value);
  const isLongOrHasSymbol = value.length >= PASSWORD_MIN_LENGTH + 5 || /[^A-Za-z0-9]/.test(value);
  const score = (1 + Number(hasMixedCharacters) + Number(isLongOrHasSymbol)) as 1 | 2 | 3;

  return { score, label: ["", "Weak", "Good", "Strong"][score] };
};

/** Friendlier copy for the auth errors users hit most often. */
const FRIENDLY_MESSAGES: Record<string, string> = {
  form_identifier_not_found: "We couldn't find an account with that email.",
  form_password_incorrect: "That password isn't right. Try again.",
  form_identifier_exists: "An account with this email already exists. Sign in instead.",
  form_password_pwned:
    "This password has appeared in a data breach. Choose a different one to keep your account safe.",
  form_password_compromised:
    "This password has appeared in a data breach. Choose a different one to keep your account safe.",
  form_code_incorrect: "That code isn't right. Check your email and try again.",
  verification_expired: "That code has expired. Request a new one below.",
  verification_failed: "Too many attempts. Request a new code and try again.",
  too_many_requests: "Too many attempts. Wait a moment and try again.",
  user_locked: "Your account is temporarily locked after too many attempts. Try again later.",
  session_exists: "You're already signed in.",
};

type ErrorLike = { code?: string; longMessage?: string; message?: string } | null | undefined;

export const friendlyMessage = (error: ErrorLike): string | null => {
  if (!error) return null;
  if (error.code && FRIENDLY_MESSAGES[error.code]) return FRIENDLY_MESSAGES[error.code];
  return error.longMessage || error.message || null;
};

/** The API error code (e.g. `form_identifier_exists`), when there is one. */
export const getAuthErrorCode = (error: unknown): string | null => {
  if (isClerkAPIResponseError(error)) return error.errors[0]?.code ?? null;
  if (error && typeof error === "object" && "code" in error && typeof error.code === "string") {
    return error.code;
  }
  return null;
};

/** Turns any error returned by the auth SDK into a single, user-facing sentence. */
export const getAuthErrorMessage = (error: unknown): string => {
  const fallback = "Something went wrong. Check your connection and try again.";
  if (!error) return fallback;

  if (isClerkAPIResponseError(error)) {
    return friendlyMessage(error.errors[0]) ?? fallback;
  }

  if (typeof error === "object") {
    return friendlyMessage(error as ErrorLike) ?? fallback;
  }

  return fallback;
};
