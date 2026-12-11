import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";
import { SESSION_COOKIE_NAME, hashToken } from "@/lib/server/security";

export async function POST() {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (token) {
      await prisma.session.deleteMany({
        where: { tokenHash: hashToken(token) },
      });
    }
  } catch (err) {
    console.error("Logout error:", err);
  }

  const res = NextResponse.json({ success: true });
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
