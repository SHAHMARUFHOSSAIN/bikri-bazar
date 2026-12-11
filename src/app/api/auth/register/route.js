import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";
import {
  SESSION_COOKIE_NAME,
  hashPassword,
  signSessionJwt,
  hashToken,
  getClientIp,
  checkRateLimit,
  sanitizeText,
} from "@/lib/server/security";

export async function POST(req) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`register:${ip}`, 10, 60_000 * 10);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const name = sanitizeText(body.name, 100);
    const email = sanitizeText(body.email, 150).toLowerCase() || null;
    const phone = sanitizeText(body.phone, 30) || null;
    const password = String(body.password || "");

    if (!name || (!email && !phone) || password.length < 6) {
      return NextResponse.json(
        { error: "Name, email or phone, and password (min 6 characters) are required." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findFirst({
      where: {
        OR: [
          ...(email ? [{ email }] : []),
          ...(phone ? [{ phone }] : []),
        ],
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "An account with this email or phone already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        name,
        nameBn: sanitizeText(body.nameBn, 100) || name,
        email,
        phone,
        passwordHash,
        userType: "CUSTOMER",
        customerGroup: "REGULAR",
        loyaltyPoints: 50, // Welcome bonus
      },
    });

    const token = await signSessionJwt({
      sub: user.id,
      userType: user.userType,
      roleName: "Customer",
    });

    await prisma.session.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(token),
        ipAddress: ip,
        userAgent: req.headers.get("user-agent") || "",
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    const res = NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.name,
          nameBn: user.nameBn,
          email: user.email,
          phone: user.phone,
          userType: user.userType,
          roleName: "Customer",
          loyaltyPoints: user.loyaltyPoints,
          storeCredit: user.storeCredit,
        },
      },
      { status: 201 }
    );

    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ error: "Registration failed." }, { status: 500 });
  }
}
