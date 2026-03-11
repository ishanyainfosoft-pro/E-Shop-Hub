# TCPL Tools E-Commerce Store

## Overview

Full-stack e-commerce application for TCPL ("Let's Go Tools") — an industrial tools store. Built with React + Vite frontend and Express + PostgreSQL backend.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui
- **Charts**: Recharts (admin dashboard)
- **QR Codes**: qrcode.react (payment page)
- **Forms**: react-hook-form + @hookform/resolvers

## Features

1. **Customer Storefront**
   - Home page with hero banner and featured products
   - Products catalog with filters (brand, category, size) and search
   - Product detail page with size selector and add to cart
   - Shopping cart with quantity controls
   - Checkout with customer info and payment method selection
   - QR code payment page for UPI payments
   - Order tracking by tracking number

2. **Admin Panel** (`/admin`)
   - Dashboard with stats (revenue, orders, products, customers) and charts
   - Product management (add/edit/delete) with category, brand, size, pricing
   - Order management with status updates
   - Category and brand management

3. **Payment Gateway**
   - UPI/QR code payment (generates UPI deep link as QR)
   - Cash on Delivery
   - Bank Transfer (with bank details)
   - Payment verification endpoint

4. **Order Tracking**
   - Real-time order status timeline
   - Track by tracking number (TCPL-xxxx format)

## Structure

```text
artifacts/
├── api-server/         # Express API server
│   └── src/routes/
│       ├── products.ts    # Products, categories, brands, sizes
│       ├── cart.ts        # Cart management (session-based)
│       ├── orders.ts      # Order creation and tracking
│       ├── payments.ts    # Payment initiation and verification
│       └── admin.ts       # Admin CRUD and dashboard
└── tcpl-store/         # React + Vite frontend (serves at /)
    └── src/
        ├── pages/
        │   ├── home.tsx
        │   ├── products.tsx
        │   ├── product-detail.tsx
        │   ├── cart.tsx
        │   ├── checkout.tsx
        │   ├── payment.tsx
        │   ├── track.tsx
        │   └── admin/
        │       ├── dashboard.tsx
        │       ├── products.tsx
        │       └── orders.tsx
        └── components/
            ├── layout/store-layout.tsx
            ├── layout/admin-layout.tsx
            └── product-card.tsx

lib/
├── api-spec/           # OpenAPI spec + Orval codegen config
├── api-client-react/   # Generated React Query hooks
├── api-zod/            # Generated Zod schemas
└── db/                 # Drizzle ORM schema
    └── src/schema/
        ├── categories.ts
        ├── brands.ts
        ├── products.ts
        ├── orders.ts
        └── cart.ts
```

## Database Schema

- `categories` — Product categories
- `brands` — Brands (TCPL, Bosch, Stanley, Mitutoyo, Sandvik, DeWalt)
- `products` — Products with sizes array, pricing, stock
- `cart_items` — Session-based cart items
- `orders` — Customer orders with tracking
- `order_items` — Individual order line items

## Environment Variables

- `DATABASE_URL` — PostgreSQL connection string (set by Replit)
- `UPI_ID` — UPI payment ID (default: tcpltools@paytm)
- `MERCHANT_NAME` — Merchant name for UPI (default: TCPL Tools)

## Seeded Data

12 products across 6 categories and 6 brands are pre-loaded for demonstration.
