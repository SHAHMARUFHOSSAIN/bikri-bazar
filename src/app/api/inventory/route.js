import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";
import { requireStaffPermission } from "@/lib/server/auth";
import { sanitizeText, logAdminActivity, getClientIp } from "@/lib/server/security";

export async function GET() {
  const { errorResponse } = await requireStaffPermission("inventory.manage");
  if (errorResponse) return errorResponse;

  try {
    const [products, warehouses, suppliers, purchaseOrders, movements] = await Promise.all([
      prisma.product.findMany({
        where: { deletedAt: null },
        include: { warehouseStocks: { include: { warehouse: true } } },
        orderBy: { stock: "asc" },
      }),
      prisma.warehouse.findMany({ orderBy: { isDefault: "desc" } }),
      prisma.supplier.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.purchaseOrder.findMany({
        include: { supplier: true, warehouse: true, items: { include: { product: true } } },
        orderBy: { createdAt: "desc" },
        take: 30,
      }),
      prisma.stockMovement.findMany({
        include: {
          product: { select: { name: true, sku: true } },
          warehouse: { select: { name: true, code: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 60,
      }),
    ]);

    const lowStock = products.filter((p) => p.stock > 0 && p.stock <= (p.lowStockThreshold || 10));
    const outOfStock = products.filter((p) => p.stock <= 0);

    return NextResponse.json({
      products,
      warehouses,
      suppliers,
      purchaseOrders,
      movements,
      alerts: {
        lowStockCount: lowStock.length,
        outOfStockCount: outOfStock.length,
        lowStock,
        outOfStock,
      },
    });
  } catch (err) {
    console.error("GET /api/inventory error:", err);
    return NextResponse.json({ error: "Failed to load inventory." }, { status: 500 });
  }
}

export async function POST(req) {
  const { user, errorResponse } = await requireStaffPermission("inventory.manage");
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const action = body.action;

    // 1. Adjust / Stock In / Stock Out / Damaged
    if (["STOCK_IN", "STOCK_OUT", "ADJUSTMENT", "DAMAGED"].includes(action)) {
      const productId = body.productId;
      const qty = Math.floor(Number(body.quantity || 0));
      const warehouseId = body.warehouseId || (await prisma.warehouse.findFirst({ where: { isDefault: true } }))?.id || null;
      if (!productId || qty === 0) {
        return NextResponse.json({ error: "Product and non-zero quantity required." }, { status: 400 });
      }

      const result = await prisma.$transaction(async (tx) => {
        const prod = await tx.product.findUnique({ where: { id: productId } });
        if (!prod) throw new Error("Product not found");

        let delta = qty;
        if (action === "STOCK_OUT" || action === "DAMAGED") {
          delta = -Math.abs(qty);
        } else if (action === "STOCK_IN") {
          delta = Math.abs(qty);
        } else if (action === "ADJUSTMENT" && body.newAbsoluteStock !== undefined) {
          delta = Math.max(0, Math.floor(Number(body.newAbsoluteStock))) - prod.stock;
        }

        const newStock = Math.max(0, prod.stock + delta);
        await tx.product.update({
          where: { id: prod.id },
          data: { stock: newStock, inStock: newStock > 0 },
        });

        if (warehouseId) {
          await tx.warehouseStock.upsert({
            where: { warehouseId_productId: { warehouseId, productId: prod.id } },
            update: {
              quantity: { increment: delta },
              ...(action === "DAMAGED" ? { damagedQty: { increment: Math.abs(qty) } } : {}),
            },
            create: {
              warehouseId,
              productId: prod.id,
              quantity: Math.max(0, newStock),
              damagedQty: action === "DAMAGED" ? Math.abs(qty) : 0,
            },
          });
        }

        const mov = await tx.stockMovement.create({
          data: {
            productId: prod.id,
            warehouseId,
            type: action,
            quantityDelta: delta,
            previousStock: prod.stock,
            newStock,
            referenceType: "MANUAL_INVENTORY",
            reason: sanitizeText(body.reason, 300) || action,
            createdById: user.id,
          },
        });

        return { productId: prod.id, newStock, movement: mov };
      });

      await logAdminActivity({
        userId: user.id,
        action: `INVENTORY_${action}`,
        entityType: "Product",
        entityId: productId,
        details: result,
        ipAddress: getClientIp(req),
      });

      return NextResponse.json(result);
    }

    // 2. Stock Transfer between Warehouses
    if (action === "TRANSFER") {
      const { productId, fromWarehouseId, toWarehouseId, quantity, reason } = body;
      const qty = Math.max(1, Math.floor(Number(quantity || 0)));
      if (!productId || !fromWarehouseId || !toWarehouseId || fromWarehouseId === toWarehouseId) {
        return NextResponse.json({ error: "Valid product and two distinct warehouses required." }, { status: 400 });
      }

      await prisma.$transaction(async (tx) => {
        const src = await tx.warehouseStock.findUnique({
          where: { warehouseId_productId: { warehouseId: fromWarehouseId, productId } },
        });
        if (!src || src.quantity < qty) {
          throw new Error("Insufficient stock in source warehouse.");
        }

        await tx.warehouseStock.update({
          where: { warehouseId_productId: { warehouseId: fromWarehouseId, productId } },
          data: { quantity: { decrement: qty } },
        });

        await tx.warehouseStock.upsert({
          where: { warehouseId_productId: { warehouseId: toWarehouseId, productId } },
          update: { quantity: { increment: qty } },
          create: { warehouseId: toWarehouseId, productId, quantity: qty },
        });

        const prod = await tx.product.findUnique({ where: { id: productId } });
        await tx.stockMovement.createMany({
          data: [
            {
              productId, warehouseId: fromWarehouseId, type: "TRANSFER_OUT",
              quantityDelta: -qty, previousStock: prod?.stock || 0, newStock: prod?.stock || 0,
              reason: sanitizeText(reason, 250) || "Warehouse transfer out", createdById: user.id,
            },
            {
              productId, warehouseId: toWarehouseId, type: "TRANSFER_IN",
              quantityDelta: qty, previousStock: prod?.stock || 0, newStock: prod?.stock || 0,
              reason: sanitizeText(reason, 250) || "Warehouse transfer in", createdById: user.id,
            },
          ],
        });
      });

      return NextResponse.json({ success: true });
    }

    // 3. Create Warehouse
    if (action === "CREATE_WAREHOUSE") {
      const wh = await prisma.warehouse.create({
        data: {
          name: sanitizeText(body.name, 100),
          code: sanitizeText(body.code, 30).toUpperCase(),
          location: sanitizeText(body.location, 200) || null,
          managerName: sanitizeText(body.managerName, 100) || null,
          phone: sanitizeText(body.phone, 30) || null,
        },
      });
      return NextResponse.json({ warehouse: wh }, { status: 201 });
    }

    // 4. Create Supplier
    if (action === "CREATE_SUPPLIER") {
      const sup = await prisma.supplier.create({
        data: {
          name: sanitizeText(body.name, 120),
          contactPerson: sanitizeText(body.contactPerson, 100) || null,
          phone: sanitizeText(body.phone, 30) || null,
          email: sanitizeText(body.email, 120) || null,
          address: sanitizeText(body.address, 300) || null,
        },
      });
      return NextResponse.json({ supplier: sup }, { status: 201 });
    }

    // 5. Create Purchase Order
    if (action === "CREATE_PO") {
      const items = Array.isArray(body.items) ? body.items : [];
      if (!body.supplierId || !body.warehouseId || items.length === 0) {
        return NextResponse.json({ error: "Supplier, warehouse, and items required." }, { status: 400 });
      }
      const totalCost = items.reduce((s, it) => s + Number(it.quantity) * Number(it.unitCost), 0);
      const po = await prisma.purchaseOrder.create({
        data: {
          poNumber: `PO-${Date.now().toString().slice(-6)}`,
          supplierId: body.supplierId,
          warehouseId: body.warehouseId,
          status: "ORDERED",
          totalCost,
          notes: sanitizeText(body.notes, 400) || null,
          createdById: user.id,
          items: {
            create: items.map((it) => ({
              productId: it.productId,
              quantity: Math.max(1, Number(it.quantity)),
              unitCost: Number(it.unitCost),
              subtotal: Number(it.quantity) * Number(it.unitCost),
            })),
          },
        },
        include: { supplier: true, warehouse: true, items: { include: { product: true } } },
      });
      return NextResponse.json({ purchaseOrder: po }, { status: 201 });
    }

    // 6. Receive Purchase Order (atomic stock-in)
    if (action === "RECEIVE_PO" && body.poId) {
      await prisma.$transaction(async (tx) => {
        const po = await tx.purchaseOrder.findUnique({
          where: { id: body.poId },
          include: { items: true },
        });
        if (!po || po.status === "RECEIVED") throw new Error("PO already received or missing.");

        for (const item of po.items) {
          const prod = await tx.product.findUnique({ where: { id: item.productId } });
          if (!prod) continue;
          const newStock = prod.stock + item.quantity;
          await tx.product.update({
            where: { id: prod.id },
            data: { stock: newStock, costPrice: item.unitCost, inStock: true },
          });
          await tx.warehouseStock.upsert({
            where: { warehouseId_productId: { warehouseId: po.warehouseId, productId: prod.id } },
            update: { quantity: { increment: item.quantity } },
            create: { warehouseId: po.warehouseId, productId: prod.id, quantity: item.quantity },
          });
          await tx.stockMovement.create({
            data: {
              productId: prod.id,
              warehouseId: po.warehouseId,
              type: "STOCK_IN",
              quantityDelta: item.quantity,
              previousStock: prod.stock,
              newStock,
              referenceType: "PurchaseOrder",
              referenceId: po.poNumber,
              reason: `Received Purchase Order ${po.poNumber}`,
              createdById: user.id,
            },
          });
        }
        await tx.purchaseOrder.update({
          where: { id: po.id },
          data: { status: "RECEIVED", receivedAt: new Date() },
        });
      });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Unsupported inventory action." }, { status: 400 });
  } catch (err) {
    console.error("POST /api/inventory error:", err);
    return NextResponse.json({ error: err?.message || "Inventory action failed." }, { status: 400 });
  }
}
