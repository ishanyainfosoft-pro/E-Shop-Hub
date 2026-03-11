import { Router } from "express";
import { db } from "@workspace/db";
import { productsTable, categoriesTable, brandsTable } from "@workspace/db/schema";
import { eq, and, ilike, sql, inArray } from "drizzle-orm";

const router = Router();

router.get("/products", async (req, res) => {
  try {
    const { brand, category, size, search, page = "1", limit = "20" } = req.query as Record<string, string>;
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 20));
    const offset = (pageNum - 1) * limitNum;

    const conditions: ReturnType<typeof eq>[] = [eq(productsTable.isActive, true)];

    if (brand) {
      const brandRecord = await db.select().from(brandsTable).where(eq(brandsTable.slug, brand)).limit(1);
      if (brandRecord[0]) conditions.push(eq(productsTable.brandId, brandRecord[0].id));
    }

    if (category) {
      const categoryRecord = await db.select().from(categoriesTable).where(eq(categoriesTable.slug, category)).limit(1);
      if (categoryRecord[0]) conditions.push(eq(productsTable.categoryId, categoryRecord[0].id));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    let allProducts = await db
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
      .where(whereClause);

    if (search) {
      const q = search.toLowerCase();
      allProducts = allProducts.filter(p =>
        p.name.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q))
      );
    }

    if (size) {
      allProducts = allProducts.filter(p => p.sizes.includes(size));
    }

    const total = allProducts.length;
    const paginatedProducts = allProducts.slice(offset, offset + limitNum);

    res.json({
      products: paginatedProducts,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/products/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid ID" });

    const results = await db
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
      .where(eq(productsTable.id, id))
      .limit(1);

    if (!results[0]) return res.status(404).json({ error: "Product not found" });
    res.json(results[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/categories", async (_req, res) => {
  try {
    const categories = await db.select().from(categoriesTable).orderBy(categoriesTable.name);
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/brands", async (_req, res) => {
  try {
    const brands = await db.select().from(brandsTable).orderBy(brandsTable.name);
    res.json(brands);
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/sizes", async (_req, res) => {
  try {
    const products = await db.select({ sizes: productsTable.sizes }).from(productsTable).where(eq(productsTable.isActive, true));
    const allSizes = new Set<string>();
    products.forEach(p => p.sizes.forEach(s => allSizes.add(s)));
    res.json(Array.from(allSizes).sort());
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
