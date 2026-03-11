import { Router } from "express";
import { db } from "@workspace/db";
import { ordersTable, orderItemsTable, cartItemsTable, productsTable, categoriesTable, brandsTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";
import crypto from "crypto";

const router = Router();

function generateTrackingNumber(): string {
  const prefix = "TCPL";
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}${timestamp}${random}`;
}

async function getOrderWithItems(orderId: number) {
  const order = await db.select().from(ordersTable).where(eq(ordersTable.id, orderId)).limit(1);
  if (!order[0]) return null;

  const items = await db
    .select({
      id: orderItemsTable.id,
      productId: orderItemsTable.productId,
      quantity: orderItemsTable.quantity,
      price: orderItemsTable.price,
      selectedSize: orderItemsTable.selectedSize,
      product: {
        id: productsTable.id,
        name: productsTable.name,
        description: productsTable.description,
        price: productsTable.price,
        mrp: productsTable.mrp,
        sku: productsTable.sku,
        stock: productsTable.stock,
        imageUrl: productsTable.imageUrl,
        sizes: productsTable.sizes,
        categoryId: productsTable.categoryId,
        brandId: productsTable.brandId,
        isActive: productsTable.isActive,
        createdAt: productsTable.createdAt,
        category: {
          id: categoriesTable.id,
          name: categoriesTable.name,
          slug: categoriesTable.slug,
          description: categoriesTable.description,
          createdAt: categoriesTable.createdAt,
        },
        brand: {
          id: brandsTable.id,
          name: brandsTable.name,
          slug: brandsTable.slug,
          description: brandsTable.description,
          logoUrl: brandsTable.logoUrl,
          createdAt: brandsTable.createdAt,
        },
      },
    })
    .from(orderItemsTable)
    .leftJoin(productsTable, eq(orderItemsTable.productId, productsTable.id))
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .leftJoin(brandsTable, eq(productsTable.brandId, brandsTable.id))
    .where(eq(orderItemsTable.orderId, orderId));

  return { ...order[0], items };
}

router.post("/orders", async (req, res) => {
  try {
    const { sessionId, customerName, customerEmail, customerPhone, shippingAddress, paymentMethod, notes } = req.body;
    if (!sessionId || !customerName || !customerEmail || !shippingAddress || !paymentMethod) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const cartItems = await db
      .select({
        id: cartItemsTable.id,
        productId: cartItemsTable.productId,
        quantity: cartItemsTable.quantity,
        selectedSize: cartItemsTable.selectedSize,
        product: productsTable,
      })
      .from(cartItemsTable)
      .leftJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
      .where(eq(cartItemsTable.sessionId, sessionId));

    if (cartItems.length === 0) return res.status(400).json({ error: "Cart is empty" });

    const total = cartItems.reduce((sum, item) => {
      return sum + parseFloat(item.product?.price ?? "0") * item.quantity;
    }, 0);

    const trackingNumber = generateTrackingNumber();

    const [newOrder] = await db.insert(ordersTable).values({
      trackingNumber,
      status: "pending",
      paymentStatus: paymentMethod === "cod" ? "pending" : "pending",
      paymentMethod,
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      total: total.toFixed(2),
      notes,
    }).returning();

    await db.insert(orderItemsTable).values(
      cartItems.map(item => ({
        orderId: newOrder.id,
        productId: item.productId,
        quantity: item.quantity,
        price: item.product?.price ?? "0",
        selectedSize: item.selectedSize,
      }))
    );

    await db.delete(cartItemsTable).where(eq(cartItemsTable.sessionId, sessionId));

    const fullOrder = await getOrderWithItems(newOrder.id);
    res.status(201).json(fullOrder);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/orders/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid ID" });
    const order = await getOrderWithItems(id);
    if (!order) return res.status(404).json({ error: "Order not found" });
    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

const ORDER_STATUSES = ["pending", "confirmed", "processing", "shipped", "delivered"];

router.get("/orders/track/:trackingNumber", async (req, res) => {
  try {
    const { trackingNumber } = req.params;
    const order = await db.select().from(ordersTable).where(eq(ordersTable.trackingNumber, trackingNumber)).limit(1);
    if (!order[0]) return res.status(404).json({ error: "Order not found" });

    const o = order[0];
    const currentIndex = ORDER_STATUSES.indexOf(o.status);

    const timeline = ORDER_STATUSES.map((status, index) => {
      const labels: Record<string, { label: string; description: string }> = {
        pending: { label: "Order Placed", description: "Your order has been received and is pending confirmation." },
        confirmed: { label: "Order Confirmed", description: "Your order has been confirmed and is being prepared." },
        processing: { label: "Processing", description: "Your order is being processed and packed." },
        shipped: { label: "Shipped", description: "Your order is on its way to you." },
        delivered: { label: "Delivered", description: "Your order has been delivered successfully." },
      };
      return {
        status,
        label: labels[status]?.label ?? status,
        description: labels[status]?.description ?? "",
        timestamp: index <= currentIndex ? o.updatedAt : null,
        completed: index <= currentIndex,
      };
    });

    res.json({
      trackingNumber: o.trackingNumber,
      status: o.status,
      paymentStatus: o.paymentStatus,
      customerName: o.customerName,
      total: o.total,
      estimatedDelivery: null,
      timeline,
      createdAt: o.createdAt,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
