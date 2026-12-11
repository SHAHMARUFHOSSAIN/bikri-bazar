import { NextResponse } from "next/server";
import crypto from "crypto";
import prisma from "@/lib/server/prisma";

/**
 * Gateway webhook handler (bKash / SSLCommerz / Stripe / Nagad).
 * Verifies HMAC-SHA256 signature against AUTH_SECRET / configured webhook secret
 * before marking any payment transaction VERIFIED and Order PAID.
 */
export async function POST(req, { params }) {
  try {
    const provider = String(params.provider || "").toUpperCase();
    const rawBody = await req.text();
    const signature = req.headers.get("x-webhook-signature") || "";

    const gatewayConfig = await prisma.paymentGatewayConfig.findUnique({ where: { code: provider } });
    const parsedConfig = gatewayConfig?.configJson ? JSON.parse(gatewayConfig.configJson) : {};
    const webhookSecret = parsedConfig.webhookSecret || process.env.AUTH_SECRET;

    const expectedSig = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");

    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expectedSig);
    if (!signature || sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
    }

    const payload = JSON.parse(rawBody);
    const { orderNumber, transactionRef, amount, status } = payload;

    const order = await prisma.order.findUnique({ where: { orderNumber } });
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const isSuccess = ["SUCCESS", "VALID", "COMPLETED", "PAID"].includes(String(status || "").toUpperCase());

    await prisma.$transaction(async (tx) => {
      await tx.paymentTransaction.create({
        data: {
          orderId: order.id,
          gatewayCode: provider,
          transactionRef: transactionRef || `WH-${Date.now()}`,
          amount: Number(amount || order.total),
          status: isSuccess ? "VERIFIED" : "FAILED",
          verifiedAt: isSuccess ? new Date() : null,
          rawPayload: rawBody,
        },
      });

      await tx.order.update({
        where: { id: order.id },
        data: { paymentStatus: isSuccess ? "PAID" : "FAILED" },
      });
    });

    return NextResponse.json({ received: true, verified: isSuccess });
  } catch (err) {
    console.error("Webhook error:", err);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
