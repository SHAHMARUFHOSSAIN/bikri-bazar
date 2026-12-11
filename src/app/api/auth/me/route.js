import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";
import { getSessionUser, requireUser } from "@/lib/server/auth";
import { hashPassword, verifyPassword, sanitizeText } from "@/lib/server/security";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ user: null });
    }

    const [addresses, orders, tickets] = await Promise.all([
      prisma.address.findMany({ where: { userId: user.id }, orderBy: { isDefault: "desc" } }),
      prisma.order.findMany({
        where: { userId: user.id, deletedAt: null },
        include: { items: true },
        orderBy: { createdAt: "desc" },
        take: 25,
      }),
      prisma.supportTicket.findMany({
        where: { userId: user.id },
        orderBy: { updatedAt: "desc" },
        take: 15,
      }),
    ]);

    return NextResponse.json({ user, addresses, orders, tickets });
  } catch (err) {
    console.error("GET /api/auth/me error:", err);
    return NextResponse.json({ error: "Failed to load session data." }, { status: 500 });
  }
}

export async function PATCH(req) {
  const { user, errorResponse } = await requireUser();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();

    // Password change request
    if (body.action === "change_password") {
      const currentPassword = String(body.currentPassword || "");
      const newPassword = String(body.newPassword || "");
      if (newPassword.length < 6) {
        return NextResponse.json({ error: "New password must be at least 6 characters." }, { status: 400 });
      }
      const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
      if (dbUser.passwordHash && !(await verifyPassword(currentPassword, dbUser.passwordHash))) {
        return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
      }
      await prisma.user.update({
        where: { id: user.id },
        data: { passwordHash: await hashPassword(newPassword) },
      });
      return NextResponse.json({ success: true, message: "Password updated successfully." });
    }

    // Add or update saved address
    if (body.action === "add_address") {
      const addressData = {
        userId: user.id,
        label: sanitizeText(body.label, 40) || "Home",
        recipientName: sanitizeText(body.recipientName, 100) || user.name,
        phone: sanitizeText(body.phone, 30) || user.phone || "",
        division: sanitizeText(body.division, 60) || "Dhaka (ঢাকা)",
        district: sanitizeText(body.district, 60) || "Dhaka (ঢাকা - City)",
        streetAddress: sanitizeText(body.streetAddress, 400),
        isDefault: Boolean(body.isDefault),
      };
      if (!addressData.streetAddress) {
        return NextResponse.json({ error: "Street address is required." }, { status: 400 });
      }
      if (addressData.isDefault) {
        await prisma.address.updateMany({ where: { userId: user.id }, data: { isDefault: false } });
      }
      const created = await prisma.address.create({ data: addressData });
      return NextResponse.json({ address: created }, { status: 201 });
    }

    if (body.action === "delete_address" && body.addressId) {
      await prisma.address.deleteMany({ where: { id: body.addressId, userId: user.id } });
      return NextResponse.json({ success: true });
    }

    // Update profile
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        name: sanitizeText(body.name, 100) || user.name,
        nameBn: sanitizeText(body.nameBn, 100) || user.nameBn,
        phone: sanitizeText(body.phone, 30) || user.phone,
        avatar: body.avatar ? String(body.avatar).slice(0, 500000) : user.avatar,
      },
      select: {
        id: true, name: true, nameBn: true, email: true, phone: true, avatar: true,
        userType: true, loyaltyPoints: true, storeCredit: true, twoFactorEnabled: true,
      },
    });

    return NextResponse.json({ user: updated });
  } catch (err) {
    console.error("Profile update error:", err);
    return NextResponse.json({ error: "Failed to update account." }, { status: 500 });
  }
}
