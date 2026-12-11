import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";
import { requireStaffPermission } from "@/lib/server/auth";
import { hashPassword, sanitizeText, logAdminActivity, getClientIp } from "@/lib/server/security";

export async function GET() {
  const { errorResponse } = await requireStaffPermission("roles.manage");
  if (errorResponse) return errorResponse;

  try {
    const [roles, permissions, staffUsers, activityLogs, loginAttempts, errorLogs] = await Promise.all([
      prisma.role.findMany({
        include: {
          permissions: { include: { permission: true } },
          _count: { select: { users: true } },
        },
        orderBy: { createdAt: "asc" },
      }),
      prisma.permission.findMany({ orderBy: [{ module: "asc" }, { key: "asc" }] }),
      prisma.user.findMany({
        where: { userType: { in: ["ADMIN", "STAFF"] }, deletedAt: null },
        select: {
          id: true, name: true, nameBn: true, email: true, phone: true, userType: true,
          isBlocked: true, twoFactorEnabled: true, lastLoginAt: true, createdAt: true,
          role: { select: { id: true, name: true, badge: true, badgeColor: true } },
        },
        orderBy: { createdAt: "asc" },
      }),
      prisma.adminActivityLog.findMany({
        include: { user: { select: { name: true, email: true } } },
        orderBy: { createdAt: "desc" },
        take: 60,
      }),
      prisma.loginAttempt.findMany({
        orderBy: { createdAt: "desc" },
        take: 40,
      }),
      prisma.errorLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 30,
      }),
    ]);

    return NextResponse.json({ roles, permissions, staffUsers, activityLogs, loginAttempts, errorLogs });
  } catch (err) {
    console.error("GET /api/roles error:", err);
    return NextResponse.json({ error: "Failed to load RBAC data." }, { status: 500 });
  }
}

export async function POST(req) {
  const { user, errorResponse } = await requireStaffPermission("roles.manage");
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();

    // Create or update staff user
    if (body.action === "create_staff") {
      const name = sanitizeText(body.name, 100);
      const email = sanitizeText(body.email, 150).toLowerCase();
      const phone = sanitizeText(body.phone, 30) || null;
      const password = String(body.password || "");
      const roleId = body.roleId;

      if (!name || !email || password.length < 6 || !roleId) {
        return NextResponse.json({ error: "Name, email, password (min 6 chars), and role are required." }, { status: 400 });
      }

      const staff = await prisma.user.create({
        data: {
          name,
          nameBn: sanitizeText(body.nameBn, 100) || name,
          email,
          phone,
          passwordHash: await hashPassword(password),
          userType: "STAFF",
          roleId,
          isEmailVerified: true,
        },
        select: { id: true, name: true, email: true, role: true },
      });

      await logAdminActivity({ userId: user.id, action: "CREATE_STAFF_USER", entityType: "User", entityId: staff.id, details: { email }, ipAddress: getClientIp(req) });
      return NextResponse.json({ staff }, { status: 201 });
    }

    // Create custom role
    if (body.action === "create_role") {
      const name = sanitizeText(body.name, 60);
      if (!name) return NextResponse.json({ error: "Role name required." }, { status: 400 });

      const role = await prisma.role.create({
        data: {
          name,
          nameBn: sanitizeText(body.nameBn, 60) || name,
          badge: sanitizeText(body.badge, 30) || "Custom",
          badgeColor: sanitizeText(body.badgeColor, 50) || "bg-slate-700 text-white",
          description: sanitizeText(body.description, 300) || "",
          isSystem: false,
        },
      });

      if (Array.isArray(body.permissionIds)) {
        for (const pId of body.permissionIds) {
          await prisma.rolePermission.create({ data: { roleId: role.id, permissionId: pId } });
        }
      }

      await logAdminActivity({ userId: user.id, action: "CREATE_ROLE", entityType: "Role", entityId: role.name, ipAddress: getClientIp(req) });
      return NextResponse.json({ role }, { status: 201 });
    }

    // Update role permissions
    if (body.action === "update_role_permissions" && body.roleId) {
      const permissionIds = Array.isArray(body.permissionIds) ? body.permissionIds : [];
      await prisma.$transaction(async (tx) => {
        await tx.rolePermission.deleteMany({ where: { roleId: body.roleId } });
        for (const pId of permissionIds) {
          await tx.rolePermission.create({ data: { roleId: body.roleId, permissionId: pId } });
        }
      });
      await logAdminActivity({ userId: user.id, action: "UPDATE_ROLE_PERMS", entityType: "Role", entityId: body.roleId, ipAddress: getClientIp(req) });
      return NextResponse.json({ success: true });
    }

    // Toggle block / change role for staff
    if (body.action === "update_staff" && body.staffId) {
      const updated = await prisma.user.update({
        where: { id: body.staffId },
        data: {
          ...(body.roleId ? { roleId: body.roleId } : {}),
          ...(body.isBlocked !== undefined ? { isBlocked: Boolean(body.isBlocked) } : {}),
        },
      });
      await logAdminActivity({ userId: user.id, action: "UPDATE_STAFF", entityType: "User", entityId: updated.id, ipAddress: getClientIp(req) });
      return NextResponse.json({ staff: updated });
    }

    return NextResponse.json({ error: "Invalid RBAC action." }, { status: 400 });
  } catch (err) {
    console.error("POST /api/roles error:", err);
    return NextResponse.json({ error: err?.message || "RBAC update failed." }, { status: 400 });
  }
}
