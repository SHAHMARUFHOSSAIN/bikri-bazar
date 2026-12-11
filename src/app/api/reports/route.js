import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";
import { requireStaffPermission } from "@/lib/server/auth";
import { roundMoney } from "@/lib/server/formatters";
import { sanitizeText, logAdminActivity, getClientIp } from "@/lib/server/security";

export async function GET(req) {
  const { errorResponse } = await requireStaffPermission("reports.view");
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type") || "summary";
    const fromStr = searchParams.get("from");
    const toStr = searchParams.get("to");
    const format = searchParams.get("format") || "json";

    const dateFilter = {};
    if (fromStr) dateFilter.gte = new Date(fromStr);
    if (toStr) {
      const end = new Date(toStr);
      end.setHours(23, 59, 59, 999);
      dateFilter.lte = end;
    }

    const orderWhere = {
      deletedAt: null,
      ...(fromStr || toStr ? { createdAt: dateFilter } : {}),
    };

    const [orders, expenses, refunds, transactions, products, coupons] = await Promise.all([
      prisma.order.findMany({ where: orderWhere, include: { items: true }, orderBy: { createdAt: "desc" } }),
      prisma.expenseRecord.findMany({
        where: fromStr || toStr ? { expenseDate: dateFilter } : {},
        orderBy: { expenseDate: "desc" },
      }),
      prisma.refund.findMany({
        where: fromStr || toStr ? { createdAt: dateFilter } : {},
        include: { order: { select: { orderNumber: true, customerName: true } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.paymentTransaction.findMany({
        where: fromStr || toStr ? { createdAt: dateFilter } : {},
        include: { order: { select: { orderNumber: true } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.product.findMany({ where: { deletedAt: null } }),
      prisma.coupon.findMany(),
    ]);

    const activeOrders = orders.filter((o) => !["CANCELLED", "RETURNED", "REFUNDED"].includes(o.status));
    const grossSales = roundMoney(activeOrders.reduce((s, o) => s + o.subtotal, 0));
    const totalDiscounts = roundMoney(activeOrders.reduce((s, o) => s + o.discountAmount, 0));
    const totalTax = roundMoney(activeOrders.reduce((s, o) => s + o.taxAmount, 0));
    const totalShipping = roundMoney(activeOrders.reduce((s, o) => s + o.shippingFee, 0));
    const totalRevenue = roundMoney(activeOrders.reduce((s, o) => s + o.total, 0));
    const totalCOGS = roundMoney(activeOrders.reduce((s, o) => s + o.costOfGoods, 0));
    const totalExpenses = roundMoney(expenses.reduce((s, e) => s + e.amount, 0));
    const totalRefunds = roundMoney(refunds.filter((r) => r.status === "PROCESSED").reduce((s, r) => s + r.amount, 0));
    const netProfit = roundMoney(grossSales - totalDiscounts - totalCOGS - totalExpenses - totalRefunds);

    const summary = {
      ordersCount: orders.length,
      activeOrdersCount: activeOrders.length,
      grossSales,
      totalDiscounts,
      totalTax,
      totalShipping,
      totalRevenue,
      totalCOGS,
      totalExpenses,
      totalRefunds,
      netProfit,
      profitMarginPercent: totalRevenue > 0 ? roundMoney((netProfit / totalRevenue) * 100) : 0,
    };

    if (format === "csv") {
      const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
      let csvRows = [];
      if (type === "inventory") {
        csvRows.push(["SKU", "Product", "Category", "CostPrice", "SalePrice", "Stock", "StockValue"].join(","));
        for (const p of products) {
          csvRows.push([esc(p.sku), esc(p.name), esc(p.categoryName), p.costPrice, p.price, p.stock, roundMoney(p.costPrice * p.stock)].join(","));
        }
      } else {
        csvRows.push(["OrderNumber", "Date", "Customer", "Phone", "Status", "Payment", "Subtotal", "Discount", "Tax", "Shipping", "COGS", "Total", "Profit"].join(","));
        for (const o of orders) {
          csvRows.push([
            esc(o.orderNumber),
            new Date(o.createdAt).toISOString().split("T")[0],
            esc(o.customerName),
            esc(o.customerPhone),
            esc(o.status),
            esc(o.paymentStatus),
            o.subtotal,
            o.discountAmount,
            o.taxAmount,
            o.shippingFee,
            o.costOfGoods,
            o.total,
            o.netProfit,
          ].join(","));
        }
      }

      return new NextResponse(csvRows.join("\n"), {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="bikri-bazar-${type}-report-${Date.now()}.csv"`,
        },
      });
    }

    return NextResponse.json({
      summary,
      orders,
      expenses,
      refunds,
      transactions,
      coupons,
      inventoryReport: {
        totalSkus: products.length,
        totalUnits: products.reduce((s, p) => s + p.stock, 0),
        inventoryCostValuation: roundMoney(products.reduce((s, p) => s + p.stock * p.costPrice, 0)),
        inventoryRetailValuation: roundMoney(products.reduce((s, p) => s + p.stock * p.price, 0)),
        lowStockCount: products.filter((p) => p.stock > 0 && p.stock <= (p.lowStockThreshold || 10)).length,
        outOfStockCount: products.filter((p) => p.stock <= 0).length,
      },
    });
  } catch (err) {
    console.error("GET /api/reports error:", err);
    return NextResponse.json({ error: "Failed to build report." }, { status: 500 });
  }
}

export async function POST(req) {
  const { user, errorResponse } = await requireStaffPermission("reports.view");
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const expense = await prisma.expenseRecord.create({
      data: {
        title: sanitizeText(body.title, 150),
        category: sanitizeText(body.category, 40) || "OPERATIONS",
        amount: Math.max(0, Number(body.amount || 0)),
        expenseDate: body.expenseDate ? new Date(body.expenseDate) : new Date(),
        notes: sanitizeText(body.notes, 400) || null,
        createdById: user.id,
      },
    });

    await logAdminActivity({ userId: user.id, action: "RECORD_EXPENSE", entityType: "ExpenseRecord", entityId: expense.id, details: { amount: expense.amount }, ipAddress: getClientIp(req) });
    return NextResponse.json({ expense }, { status: 201 });
  } catch (err) {
    console.error("POST /api/reports expense error:", err);
    return NextResponse.json({ error: "Failed to record expense." }, { status: 500 });
  }
}
