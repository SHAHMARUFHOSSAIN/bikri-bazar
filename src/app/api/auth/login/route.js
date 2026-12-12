import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";
import {
  SESSION_COOKIE_NAME,
  verifyPassword,
  signSessionJwt,
  hashToken,
  getClientIp,
  checkRateLimit,
  verifyTotpCode,
  sanitizeText,
  logAdminActivity,
} from "@/lib/server/security";

export async function POST(req) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`login:${ip}`, 15, 60_000 * 5);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait a few minutes." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const identifier = sanitizeText(body.identifier || body.email || body.phone, 150).toLowerCase();
    const password = String(body.password || "");
    const totpCode = String(body.totpCode || "").trim();

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "Email/phone and password are required." },
        { status: 400 }
      );
    }

    // Check recent failed brute-force attempts per identifier (last 15 mins)
    const fifteenMinAgo = new Date(Date.now() - 15 * 60 * 1000);
    const failedCount = await prisma.loginAttempt.count({
      where: {
        identifier,
        success: false,
        createdAt: { gte: fifteenMinAgo },
      },
    });
    if (failedCount >= 8) {
      return NextResponse.json(
        { error: "Account temporarily locked due to repeated failed attempts. Try again in 15 minutes." },
        { status: 429 }
      );
    }

    const user = await prisma.user.findFirst({
      where: {
        deletedAt: null,
        OR: [{ email: identifier }, { phone: identifier }],
      },
      include: {
        role: {
          include: {
            permissions: { include: { permission: true } },
          },
        },
      },
    });

    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      await prisma.loginAttempt.create({
        data: { identifier, ipAddress: ip, success: false, reason: "INVALID_CREDENTIALS" },
      });
      return NextResponse.json(
        { error: "Invalid email/phone or password." },
        { status: 401 }
      );
    }

    if (user.isBlocked) {
      await prisma.loginAttempt.create({
        data: { identifier, ipAddress: ip, success: false, reason: "BLOCKED_USER" },
      });
      return NextResponse.json(
        { error: "Your account has been suspended. Please contact support." },
        { status: 403 }
      );
    }

    // Enforce TOTP 2FA if enabled
    if (user.twoFactorEnabled) {
      if (!totpCode) {
        return NextResponse.json(
          { requiresTwoFactor: true, message: "2FA verification code required." },
          { status: 200 }
        );
      }
      if (!verifyTotpCode(user.twoFactorSecret, totpCode)) {
        await prisma.loginAttempt.create({
          data: { identifier, ipAddress: ip, success: false, reason: "INVALID_2FA" },
        });
        return NextResponse.json(
          { error: "Invalid 2FA verification code.", requiresTwoFactor: true },
          { status: 401 }
        );
      }
    }

    const token = await signSessionJwt({
      sub: user.id,
      userType: user.userType,
      roleName: user.role?.name || "Customer",
    });
    const tokenHash = hashToken(token);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await prisma.session.create({
      data: {
        userId: user.id,
        tokenHash,
        ipAddress: ip,
        userAgent: req.headers.get("user-agent") || "",
        expiresAt,
      },
    });

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    await prisma.loginAttempt.create({
      data: { identifier, ipAddress: ip, success: true },
    });

    if (user.userType !== "CUSTOMER") {
      await logAdminActivity({
        userId: user.id,
        action: "LOGIN",
        entityType: "User",
        entityId: user.id,
        details: { role: user.role?.name },
        ipAddress: ip,
      });
    }

    const res = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        nameBn: user.nameBn,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        userType: user.userType,
        roleName: user.role?.name || "Customer",
        customerGroup: user.customerGroup,
        loyaltyPoints: user.loyaltyPoints,
        storeCredit: user.storeCredit,
        twoFactorEnabled: user.twoFactorEnabled,
        permissions: user.role?.permissions?.map((rp) => rp.permission.key) || [],
      },
    });

    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Login service is temporarily unavailable. Please try again shortly." },
      { status: 500 }
    );
  }
}
