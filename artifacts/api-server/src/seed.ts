import { db } from "@workspace/db";
import { categoriesTable, brandsTable, productsTable } from "@workspace/db/schema";
import { eq, count } from "drizzle-orm";

const categories = [
  { name: "Cutting Tools", slug: "cutting-tools", description: "Drills, end mills, and cutting inserts" },
  { name: "Hand Tools", slug: "hand-tools", description: "Spanners, wrenches, and manual tools" },
  { name: "Measuring Tools", slug: "measuring-tools", description: "Vernier calipers, micrometers, gauges" },
  { name: "Power Tools", slug: "power-tools", description: "Electric drills, grinders, and saws" },
  { name: "Fasteners", slug: "fasteners", description: "Bolts, nuts, screws, and washers" },
  { name: "Abrasives", slug: "abrasives", description: "Grinding wheels, sandpaper, and polishing tools" },
];

const brands = [
  { name: "TCPL", slug: "tcpl", description: "Let's Go Tools - Our in-house premium brand" },
  { name: "Bosch", slug: "bosch", description: "World-class German engineering" },
  { name: "Stanley", slug: "stanley", description: "Professional hand tools since 1843" },
  { name: "Mitutoyo", slug: "mitutoyo", description: "Precision measuring instruments" },
  { name: "Sandvik", slug: "sandvik", description: "Advanced cutting tools and tooling systems" },
  { name: "DeWalt", slug: "dewalt", description: "Professional grade power tools" },
];

const products = [
  { name: "HSS Drill Bit Set - 13pcs", description: "High speed steel drill bits for metal, wood & plastic. Heat resistant coating.", price: "1299", mrp: "1599", sku: "TCPL-HSS-13", stock: 50, imageUrl: "/images/products/hss-drill-bit-set.png", sizes: ["3mm","4mm","5mm","6mm","8mm","10mm","12mm"], categorySlug: "cutting-tools", brandSlug: "tcpl" },
  { name: "Carbide End Mill 6mm", description: "4-flute solid carbide end mill for CNC machining. TiAlN coated.", price: "850", mrp: "1100", sku: "TCPL-EM-6", stock: 30, imageUrl: "/images/products/carbide-end-mill.png", sizes: ["6mm"], categorySlug: "cutting-tools", brandSlug: "sandvik" },
  { name: "Combination Spanner Set 8pcs", description: "Chrome vanadium steel combination spanners, mirror polished finish.", price: "1850", mrp: "2200", sku: "STN-CSS-8", stock: 40, imageUrl: "/images/products/combination-spanner-set.png", sizes: ["8mm","10mm","12mm","13mm","14mm","17mm","19mm","22mm"], categorySlug: "hand-tools", brandSlug: "stanley" },
  { name: "Digital Vernier Caliper 150mm", description: "Stainless steel digital vernier caliper with LCD display, 0.01mm resolution.", price: "1450", mrp: "1800", sku: "MIT-DVC-150", stock: 25, imageUrl: "/images/products/digital-vernier-caliper.png", sizes: ["150mm"], categorySlug: "measuring-tools", brandSlug: "mitutoyo" },
  { name: "Angle Grinder 4.5\"", description: "850W angle grinder with variable speed control. Includes grinding & cutting discs.", price: "3200", mrp: "4000", sku: "BSH-AG-45", stock: 20, imageUrl: "/images/products/angle-grinder.png", sizes: ["4.5 inch"], categorySlug: "power-tools", brandSlug: "bosch" },
  { name: "Hex Bolt M10 x 50mm (Pack of 20)", description: "Grade 8.8 zinc-plated hex bolts. Suitable for structural applications.", price: "250", mrp: "320", sku: "TCF-HB-M10", stock: 200, imageUrl: "/images/products/hex-bolts.png", sizes: ["M10"], categorySlug: "fasteners", brandSlug: "tcpl" },
  { name: "Grinding Wheel 7\" x 1/4\"", description: "Aluminum oxide grinding wheel for metal fabrication and deburring.", price: "380", mrp: "480", sku: "TCL-GW-7", stock: 60, imageUrl: "/images/products/grinding-wheel.png", sizes: ["7 inch"], categorySlug: "abrasives", brandSlug: "tcpl" },
  { name: "Cordless Drill 18V", description: "Brushless motor cordless drill with 2 batteries and fast charger. 3-year warranty.", price: "8500", mrp: "11000", sku: "DWT-CD-18V", stock: 15, imageUrl: "/images/products/cordless-drill.png", sizes: ["18V"], categorySlug: "power-tools", brandSlug: "dewalt" },
  { name: "Micrometer 0-25mm", description: "Outside micrometer with thimble lock, 0.001mm resolution. Comes in case.", price: "2800", mrp: "3500", sku: "MIT-OM-25", stock: 18, imageUrl: "/images/products/micrometer.png", sizes: ["0-25mm"], categorySlug: "measuring-tools", brandSlug: "mitutoyo" },
  { name: "Tap & Die Set 40pcs", description: "Complete metric & UNC tap and die set in aluminum carry case. HSS material.", price: "3600", mrp: "4500", sku: "TCPL-TDS-40", stock: 22, imageUrl: "/images/products/tap-die-set.png", sizes: ["M3","M4","M5","M6","M8","M10","M12"], categorySlug: "cutting-tools", brandSlug: "tcpl" },
  { name: "Adjustable Wrench 12\"", description: "Chrome vanadium adjustable wrench with laser engraved scale. Rust resistant.", price: "650", mrp: "800", sku: "STN-AW-12", stock: 45, imageUrl: "/images/products/combination-spanner-set.png", sizes: ["12 inch"], categorySlug: "hand-tools", brandSlug: "stanley" },
  { name: "Cutting Insert CNMG", description: "Tungsten carbide turning insert CNMG 120408. For steel and cast iron.", price: "420", mrp: "550", sku: "SVK-CI-CNMG", stock: 100, imageUrl: "/images/products/carbide-end-mill.png", sizes: ["CNMG 120408"], categorySlug: "cutting-tools", brandSlug: "sandvik" },
];

export async function seedDatabase() {
  try {
    const [{ value: productCount }] = await db.select({ value: count() }).from(productsTable);
    if (productCount > 0) {
      console.log(`Database already seeded (${productCount} products found). Skipping.`);
      return;
    }

    console.log("Seeding database...");

    // Insert categories
    for (const cat of categories) {
      await db.insert(categoriesTable).values(cat).onConflictDoNothing();
    }
    const dbCategories = await db.select().from(categoriesTable);
    const categoryMap = new Map(dbCategories.map(c => [c.slug, c.id]));

    // Insert brands
    for (const brand of brands) {
      await db.insert(brandsTable).values(brand).onConflictDoNothing();
    }
    const dbBrands = await db.select().from(brandsTable);
    const brandMap = new Map(dbBrands.map(b => [b.slug, b.id]));

    // Insert products
    for (const product of products) {
      await db.insert(productsTable).values({
        name: product.name,
        description: product.description,
        price: product.price,
        mrp: product.mrp,
        sku: product.sku,
        stock: product.stock,
        imageUrl: product.imageUrl,
        sizes: product.sizes,
        categoryId: categoryMap.get(product.categorySlug) ?? null,
        brandId: brandMap.get(product.brandSlug) ?? null,
        isActive: true,
      }).onConflictDoNothing();
    }

    console.log(`Seeded: ${categories.length} categories, ${brands.length} brands, ${products.length} products.`);
  } catch (err) {
    console.error("Seed error:", err);
  }
}
