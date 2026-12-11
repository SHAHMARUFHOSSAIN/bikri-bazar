import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";
import { requireStaffPermission } from "@/lib/server/auth";
import { sanitizeText, logAdminActivity, getClientIp } from "@/lib/server/security";

// Public GET returns enabled gateways without secret configs; staff gets full list
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const scope = searchParams.get("scope") || "public";

    if (scope === "admin") {
      const { errorResponse } = await requireStaffPermission("payments.manage");
      if (errorResponse) return errorResponse;

      const [gateways, transactions, refunds] = await Promise.all([
        prisma.paymentGatewayConfig.findMany({ orderBy: { sortOrder: "asc" } }),
        prisma.paymentTransaction.findMany({
          include: { order: { select: { orderNumber: true, customerName: true, customerPhone: true, total: true } } },
          orderBy: { createdAt: "desc" },
          take: 80,
        }),
        prisma.refund.findMany({
          include: { order: { select: { orderNumber: true, customerName: true } } },
          orderBy: { createdAt: "desc" },
          take: 50,
        }),
      ]);

      return NextResponse.json({ gateways, transactions, refunds });
    }

    const gateways = await prisma.paymentGatewayConfig.findMany({
      where: { isEnabled: true },
      select: {
        id: true, code: true, name: true, nameBn: true,
        description: true, descriptionBn: true, badgeEn: true, badgeBn: true, sortOrder: true,
      },
      orderBy: { sortOrder: "asc" },
    });
    return NextResponse.json({ gateways });
  } catch (err) {
    console.error("GET /api/payments error:", err);
    return NextResponse.json({ error: "Failed to load payment data." }, { status: 500 });
  }
}

export async function POST(req) {
  const { user, errorResponse } = await requireStaffPermission("payments.manage");
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const { action } = body;

    if (action === "toggle_gateway" || action === "update_gateway") {
      const updated = await prisma.paymentGatewayConfig.update({
        where: { id: body.gatewayId },
        data: {
          ...(body.isEnabled !== undefined ? { isEnabled: Boolean(body.isEnabled) } : {}),
          ...(body.isSandbox !== undefined ? { isSandbox: Boolean(body.isSandbox) } : {}),
          ...(body.configJson !== undefined ? { configJson: typeof body.configJson === "string" ? body.configJson : JSON.stringify(body.configJson) } : {}),
        },
      });
      await logAdminActivity({ userId: user.id, action: "UPDATE_GATEWAY", entityType: "PaymentGatewayConfig", entityId: updated.code, ipAddress: getClientIp(req) });
      return NextResponse.json({ gateway: updated });
    }

    // Explicit Admin Verification of Pending/Manual Transaction (Never auto-mark paid without verification)
    if (action === "verify_transaction") {
      const { transactionId, approve, transactionRef } = body;
      const txn = await prisma.paymentTransaction.findUnique({ where: { id: transactionId } });
      if (!txn) return NextResponse.json({ error: "Transaction not found." }, { status: 404 });

      const nextStatus = approve ? "VERIFIED" : "FAILED";
      await prisma.$transaction(async (tx) => {
        await tx.paymentTransaction.update({
          where: { id: txn.id },
          data: {
            status: nextStatus,
            ...(transactionRef ? { transactionRef: sanitizeText(transactionRef, 100) } : {}),
            verifiedById: user.id,
            verifiedAt: new Date(),
          },
        });
        await tx.order.update({
          where: { id: txn.orderId },
          data: { paymentStatus: approve ? "PAID" : "FAILED" },
        });
      });

      await logAdminActivity({ userId: user.id, action: `TXN_${nextStatus}`, entityType: "PaymentTransaction", entityId: txn.id, ipAddress: getClientIp(req) });
      return NextResponse.json({ success: true });
    }

    // Refund Creation / Processing
    if (action === "create_refund") {
      const order = await prisma.order.findFirst({
        where: { OR: [{ id: body.orderId }, { orderNumber: body.orderNumber || body.orderId }] },
      });
      if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });

      const amount = Math.min(order.total, Math.max(1, Number(body.amount || order.total)));
      const refund = await prisma.$transaction(async (tx) => {
        const ref = await tx.refund.create({
          data: {
            orderId: order.id,
            amount,
            reason: sanitizeText(body.reason, 400) || "Customer refund request",
            method: sanitizeText(body.method, 50) || "bKash",
            status: body.processImmediately ? "PROCESSED" : "PENDING",
            processedById: body.processImmediately ? user.id : null,
            processedAt: body.processImmediately ? new Date() : null,
          },
        });
        if (body.processImmediately) {
          await tx.order.update({
            where: { id: order.id },
            data: {
              status: "REFUNDED",
              paymentStatus: amount >= order.total ? "REFUNDED" : "PARTIALLY_REFUNDED",
            },
          });
          if (body.method === "Store Credit" && order.userId) {
            await tx.user.update({
              where: { id: order.userId },
              data: { storeCredit: { increment: amount } },
            });
          }
        }
        return ref;
      });

      await logAdminActivity({ userId: user.id, action: "CREATE_REFUND", entityType: "Refund", entityId: refund.id, details: { amount }, ipAddress: getClientIp(req) });
      return NextResponse.json({ refund }, { status: 201 });
    }

    if (action === "process_refund" && body.refundId) {
      await prisma.$transaction(async (tx) => {
        const ref = await tx.refund.update({
          where: { id: body.refundId },
          data: { status: body.status || "PROCESSED", processedById: user.id, processedAt: new Date() },
        });
        if (ref.status === "PROCESSED") {
          await tx.order.update({
            where: { id: ref.orderId },
            data: { status: "REFUNDED", paymentStatus: "REFUNDED" },
          });
        }
      });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid payment action." }, { status: 400 });
  } catch (err) {
    console.error("POST /api/payments error:", err);
    return NextResponse.json({ error: "Payment operation failed." }, { status: 500 });
  }
}
