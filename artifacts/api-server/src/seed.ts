import { db } from "@workspace/db";
import { categoriesTable, brandsTable, productsTable } from "@workspace/db/schema";
import { count } from "drizzle-orm";

const categories = [
  { name: "Measuring Tools", slug: "measuring-tools", description: "Precision measuring instruments" },
  { name: "Cutting Tools", slug: "cutting-tools", description: "Drills, end mills, and cutting inserts" },
  { name: "Hand Tools", slug: "hand-tools", description: "Spanners, wrenches, and manual tools" },
  { name: "Power Tools", slug: "power-tools", description: "Electric drills, grinders, and saws" },
  { name: "Fasteners", slug: "fasteners", description: "Bolts, nuts, screws, and washers" },
  { name: "Abrasives", slug: "abrasives", description: "Grinding wheels, sandpaper, and polishing tools" },
];

const brands = [
  { name: "Baker", slug: "baker", description: "Baker Gauges - Precision measurement instruments" },
  { name: "Mitutoyo", slug: "mitutoyo", description: "Mitutoyo - World-class precision measuring" },
  { name: "Shahe", slug: "shahe", description: "Shahe - Quality measuring instruments" },
  { name: "TCPL", slug: "tcpl", description: "Let's Go Tools - Our in-house brand" },
];

const products = [
  {
    srNo: 1,
    name: "Depth Micrometer 0-25mm DM60 Baker",
    description: "Baker DM60 Depth Micrometer, range 0-25mm. Suitable for precise depth measurement of slots, holes and recesses. Resolution 0.01mm.",
    price: "3907", mrp: "5110", sku: "BKR-DM60-25", stock: 1,
    imageUrl: "/images/products/product-1.jpg",
    categorySlug: "measuring-tools", brandSlug: "baker"
  },
  {
    srNo: 2,
    name: "Dial Bore Gauge 10-18mm K639 Baker",
    description: "Baker K639 Dial Bore Gauge, range 10-18mm. Complete set with dial gauge and extension rods in wooden case. For measuring internal bores with high accuracy.",
    price: "6827", mrp: "8970", sku: "BKR-K639-18", stock: 1,
    imageUrl: "/images/products/product-2.webp",
    categorySlug: "measuring-tools", brandSlug: "baker"
  },
  {
    srNo: 3,
    name: "Dial Test Indicator 302AP Baker",
    description: "Baker Type 302AP Lever Dial Test Indicator, range 0.01-0.8mm. Compact design for precise runout and alignment checks. Yellow face for easy reading.",
    price: "2992", mrp: "3890", sku: "BKR-302AP", stock: 1,
    imageUrl: "/images/products/product-3.webp",
    categorySlug: "measuring-tools", brandSlug: "baker"
  },
  {
    srNo: 4,
    name: "Dial Gauge K02 Shock Proof Baker",
    description: "Baker Type K02 Shock Proof Dial Gauge, range 0.01-10mm. Yellow dial face with revolution counter. Rugged design for workshop use.",
    price: "1225", mrp: "1630", sku: "BKR-K02", stock: 3,
    imageUrl: "/images/products/product-4.jpg",
    categorySlug: "measuring-tools", brandSlug: "baker"
  },
  {
    srNo: 5,
    name: "Digital Vernier Caliper 0-150mm ED-10 Baker",
    description: "Baker ED-10 Digital Vernier Caliper, range 0-150mm (6 inch). ABS zero function, inch/mm conversion. Resolution 0.01mm with LCD display.",
    price: "2995", mrp: "3620", sku: "BKR-ED10-150", stock: 2,
    imageUrl: "/images/products/product-5.webp",
    categorySlug: "measuring-tools", brandSlug: "baker"
  },
  {
    srNo: 6,
    name: "Digital Vernier Caliper 0-200mm ED-20 Baker",
    description: "Baker ED-20 Digital Vernier Caliper, range 0-200mm (8 inch). Large LCD display, ABS zero, inch/mm/fraction modes. Resolution 0.01mm.",
    price: "4175", mrp: "5450", sku: "BKR-ED20-200", stock: 1,
    imageUrl: "/images/products/product-6.webp",
    categorySlug: "measuring-tools", brandSlug: "baker"
  },
  {
    srNo: 7,
    name: "Outside Micrometer Set 0-100mm Baker",
    description: "Baker MMI Outside Micrometer Set, range 0-100mm. Set includes 0-25, 25-50, 50-75 and 75-100mm micrometers with standards. Supplied in fitted case.",
    price: "8075", mrp: "10550", sku: "BKR-MMI-100", stock: 1,
    imageUrl: "/images/products/product-7.jpg",
    categorySlug: "measuring-tools", brandSlug: "baker"
  },
  {
    srNo: 8,
    name: "Outside Micrometer 150-175mm MMC-175 Baker",
    description: "Baker MMC-175 Outside Micrometer, range 150-175mm. Resolution 0.01mm, ratchet thimble, lock ring. Carbide tipped anvil and spindle.",
    price: "3425", mrp: "4400", sku: "BKR-MMC175", stock: 1,
    imageUrl: "/images/products/product-8.webp",
    categorySlug: "measuring-tools", brandSlug: "baker"
  },
  {
    srNo: 9,
    name: "Outside Micrometer 175-200mm MMC-200 Baker",
    description: "Baker MMC-200 Outside Micrometer, range 175-200mm. Resolution 0.01mm, ratchet thimble, lock ring. Carbide tipped anvil and spindle.",
    price: "4075", mrp: "5250", sku: "BKR-MMC200", stock: 1,
    imageUrl: "/images/products/product-9.webp",
    categorySlug: "measuring-tools", brandSlug: "baker"
  },
  {
    srNo: 10,
    name: "Digital Micrometer 50-75mm DMM-75 Baker",
    description: "Baker DMM-75 Digital Outside Micrometer, range 50-75mm. Resolution 0.001mm, IP65 rating, ABS/INC modes. Large digital LCD display.",
    price: "9375", mrp: "12320", sku: "BKR-DMM75", stock: 1,
    imageUrl: "/images/products/product-10.jpg",
    categorySlug: "measuring-tools", brandSlug: "baker"
  },
  {
    srNo: 11,
    name: "Outside Micrometer 50-75mm MMC-75 Baker",
    description: "Baker MMC-75 Outside Micrometer, range 50-75mm. Resolution 0.01mm, ratchet thimble, carbide faces. Comes in fitted case.",
    price: "2022", mrp: "2530", sku: "BKR-MMC75", stock: 1,
    imageUrl: "/images/products/product-11.webp",
    categorySlug: "measuring-tools", brandSlug: "baker"
  },
  {
    srNo: 12,
    name: "Digital Micrometer 75-100mm DMM-100 Baker",
    description: "Baker DMM-100 Digital Outside Micrometer, range 75-100mm. Resolution 0.001mm, IP65 waterproof rating, ABS/INC measurement modes.",
    price: "10815", mrp: "14250", sku: "BKR-DMM100", stock: 1,
    imageUrl: "/images/products/product-12.webp",
    categorySlug: "measuring-tools", brandSlug: "baker"
  },
  {
    srNo: 13,
    name: "Outside Micrometer 75-100mm MMC-100 Baker",
    description: "Baker MMC-100 Outside Micrometer, range 75-100mm. Resolution 0.01mm, ratchet thimble, carbide faces. Suitable for large workpiece measurement.",
    price: "2145", mrp: "2750", sku: "BKR-MMC100", stock: 1,
    imageUrl: "/images/products/product-13.webp",
    categorySlug: "measuring-tools", brandSlug: "baker"
  },
  {
    srNo: 14,
    name: "Digimatic Micrometer 0-150mm 0.01mm Mitutoyo",
    description: "Mitutoyo Digimatic Outside Micrometer Set, range 0-150mm with interchangeable anvils, 0.01mm resolution. Includes digital display and standard. Premium Japanese precision.",
    price: "31995", mrp: "36340", sku: "MIT-SE-150", stock: 1,
    imageUrl: "/images/products/product-14.webp",
    categorySlug: "measuring-tools", brandSlug: "mitutoyo"
  },
  {
    srNo: 15,
    name: "Outside Micrometer 150-175mm Shahe",
    description: "Shahe Outside Micrometer, range 150-175mm. Resolution 0.01mm, ratchet thimble, hardened measuring faces. Reliable precision for large part measurement.",
    price: "2910", mrp: "3960", sku: "SHH-150-175", stock: 1,
    imageUrl: "/images/products/product-15.jpg",
    categorySlug: "measuring-tools", brandSlug: "shahe"
  },
];

export async function seedDatabase() {
  try {
    const [{ value: productCount }] = await db.select({ value: count() }).from(productsTable);
    if (productCount > 0) {
      console.log(`Database already seeded (${productCount} products found). Skipping.`);
      return;
    }

    console.log("Seeding database with 15 products...");

    for (const cat of categories) {
      await db.insert(categoriesTable).values(cat).onConflictDoNothing();
    }
    const dbCategories = await db.select().from(categoriesTable);
    const categoryMap = new Map(dbCategories.map(c => [c.slug, c.id]));

    for (const brand of brands) {
      await db.insert(brandsTable).values(brand).onConflictDoNothing();
    }
    const dbBrands = await db.select().from(brandsTable);
    const brandMap = new Map(dbBrands.map(b => [b.slug, b.id]));

    for (const product of products) {
      await db.insert(productsTable).values({
        name: product.name,
        description: product.description,
        price: product.price,
        mrp: product.mrp,
        sku: product.sku,
        stock: product.stock,
        imageUrl: product.imageUrl,
        sizes: [],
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
