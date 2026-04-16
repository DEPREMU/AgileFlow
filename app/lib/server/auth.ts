import { NextRequest } from "next/server";

export const AUTH_COOKIE_NAME = "agileflow_user";

export function sanitizeUserId(rawValue: unknown): string | null {
  if (typeof rawValue !== "string") {
    return null;
  }

  const trimmed = rawValue.trim();
  if (trimmed.length < 2 || trimmed.length > 32) {
    return null;
  }

  const validPattern = /^[a-zA-Z0-9_-]+$/;
  return validPattern.test(trimmed) ? trimmed : null;
}

export function getAuthenticatedUser(request: NextRequest): string | null {
  const cookieValue = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  return sanitizeUserId(cookieValue);
}
