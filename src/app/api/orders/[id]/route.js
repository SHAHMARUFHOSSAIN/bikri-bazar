import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";
import { getSessionUser, requireStaffPermission } from "@/lib/server/auth";
import { formatOrderDto, roundMoney } from "@/lib/server/formatters";
import { sanitizeText, logAdminActivity, getClientIp } from "@/lib/server/security";
import { bookOrderWithCourier, parseCourierConfig } from "@/lib/server/courierBooking";

export async function GET(_req, { params }) {
  try {
    const order = await prisma.order.findFirst({
      where: {
        deletedAt: null,
        OR: [{ id: params.id }, { orderNumber: params.id }],
      },
      include: {
        items: true,
        statusHistory: { orderBy: { createdAt: "asc" } },
        notes: { orderBy: { createdAt: "desc" } },
        transactions: true,
        refunds: true,
        shipments: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const user = await getSessionUser();
    const isStaff = user && user.userType !== "CUSTOMER";
    const isOwner = user && order.userId === user.id;

    if (!isStaff && !isOwner) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    return NextResponse.json({ order: formatOrderDto(order) });
  } catch (err) {
    console.error("GET /api/orders/[id] error:", err);
    return NextResponse.json({ error: "Failed to load order." }, { status: 500 });
  }
}

export async function PATCH(req, { params }) {
  try {
    const body = await req.json();
    const sessionUser = await getSessionUser();

    const order = await prisma.order.findFirst({
      where: {
        deletedAt: null,
        OR: [{ id: params.id }, { orderNumber: params.id }],
      },
      include: { items: true },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    // Allow authenticated customer to cancel ONLY their own PENDING/NEW order
    if (sessionUser?.userType === "CUSTOMER") {
      if (order.userId !== sessionUser.id || body.status !== "CANCELLED") {
        return NextResponse.json({ error: "Forbidden." }, { status: 403 });
      }
      if (!["NEW", "PENDING"].includes(order.status)) {
        return NextResponse.json(
          { error: "Confirmed or shipped orders cannot be self-cancelled. Please submit a return request." },
          { status: 400 }
        );
      }
    } else {
      const { errorResponse } = await requireStaffPermission("orders.manage");
      if (errorResponse) return errorResponse;
    }

    // Staff-only: edit customer / shipping details & recalculate totals
    if (body.action === "edit_details") {
      if (!sessionUser || sessionUser.userType === "CUSTOMER") {
        return NextResponse.json({ error: "Forbidden." }, { status: 403 });
      }

      const settings = await prisma.siteSettings.findUnique({ where: { id: 1 } });
      const freeThreshold = Number(settings?.freeDeliveryThreshold ?? 1500);
      const taxPercent = Number(settings?.taxPercent || 0);

      const customerName = sanitizeText(body.customerName, 120) || order.customerName;
      const customerPhone = sanitizeText(body.customerPhone, 30) || order.customerPhone;
      const division = sanitizeText(body.division, 80) || order.division || "";
      const district = sanitizeText(body.district, 80) || order.district || "";
      const address = sanitizeText(body.address, 500) || order.address;
      const deliveryNotes =
        body.deliveryNotes !== undefined
          ? sanitizeText(body.deliveryNotes, 500) || null
          : order.deliveryNotes;

      let shippingFee = Number(order.shippingFee || 0);
      if (body.autoShipping) {
        const methods = await prisma.shippingMethod.findMany({ where: { isEnabled: true } });
        const insideRule = methods.find((m) => m.code === "INSIDE_DHAKA");
        const suburbRule = methods.find((m) => m.code === "SUBURB_DHAKA");
        const outsideRule = methods.find((m) => m.code === "OUTSIDE_DHAKA");
        const isDhakaCity = String(district).includes("City") || district === "Dhaka (ঢাকা - City)";
        const isSuburb =
          String(district).includes("Suburbs") ||
          String(district).includes("Gazipur") ||
          String(district).includes("Narayanganj");
        shippingFee = isDhakaCity
          ? (insideRule ? Number(insideRule.baseFee) : 60)
          : isSuburb
          ? (suburbRule ? Number(suburbRule.baseFee) : 100)
          : (outsideRule ? Number(outsideRule.baseFee) : 120);
        if (Number(order.subtotal) >= freeThreshold) shippingFee = 0;
      } else if (body.shippingFee !== undefined && body.shippingFee !== null && body.shippingFee !== "") {
        shippingFee = Math.max(0, Number(body.shippingFee) || 0);
      }
      shippingFee = roundMoney(shippingFee);

      const taxableAmount = Math.max(0, Number(order.subtotal) - Number(order.discountAmount || 0));
      const taxAmount = roundMoney((taxableAmount * taxPercent) / 100);
      const total = roundMoney(taxableAmount + taxAmount + shippingFee);
      const netProfit = roundMoney(taxableAmount - Number(order.costOfGoods || 0));

      const updated = await prisma.order.update({
        where: { id: order.id },
        data: {
          customerName,
          customerPhone,
          division,
          district,
          address,
          deliveryNotes,
          shippingFee,
          taxAmount,
          total,
          netProfit,
        },
        include: {
          items: true,
          statusHistory: { orderBy: { createdAt: "asc" } },
          notes: { orderBy: { createdAt: "desc" } },
          transactions: true,
          refunds: true,
          shipments: true,
        },
      });

      await logAdminActivity({
        userId: sessionUser.id,
        action: "EDIT_ORDER",
        entityType: "Order",
        entityId: order.orderNumber,
        details: { district, shippingFee, total },
        ipAddress: getClientIp(req),
      });

      return NextResponse.json({ order: formatOrderDto(updated) });
    }

    // Add internal note without status change
    if (body.action === "add_note") {
      const noteText = sanitizeText(body.note, 1000);
      if (!noteText) return NextResponse.json({ error: "Note cannot be empty." }, { status: 400 });
      const createdNote = await prisma.orderNote.create({
        data: {
          orderId: order.id,
          authorId: sessionUser?.id || null,
          authorName: sessionUser?.name || "Admin",
          note: noteText,
          isInternal: body.isInternal !== false,
        },
      });
      return NextResponse.json({ note: createdNote });
    }

    const nextStatus = sanitizeText(body.status, 40).toUpperCase();
    const validStatuses = [
      "NEW", "PENDING", "CONFIRMED", "PROCESSING", "PACKED",
      "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED", "RETURNED", "REFUNDED",
    ];

    if (nextStatus && !validStatuses.includes(nextStatus)) {
      return NextResponse.json({ error: `Invalid order status: ${nextStatus}` }, { status: 400 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const restoreStatuses = ["CANCELLED", "RETURNED"];
      const wasActive = !restoreStatuses.includes(order.status) && order.status !== "REFUNDED";
      const becomesRestored = restoreStatuses.includes(nextStatus);

      // Synchronize inventory: restore stock once when cancelling or returning an active order
      if (wasActive && becomesRestored) {
        const defaultWh = await tx.warehouse.findFirst({ where: { isDefault: true } });
        for (const item of order.items) {
          if (!item.productId) continue;
          const prod = await tx.product.findUnique({ where: { id: item.productId } });
          if (!prod) continue;
          const newStock = prod.stock + item.quantity;
          await tx.product.update({
            where: { id: prod.id },
            data: { stock: newStock, inStock: true },
          });
          if (item.variantId) {
            await tx.productVariant.updateMany({
              where: { id: item.variantId },
              data: { stock: { increment: item.quantity } },
            });
          }
          if (defaultWh) {
            await tx.warehouseStock.upsert({
              where: { warehouseId_productId: { warehouseId: defaultWh.id, productId: prod.id } },
              update: { quantity: { increment: item.quantity } },
              create: { warehouseId: defaultWh.id, productId: prod.id, quantity: newStock },
            });
          }
          await tx.stockMovement.create({
            data: {
              productId: prod.id,
              warehouseId: defaultWh?.id || null,
              type: "ORDER_RESTORE",
              quantityDelta: item.quantity,
              previousStock: prod.stock,
              newStock,
              referenceType: "Order",
              referenceId: order.orderNumber,
              reason: `Stock restored on order status ${nextStatus}`,
              createdById: sessionUser?.id || null,
            },
          });
        }
      }

      // Award loyalty points when delivered (1 point per 100 BDT spent)
      if (nextStatus === "DELIVERED" && order.status !== "DELIVERED" && order.userId) {
        const earnedPts = Math.floor(order.total / 100);
        if (earnedPts > 0) {
          await tx.user.update({
            where: { id: order.userId },
            data: { loyaltyPoints: { increment: earnedPts } },
          });
        }
      }

      const upd = await tx.order.update({
        where: { id: order.id },
        data: {
          status: nextStatus || order.status,
          courierPartner: body.courierPartner !== undefined ? sanitizeText(body.courierPartner, 80) : order.courierPartner,
          trackingNumber: body.trackingNumber !== undefined ? sanitizeText(body.trackingNumber, 80) : order.trackingNumber,
        },
        include: {
          items: true,
          statusHistory: { orderBy: { createdAt: "asc" } },
          notes: { orderBy: { createdAt: "desc" } },
          transactions: true,
          refunds: true,
          shipments: true,
        },
      });

      if (nextStatus && nextStatus !== order.status) {
        await tx.orderStatusHistory.create({
          data: {
            orderId: order.id,
            fromStatus: order.status,
            toStatus: nextStatus,
            note: sanitizeText(body.note, 300) || `Status changed to ${nextStatus}`,
            changedById: sessionUser?.id || null,
          },
        });
      }

      return upd;
    });

    await logAdminActivity({
      userId: sessionUser?.id,
      action: "UPDATE_ORDER_STATUS",
      entityType: "Order",
      entityId: order.orderNumber,
      details: { from: order.status, to: updated.status },
      ipAddress: getClientIp(req),
    });

    let finalOrder = updated;
    let courierAutoBooked = null;
    let courierWarning = null;

    if (nextStatus === "CONFIRMED" && order.status !== "CONFIRMED" && !updated.trackingNumber) {
      try {
        const sfCfg = await prisma.courierPartnerConfig.findUnique({ where: { code: "STEADFAST" } });
        const sfMeta = parseCourierConfig(sfCfg?.configJson);
        if (sfCfg?.isEnabled && !sfCfg?.isSandbox && sfMeta.autoBookMode === "ON_CONFIRM") {
          const booked = await bookOrderWithCourier({
            orderIdOrNumber: updated.id,
            courierCode: "STEADFAST",
            userId: sessionUser?.id || null,
            targetStatus: "CONFIRMED",
            allowSandbox: false,
          });
          if (booked?.bookedLive) {
            courierAutoBooked = {
              courier: booked.courierName,
              trackingNumber: booked.trackingNumber,
              consignmentId: booked.consignmentId,
            };
            const refreshed = await prisma.order.findUnique({
              where: { id: updated.id },
              include: {
                items: true,
                statusHistory: { orderBy: { createdAt: "asc" } },
                notes: { orderBy: { createdAt: "desc" } },
                transactions: true,
                refunds: true,
                shipments: true,
              },
            });
            if (refreshed) finalOrder = refreshed;
          }
        }
      } catch (sfErr) {
        courierWarning = sfErr?.message || "Steadfast auto-booking failed.";
      }
    }

    return NextResponse.json({
      order: formatOrderDto(finalOrder),
      courierAutoBooked,
      courierWarning,
    });
  } catch (err) {
    console.error("PATCH /api/orders/[id] error:", err);
    return NextResponse.json({ error: "Failed to update order." }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const { user, errorResponse } = await requireStaffPermission("orders.manage");
    if (errorResponse) return errorResponse;

    const order = await prisma.order.findFirst({
      where: {
        deletedAt: null,
        OR: [{ id: params.id }, { orderNumber: params.id }],
      },
      select: { id: true, orderNumber: true },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    // Soft-delete: excluded from order lists, tracking, and sales reports.
    await prisma.order.update({
      where: { id: order.id },
      data: { deletedAt: new Date() },
    });

    await logAdminActivity({
      userId: user?.id,
      action: "DELETE_ORDER",
      entityType: "Order",
      entityId: order.orderNumber,
      details: { softDeleted: true },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ success: true, orderNumber: order.orderNumber });
  } catch (err) {
    console.error("DELETE /api/orders/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete order." }, { status: 500 });
  }
}
