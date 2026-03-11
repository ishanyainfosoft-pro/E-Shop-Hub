import { Router } from "express";
import { db } from "@workspace/db";
import {
  productsTable, categoriesTable, brandsTable,
  ordersTable, orderItemsTable, cartItemsTable
} from "@workspace/db/schema";
import { eq, desc, sql, and, count } from "drizzle-orm";

const router = Router();

router.get("/admin/dashboard", async (_req, res) => {
  try {
    const [totalOrdersResult] = await db.select({ count: count() }).from(ordersTable);
    const [totalProductsResult] = await db.select({ count: count() }).from(productsTable);
    const [pendingOrdersResult] = await db.select({ count: count() }).from(ordersTable).where(eq(ordersTable.status, "pending"));

    const revenueResult = await db
      .select({ total: sql<string>`COALESCE(SUM(CAST(total AS DECIMAL)), 0)` })
      .from(ordersTable)
      .where(eq(ordersTable.paymentStatus, "paid"));

    const recentOrders = await db
      .select()
      .from(ordersTable)
      .orderBy(desc(ordersTable.createdAt))
      .limit(10);

    const recentOrdersWithItems = await Promise.all(
      recentOrders.map(async (order) => {
        const items = await db
          .select({
            id: orderItemsTable.id,
            productId: orderItemsTable.productId,
            quantity: orderItemsTable.quantity,
            price: orderItemsTable.price,
            selectedSize: orderItemsTable.selectedSize,
          })
          .from(orderItemsTable)
          .where(eq(orderItemsTable.orderId, order.id));
        return { ...order, items };
      })
    );

    const topProductsResult = await db
      .select({
        productId: orderItemsTable.productId,
        totalSold: sql<number>`SUM(${orderItemsTable.quantity})`,
        revenue: sql<string>`SUM(CAST(${orderItemsTable.price} AS DECIMAL) * ${orderItemsTable.quantity})`,
        productName: productsTable.name,
      })
      .from(orderItemsTable)
      .leftJoin(productsTable, eq(orderItemsTable.productId, productsTable.id))
      .groupBy(orderItemsTable.productId, productsTable.name)
      .orderBy(desc(sql`SUM(${orderItemsTable.quantity})`))
      .limit(5);

    const salesByDayResult = await db
      .select({
        date: sql<string>`DATE(${ordersTable.createdAt})`,
        orders: count(),
        revenue: sql<string>`COALESCE(SUM(CAST(total AS DECIMAL)), 0)`,
      })
      .from(ordersTable)
      .groupBy(sql`DATE(${ordersTable.createdAt})`)
      .orderBy(sql`DATE(${ordersTable.createdAt})`)
      .limit(30);

    const uniqueCustomers = await db
      .select({ email: ordersTable.customerEmail })
      .from(ordersTable)
      .groupBy(ordersTable.customerEmail);

    res.json({
      totalOrders: totalOrdersResult.count,
      totalRevenue: (revenueResult[0]?.total ?? "0").toString(),
      totalProducts: totalProductsResult.count,
      totalCustomers: uniqueCustomers.length,
      pendingOrders: pendingOrdersResult.count,
      recentOrders: recentOrdersWithItems,
      topProducts: topProductsResult.map(p => ({
        productId: p.productId,
        productName: p.productName ?? "Unknown",
        totalSold: Number(p.totalSold),
        revenue: String(p.revenue),
      })),
      salesByDay: salesByDayResult.map(d => ({
        date: d.date,
        orders: d.orders,
        revenue: String(d.revenue),
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/admin/products", async (req, res) => {
  try {
    const { page = "1", limit = "20" } = req.query as Record<string, string>;
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.min(100, parseInt(limit) || 20);
    const offset = (pageNum - 1) * limitNum;

    const products = await db
      .select({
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
      })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .leftJoin(brandsTable, eq(productsTable.brandId, brandsTable.id))
      .orderBy(desc(productsTable.createdAt))
      .limit(limitNum)
      .offset(offset);

    const [totalResult] = await db.select({ count: count() }).from(productsTable);

    res.json({
      products,
      total: totalResult.count,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(totalResult.count / limitNum),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/admin/products", async (req, res) => {
  try {
    const { name, description, price, mrp, sku, stock, imageUrl, sizes, categoryId, brandId, isActive } = req.body;
    if (!name || !price || stock === undefined) return res.status(400).json({ error: "Missing required fields" });

    const [product] = await db.insert(productsTable).values({
      name,
      description,
      price: price.toString(),
      mrp: mrp?.toString(),
      sku,
      stock: parseInt(stock),
      imageUrl,
      sizes: sizes ?? [],
      categoryId: categoryId ? parseInt(categoryId) : null,
      brandId: brandId ? parseInt(brandId) : null,
      isActive: isActive !== undefined ? isActive : true,
    }).returning();

    res.status(201).json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/admin/products/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { name, description, price, mrp, sku, stock, imageUrl, sizes, categoryId, brandId, isActive } = req.body;

    const updateData: Partial<typeof productsTable.$inferInsert> = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (price !== undefined) updateData.price = price.toString();
    if (mrp !== undefined) updateData.mrp = mrp?.toString();
    if (sku !== undefined) updateData.sku = sku;
    if (stock !== undefined) updateData.stock = parseInt(stock);
    if (imageUrl !== undefined) updateData.imageUrl = imageUrl;
    if (sizes !== undefined) updateData.sizes = sizes;
    if (categoryId !== undefined) updateData.categoryId = categoryId ? parseInt(categoryId) : null;
    if (brandId !== undefined) updateData.brandId = brandId ? parseInt(brandId) : null;
    if (isActive !== undefined) updateData.isActive = isActive;

    const [updated] = await db.update(productsTable).set(updateData).where(eq(productsTable.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Product not found" });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/admin/products/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(productsTable).where(eq(productsTable.id, id));
    res.json({ success: true, message: "Product deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/admin/orders", async (req, res) => {
  try {
    const { status, page = "1", limit = "20" } = req.query as Record<string, string>;
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.min(100, parseInt(limit) || 20);
    const offset = (pageNum - 1) * limitNum;

    const conditions = status ? [eq(ordersTable.status, status)] : [];
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const orders = await db.select().from(ordersTable).where(whereClause).orderBy(desc(ordersTable.createdAt)).limit(limitNum).offset(offset);
    const ordersWithItems = await Promise.all(
      orders.map(async (order) => {
        const items = await db.select({ id: orderItemsTable.id, productId: orderItemsTable.productId, quantity: orderItemsTable.quantity, price: orderItemsTable.price, selectedSize: orderItemsTable.selectedSize })
          .from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
        return { ...order, items };
      })
    );

    const [totalResult] = await db.select({ count: count() }).from(ordersTable).where(whereClause);

    res.json({
      orders: ordersWithItems,
      total: totalResult.count,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(totalResult.count / limitNum),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/admin/orders/:id/status", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { status, paymentStatus, notes } = req.body;
    if (!status) return res.status(400).json({ error: "status is required" });

    const updateData: Partial<typeof ordersTable.$inferInsert> = {
      status,
      updatedAt: new Date(),
    };
    if (paymentStatus) updateData.paymentStatus = paymentStatus;
    if (notes) updateData.notes = notes;

    const [updated] = await db.update(ordersTable).set(updateData).where(eq(ordersTable.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Order not found" });

    const items = await db.select({ id: orderItemsTable.id, productId: orderItemsTable.productId, quantity: orderItemsTable.quantity, price: orderItemsTable.price, selectedSize: orderItemsTable.selectedSize })
      .from(orderItemsTable).where(eq(orderItemsTable.orderId, id));

    res.json({ ...updated, items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/admin/categories", async (req, res) => {
  try {
    const { name, slug, description } = req.body;
    if (!name || !slug) return res.status(400).json({ error: "name and slug are required" });
    const [category] = await db.insert(categoriesTable).values({ name, slug, description }).returning();
    res.status(201).json(category);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/admin/brands", async (req, res) => {
  try {
    const { name, slug, description, logoUrl } = req.body;
    if (!name || !slug) return res.status(400).json({ error: "name and slug are required" });
    const [brand] = await db.insert(brandsTable).values({ name, slug, description, logoUrl }).returning();
    res.status(201).json(brand);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
