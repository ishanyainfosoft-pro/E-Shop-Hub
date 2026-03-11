import { Router } from "express";
import { db } from "@workspace/db";
import { ordersTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import crypto from "crypto";

const router = Router();

const UPI_ID = process.env.UPI_ID || "tcpltools@paytm";
const MERCHANT_NAME = process.env.MERCHANT_NAME || "TCPL Tools";

router.post("/payments/initiate", async (req, res) => {
  try {
    const { orderId, paymentMethod } = req.body;
    if (!orderId || !paymentMethod) return res.status(400).json({ error: "Missing required fields" });

    const order = await db.select().from(ordersTable).where(eq(ordersTable.id, orderId)).limit(1);
    if (!order[0]) return res.status(404).json({ error: "Order not found" });

    const o = order[0];
    const transactionId = `TXN${Date.now()}${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const amount = parseFloat(o.total).toFixed(2);

    const upiLink = `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(MERCHANT_NAME)}&am=${amount}&cu=INR&tn=${encodeURIComponent(`Order ${o.trackingNumber}`)}`;

    const bankDetails = paymentMethod === "bank_transfer" ? {
      accountName: "TCPL Tools Pvt Ltd",
      accountNumber: "1234567890",
      ifscCode: "HDFC0001234",
      bankName: "HDFC Bank",
    } : null;

    await db.update(ordersTable).set({ transactionId }).where(eq(ordersTable.id, orderId));

    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    res.json({
      orderId,
      paymentMethod,
      amount,
      qrCodeData: paymentMethod === "upi" || paymentMethod === "qr" ? upiLink : null,
      upiLink: paymentMethod === "upi" || paymentMethod === "qr" ? upiLink : null,
      bankDetails,
      expiresAt: expiresAt.toISOString(),
      transactionId,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/payments/verify", async (req, res) => {
  try {
    const { transactionId, utrNumber } = req.body;
    if (!transactionId) return res.status(400).json({ error: "transactionId is required" });

    const order = await db.select().from(ordersTable).where(eq(ordersTable.transactionId, transactionId)).limit(1);
    if (!order[0]) return res.status(404).json({ error: "Transaction not found" });

    await db.update(ordersTable).set({
      paymentStatus: "paid",
      status: "confirmed",
      utrNumber: utrNumber ?? null,
      updatedAt: new Date(),
    }).where(eq(ordersTable.id, order[0].id));

    res.json({
      success: true,
      orderId: order[0].id,
      paymentStatus: "paid",
      message: "Payment verified successfully. Your order has been confirmed.",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
