import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";
import { requireUser } from "@/lib/server/auth";
import { generateBase32Secret, buildTotpUri, verifyTotpCode } from "@/lib/server/security";

export async function POST(req) {
  const { user, errorResponse } = await requireUser();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();

    if (body.action === "setup") {
      const secret = generateBase32Secret(20);
      await prisma.user.update({
        where: { id: user.id },
        data: { twoFactorSecret: secret },
      });
      const uri = buildTotpUri(user.email || user.phone || user.name, secret);
      return NextResponse.json({ secret, otpauthUri: uri });
    }

    if (body.action === "enable") {
      const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
      if (!dbUser?.twoFactorSecret) {
        return NextResponse.json({ error: "Run 2FA setup first." }, { status: 400 });
      }
      if (!verifyTotpCode(dbUser.twoFactorSecret, body.code)) {
        return NextResponse.json({ error: "Invalid 6-digit authenticator code." }, { status: 400 });
      }
      await prisma.user.update({
        where: { id: user.id },
        data: { twoFactorEnabled: true },
      });
      return NextResponse.json({ success: true, twoFactorEnabled: true });
    }

    if (body.action === "disable") {
      await prisma.user.update({
        where: { id: user.id },
        data: { twoFactorEnabled: false, twoFactorSecret: null },
      });
      return NextResponse.json({ success: true, twoFactorEnabled: false });
    }

    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  } catch (err) {
    console.error("2FA error:", err);
    return NextResponse.json({ error: "2FA operation failed." }, { status: 500 });
  }
}
