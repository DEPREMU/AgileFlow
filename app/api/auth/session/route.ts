import { NextRequest, NextResponse } from "next/server";
import {
  AUTH_COOKIE_NAME,
  getAuthenticatedUser,
  sanitizeUserId,
} from "@/app/lib/server/auth";

export async function GET(request: NextRequest) {
  const userId = getAuthenticatedUser(request);
  return NextResponse.json({ authenticated: Boolean(userId), userId });
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as { userId?: unknown };
  const userId = sanitizeUserId(body.userId);

  if (!userId) {
    return NextResponse.json(
      {
        error:
          "Invalid userId. Use 2-32 chars with letters, numbers, underscore, or dash.",
      },
      { status: 400 },
    );
  }

  const response = NextResponse.json({ authenticated: true, userId });
  response.cookies.set(AUTH_COOKIE_NAME, userId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false, userId: null });
  response.cookies.set(AUTH_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });

  return response;
}
