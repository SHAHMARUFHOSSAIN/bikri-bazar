import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";
import { requireStaffPermission } from "@/lib/server/auth";
import { roundMoney } from "@/lib/server/formatters";

export async function GET() {
  const { errorResponse } = await requireStaffPermission("dashboard.view");
  if (errorResponse) return errorResponse;

  try {
    const [orders, products, customers, expenses, refunds, tickets, pendingPayments] = await Promise.all([
      prisma.order.findMany({
        where: { deletedAt: null },
        include: { items: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.product.findMany({
        where: { deletedAt: null },
        include: { category: true },
      }),
      prisma.user.findMany({
        where: { userType: "CUSTOMER", deletedAt: null },
        orderBy: { createdAt: "desc" },
      }),
      prisma.expenseRecord.findMany({ orderBy: { expenseDate: "desc" } }),
      prisma.refund.findMany({ where: { status: "PROCESSED" } }),
      prisma.supportTicket.findMany({ where: { status: { in: ["OPEN", "IN_PROGRESS"] } } }),
      prisma.paymentTransaction.count({ where: { status: "PENDING" } }),
    ]);

    const nonCancelledOrders = orders.filter((o) => !["CANCELLED", "RETURNED", "REFUNDED"].includes(o.status));
    const totalRevenue = roundMoney(nonCancelledOrders.reduce((s, o) => s + Number(o.total || 0), 0));
    const totalCOGS = roundMoney(nonCancelledOrders.reduce((s, o) => s + Number(o.costOfGoods || 0), 0));
    const totalDiscounts = roundMoney(nonCancelledOrders.reduce((s, o) => s + Number(o.discountAmount || 0), 0));
    const totalShippingCollected = roundMoney(nonCancelledOrders.reduce((s, o) => s + Number(o.shippingFee || 0), 0));
    const totalExpenses = roundMoney(expenses.reduce((s, e) => s + Number(e.amount || 0), 0));
    const totalRefundedAmount = roundMoney(refunds.reduce((s, r) => s + Number(r.amount || 0), 0));

    // Actual Business Profit = Net merchandise revenue (after discounts) - COGS - refunded amounts - operational expenses
    const grossOrderProfit = roundMoney(
      nonCancelledOrders.reduce((s, o) => s + Number(o.subtotal - o.discountAmount - o.costOfGoods), 0)
    );
    const totalProfit = roundMoney(grossOrderProfit - totalExpenses - totalRefundedAmount);

    const statusCounts = {
      pending: orders.filter((o) => ["NEW", "PENDING"].includes(o.status)).length,
      processing: orders.filter((o) => ["CONFIRMED", "PROCESSING", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY"].includes(o.status)).length,
      completed: orders.filter((o) => o.status === "DELIVERED").length,
      cancelled: orders.filter((o) => o.status === "CANCELLED").length,
      refunded: orders.filter((o) => ["RETURNED", "REFUNDED"].includes(o.status)).length,
    };

    const lowStockProducts = products.filter((p) => p.stock > 0 && p.stock <= (p.lowStockThreshold || 10));
    const outOfStockProducts = products.filter((p) => p.stock <= 0);

    // Top Selling Products (computed from real order items)
    const productSalesMap = {};
    const categoryPerfMap = {};
    const prodCategoryLookup = new Map(products.map((p) => [p.id, p.categoryName]));

    for (const o of nonCancelledOrders) {
      for (const item of o.items) {
        const key = item.productId || item.productName;
        if (!productSalesMap[key]) {
          productSalesMap[key] = {
            id: key,
            name: item.productName,
            unitsSold: 0,
            revenue: 0,
          };
        }
        productSalesMap[key].unitsSold += item.quantity;
        productSalesMap[key].revenue += item.totalPrice;

        const catName = prodCategoryLookup.get(item.productId) || "Other";
        if (!categoryPerfMap[catName]) {
          categoryPerfMap[catName] = { category: catName, unitsSold: 0, revenue: 0 };
        }
        categoryPerfMap[catName].unitsSold += item.quantity;
        categoryPerfMap[catName].revenue += item.totalPrice;
      }
    }

    const topSellingProducts = Object.values(productSalesMap)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6);

    const bestCategories = Object.values(categoryPerfMap)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6);

    // Timeframe breakdowns (Daily last 7d, Weekly last 4w, Monthly last 6m, Yearly)
    const now = new Date();
    const dailyMap = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = d.toISOString().split("T")[0];
      dailyMap[key] = { label: key.slice(5), date: key, revenue: 0, orders: 0, profit: 0 };
    }

    const monthlyMap = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      monthlyMap[key] = { label: key, revenue: 0, orders: 0, profit: 0 };
    }

    const yearlyMap = {};

    for (const o of nonCancelledOrders) {
      const dt = new Date(o.createdAt);
      const dayKey = dt.toISOString().split("T")[0];
      const monthKey = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
      const yearKey = String(dt.getFullYear());

      const orderProfit = Number(o.subtotal - o.discountAmount - o.costOfGoods);
      if (dailyMap[dayKey]) {
        dailyMap[dayKey].revenue = roundMoney(dailyMap[dayKey].revenue + o.total);
        dailyMap[dayKey].orders += 1;
        dailyMap[dayKey].profit = roundMoney(dailyMap[dayKey].profit + orderProfit);
      }
      if (monthlyMap[monthKey]) {
        monthlyMap[monthKey].revenue = roundMoney(monthlyMap[monthKey].revenue + o.total);
        monthlyMap[monthKey].orders += 1;
        monthlyMap[monthKey].profit = roundMoney(monthlyMap[monthKey].profit + orderProfit);
      }
      if (!yearlyMap[yearKey]) {
        yearlyMap[yearKey] = { label: yearKey, revenue: 0, orders: 0, profit: 0 };
      }
      yearlyMap[yearKey].revenue = roundMoney(yearlyMap[yearKey].revenue + o.total);
      yearlyMap[yearKey].orders += 1;
      yearlyMap[yearKey].profit = roundMoney(yearlyMap[yearKey].profit + orderProfit);
    }

    // Weekly (4-week rolling buckets)
    const weeklySeries = [0, 1, 2, 3].map((weeksAgo) => {
      const end = new Date(now.getTime() - weeksAgo * 7 * 86400_000);
      const start = new Date(end.getTime() - 7 * 86400_000);
      const bucketOrders = nonCancelledOrders.filter((o) => {
        const t = new Date(o.createdAt);
        return t >= start && t <= end;
      });
      return {
        label: weeksAgo === 0 ? "This Week" : `${weeksAgo}w ago`,
        orders: bucketOrders.length,
        revenue: roundMoney(bucketOrders.reduce((s, o) => s + o.total, 0)),
        profit: roundMoney(bucketOrders.reduce((s, o) => s + (o.subtotal - o.discountAmount - o.costOfGoods), 0)),
      };
    }).reverse();

    // Customer growth (last 6 months)
    const customerGrowthMap = {};
    for (const k of Object.keys(monthlyMap)) customerGrowthMap[k] = { label: k, count: 0 };
    for (const c of customers) {
      const dt = new Date(c.createdAt);
      const mk = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
      if (customerGrowthMap[mk]) customerGrowthMap[mk].count += 1;
    }

    return NextResponse.json({
      kpis: {
        totalRevenue,
        totalSales: nonCancelledOrders.length,
        totalOrders: orders.length,
        totalCustomers: customers.length,
        totalProducts: products.length,
        totalProfit,
        grossOrderProfit,
        totalCOGS,
        totalExpenses,
        totalRefundedAmount,
        totalDiscounts,
        totalShippingCollected,
        lowStockCount: lowStockProducts.length,
        outOfStockCount: outOfStockProducts.length,
        openTicketsCount: tickets.length,
        pendingPaymentsCount: pendingPayments,
        ...statusCounts,
      },
      alerts: {
        lowStockProducts: lowStockProducts.slice(0, 10),
        outOfStockProducts: outOfStockProducts.slice(0, 10),
      },
      recentOrders: orders.slice(0, 8),
      recentCustomers: customers.slice(0, 6).map((c) => ({
        id: c.id,
        name: c.name,
        phone: c.phone,
        email: c.email,
        customerGroup: c.customerGroup,
        createdAt: c.createdAt,
      })),
      topSellingProducts,
      bestCategories,
      analytics: {
        daily: Object.values(dailyMap),
        weekly: weeklySeries,
        monthly: Object.values(monthlyMap),
        yearly: Object.values(yearlyMap),
        customerGrowth: Object.values(customerGrowthMap),
      },
      notifications: [
        ...(statusCounts.pending > 0 ? [{ type: "order", title: `${statusCounts.pending} Pending Orders`, linkTab: "orders" }] : []),
        ...(lowStockProducts.length > 0 ? [{ type: "stock", title: `${lowStockProducts.length} Low Stock Alerts`, linkTab: "inventory" }] : []),
        ...(outOfStockProducts.length > 0 ? [{ type: "critical", title: `${outOfStockProducts.length} Out of Stock Products`, linkTab: "inventory" }] : []),
        ...(tickets.length > 0 ? [{ type: "support", title: `${tickets.length} Open Support Tickets`, linkTab: "support" }] : []),
        ...(pendingPayments > 0 ? [{ type: "payment", title: `${pendingPayments} Pending Payment Verifications`, linkTab: "payments" }] : []),
      ],
    });
  } catch (err) {
    console.error("Dashboard analytics error:", err);
    return NextResponse.json({ error: "Failed to compute analytics." }, { status: 500 });
  }
}
