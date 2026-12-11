import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";
import { getSessionUser, requireStaffPermission } from "@/lib/server/auth";
import { sanitizeText, checkRateLimit, getClientIp, logAdminActivity } from "@/lib/server/security";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  if (user.userType === "CUSTOMER") {
    const tickets = await prisma.supportTicket.findMany({
      where: { userId: user.id },
      include: { messages: { orderBy: { createdAt: "asc" } }, order: { select: { orderNumber: true } } },
      orderBy: { updatedAt: "desc" },
    });
    return NextResponse.json({ tickets });
  }

  const { errorResponse } = await requireStaffPermission("support.manage");
  if (errorResponse) return errorResponse;

  const tickets = await prisma.supportTicket.findMany({
    include: {
      messages: { orderBy: { createdAt: "asc" } },
      order: { select: { orderNumber: true, total: true } },
    },
    orderBy: { updatedAt: "desc" },
    take: 80,
  });

  return NextResponse.json({ tickets });
}

export async function POST(req) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`support:${ip}`, 15, 60_000 * 5);
  if (!rl.allowed) return NextResponse.json({ error: "Too many support requests." }, { status: 429 });

  try {
    const body = await req.json();
    const user = await getSessionUser();

    if (body.action === "reply" && body.ticketId) {
      const ticket = await prisma.supportTicket.findUnique({ where: { id: body.ticketId } });
      if (!ticket) return NextResponse.json({ error: "Ticket not found." }, { status: 404 });

      const isStaff = user && user.userType !== "CUSTOMER";
      if (!isStaff && (!user || ticket.userId !== user.id)) {
        return NextResponse.json({ error: "Forbidden." }, { status: 403 });
      }

      const msg = await prisma.$transaction(async (tx) => {
        const m = await tx.ticketMessage.create({
          data: {
            ticketId: ticket.id,
            senderType: isStaff ? "STAFF" : "CUSTOMER",
            senderName: user?.name || ticket.customerName,
            message: sanitizeText(body.message, 2000),
          },
        });
        await tx.supportTicket.update({
          where: { id: ticket.id },
          data: { status: body.status || (isStaff ? "IN_PROGRESS" : "OPEN") },
        });
        return m;
      });
      return NextResponse.json({ message: msg });
    }

    // Create new Support Ticket or Contact Inquiry
    const customerName = sanitizeText(body.name || body.customerName || user?.name, 100);
    const customerPhone = sanitizeText(body.phone || body.customerPhone || user?.phone, 30);
    const customerEmail = sanitizeText(body.email || body.customerEmail || user?.email, 150) || null;
    const subject = sanitizeText(body.subject, 200) || "General Customer Inquiry";
    const message = sanitizeText(body.message, 2500);

    if (!customerName || !customerPhone || !message) {
      return NextResponse.json({ error: "Name, phone number, and message are required." }, { status: 400 });
    }

    let orderId = null;
    if (body.orderNumber || body.orderId) {
      const ord = await prisma.order.findFirst({
        where: { OR: [{ orderNumber: body.orderNumber || "" }, { id: body.orderId || "" }] },
      });
      orderId = ord?.id || null;
    }

    const ticket = await prisma.supportTicket.create({
      data: {
        ticketNumber: `TKT-${Date.now().toString().slice(-6)}`,
        userId: user?.id || null,
        orderId,
        customerName,
        customerPhone,
        customerEmail,
        category: sanitizeText(body.category, 30) || (orderId ? "ORDER" : "GENERAL"),
        priority: sanitizeText(body.priority, 20) || "MEDIUM",
        status: "OPEN",
        subject,
        messages: {
          create: [
            {
              senderType: "CUSTOMER",
              senderName: customerName,
              message,
            },
          ],
        },
      },
      include: { messages: true },
    });

    return NextResponse.json({ ticket }, { status: 201 });
  } catch (err) {
    console.error("POST /api/support error:", err);
    return NextResponse.json({ error: "Failed to submit support ticket." }, { status: 500 });
  }
}

export async function PATCH(req) {
  const { user, errorResponse } = await requireStaffPermission("support.manage");
  if (errorResponse) return errorResponse;

  const body = await req.json();
  if (!body.ticketId) return NextResponse.json({ error: "Ticket ID required." }, { status: 400 });

  const updated = await prisma.supportTicket.update({
    where: { id: body.ticketId },
    data: {
      ...(body.status ? { status: sanitizeText(body.status, 30) } : {}),
      ...(body.priority ? { priority: sanitizeText(body.priority, 30) } : {}),
    },
  });

  await logAdminActivity({ userId: user.id, action: "UPDATE_TICKET", entityType: "SupportTicket", entityId: updated.ticketNumber, ipAddress: getClientIp(req) });
  return NextResponse.json({ ticket: updated });
}
