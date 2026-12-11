import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import prisma from "./prisma";
import { SESSION_COOKIE_NAME, verifySessionJwt, hashToken } from "./security";

/**
 * Resolves the currently authenticated user from the HTTP-only session cookie
 * and validates the persisted Session row in MySQL.
 */
export async function getSessionUser() {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const payload = await verifySessionJwt(token);
    if (!payload?.sub) return null;

    const tokenHash = hashToken(token);
    const session = await prisma.session.findUnique({
      where: { tokenHash },
      include: {
        user: {
          include: {
            role: {
              include: {
                permissions: {
                  include: { permission: true },
                },
              },
            },
          },
        },
      },
    });

    if (!session || session.expiresAt < new Date()) {
      return null;
    }

    const user = session.user;
    if (!user || user.deletedAt || user.isBlocked) {
      return null;
    }

    const permissions =
      user.role?.permissions?.map((rp) => rp.permission.key) || [];

    return {
      id: user.id,
      name: user.name,
      nameBn: user.nameBn,
      email: user.email,
      phone: user.phone,
      avatar: user.avatar,
      userType: user.userType,
      roleName: user.role?.name || (user.userType === "CUSTOMER" ? "Customer" : "Staff"),
      customerGroup: user.customerGroup,
      loyaltyPoints: user.loyaltyPoints,
      storeCredit: user.storeCredit,
      twoFactorEnabled: user.twoFactorEnabled,
      permissions,
    };
  } catch (err) {
    console.error("getSessionUser error:", err);
    return null;
  }
}

export function hasPermission(user, requiredPermission) {
  if (!user) return false;
  if (user.userType === "CUSTOMER") return false;
  if (user.roleName === "Super Admin") return true;
  if (!requiredPermission) return true;
  return user.permissions.includes(requiredPermission) || user.permissions.includes("*");
}

export async function requireUser() {
  const user = await getSessionUser();
  if (!user) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      ),
    };
  }
  return { user, errorResponse: null };
}

export async function requireStaffPermission(permissionKey = null) {
  const user = await getSessionUser();
  if (!user) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: "Admin authentication required" },
        { status: 401 }
      ),
    };
  }
  if (user.userType === "CUSTOMER" || !hasPermission(user, permissionKey)) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: `Forbidden: missing permission '${permissionKey || "staff"}'` },
        { status: 403 }
      ),
    };
  }
  return { user, errorResponse: null };
}
