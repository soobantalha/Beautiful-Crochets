import { NextResponse } from "next/server";
import { adminDb, isAdminConfigured, verifyRequestUser } from "@/lib/firebase/admin";
import { checkoutSchema } from "@/lib/validators";
import { getSiteSettings } from "@/lib/catalog";
import { generateOrderNumber } from "@/lib/utils";
import { sendEmail } from "@/lib/email";
import {
  sendOrderEmailViaSheet,
  syncOrderToSheet,
  trackSheetActivity,
} from "@/lib/sheets";
import type { Order, OrderItem, Product } from "@/types";

export async function POST(request: Request) {
  const user = await verifyRequestUser(request);
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in with Google to book an order." },
      { status: 401 }
    );
  }

  if (!isAdminConfigured || !adminDb) {
    return NextResponse.json(
      {
        error:
          "Database is not configured yet. Add Firebase Admin credentials to .env.local.",
      },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const parsed = checkoutSchema.safeParse({
      shippingAddress: body.shippingAddress,
      paymentMethod: body.paymentMethod || "review_whatsapp",
      notes: body.notes || "",
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid order details" },
        { status: 400 }
      );
    }

    const rawItems = Array.isArray(body.items) ? body.items : [];
    if (rawItems.length === 0) {
      return NextResponse.json({ error: "Your bag is empty" }, { status: 400 });
    }

    const settings = await getSiteSettings();
    const verifiedItems: OrderItem[] = [];
    let subtotal = 0;

    const batch = adminDb.batch();

    for (const raw of rawItems) {
      const productId = String(raw.productId || "");
      const qty = Math.max(1, Math.min(20, Number(raw.qty) || 1));
      if (!productId) continue;

      const prodRef = adminDb.collection("products").doc(productId);
      const prodSnap = await prodRef.get();

      if (!prodSnap.exists) {
        return NextResponse.json(
          { error: `Product ${raw.title || productId} is no longer available.` },
          { status: 404 }
        );
      }

      const prod = prodSnap.data() as Product;
      if (!prod.isActive || prod.stock < qty) {
        return NextResponse.json(
          {
            error: `Insufficient stock for ${prod.title}. Available: ${prod.stock}.`,
          },
          { status: 409 }
        );
      }

      verifiedItems.push({
        productId,
        slug: prod.slug,
        title: prod.title,
        price: prod.price,
        qty,
        image: prod.images?.[0] || "/products/sample-tote/main.svg",
      });

      subtotal += prod.price * qty;

      batch.update(prodRef, {
        stock: prod.stock - qty,
        updatedAt: new Date().toISOString(),
      });
    }

    if (verifiedItems.length === 0) {
      return NextResponse.json(
        { error: "No valid items in order" },
        { status: 400 }
      );
    }

    const shipping =
      subtotal >= settings.freeShippingThreshold ? 0 : settings.shippingFee;
    const total = subtotal + shipping;
    const now = new Date().toISOString();
    const orderNumber = generateOrderNumber();

    const orderRef = adminDb.collection("orders").doc();
    const orderData: Omit<Order, "id"> = {
      orderNumber,
      userId: user.uid,
      userEmail: user.email,
      items: verifiedItems,
      subtotal,
      shipping,
      total,
      status: "in_review",
      paymentMethod: parsed.data.paymentMethod,
      paymentStatus: "pending",
      shippingAddress: parsed.data.shippingAddress,
      notes: parsed.data.notes || "",
      createdAt: now,
      updatedAt: now,
    };

    batch.set(orderRef, orderData);
    // Keep user phone synced
    batch.set(
      adminDb.collection("users").doc(user.uid),
      {
        phone: parsed.data.shippingAddress.phone,
        updatedAt: now,
      },
      { merge: true }
    );
    await batch.commit();

    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL || "https://beautifulcrochets.vercel.app";
    const statusUrl = `${siteUrl}/thank-you/${orderRef.id}`;
    const itemsSummary = verifiedItems
      .map((i) => `${i.qty}x ${i.title}`)
      .join(", ");

    // Non-blocking sync to Google Sheets + Free Email Notification
    Promise.all([
      syncOrderToSheet({
        orderId: orderRef.id,
        orderNumber,
        userId: user.uid,
        customerName: parsed.data.shippingAddress.fullName,
        email: user.email,
        phone: parsed.data.shippingAddress.phone,
        itemsSummary,
        totalDollars: Number((total / 100).toFixed(2)),
        status: "in_review",
        location: `${parsed.data.shippingAddress.city}, ${parsed.data.shippingAddress.country}`,
        notes: parsed.data.notes || "",
        updatedAt: now,
      }),
      trackSheetActivity({
        userId: user.uid,
        name: parsed.data.shippingAddress.fullName || user.name,
        email: user.email,
        phone: parsed.data.shippingAddress.phone,
        role: user.role,
        whatUsed: "Booked Order for Review",
        orderId: orderNumber,
        orderStatus: "in_review",
      }),
      user.email
        ? sendOrderEmailViaSheet({
            to: user.email,
            subject: `Order Booked for Review — ${orderNumber} | Beautiful Crochets`,
            message: `Dear ${parsed.data.shippingAddress.fullName},<br/><br/>Your order <strong>${orderNumber}</strong> (${itemsSummary}) has been <strong>booked for review</strong>.<br/><br/>Estimated Total: <strong>₹${(total / 100).toLocaleString("en-IN")}</strong><br/><br/>Once our studio accepts your order, we will reach out via WhatsApp (${parsed.data.shippingAddress.phone}) to finalize delivery & payment.<br/><br/>Track live status anytime: <a href="${statusUrl}">${statusUrl}</a>`,
          })
        : Promise.resolve(false),
      user.email
        ? sendEmail({
            to: user.email,
            subject: `Order Booked for Review — ${orderNumber} | Beautiful Crochets`,
            html: `<p>Your order <strong>${orderNumber}</strong> has been booked for review. Track status at <a href="${statusUrl}">${statusUrl}</a>.</p>`,
          })
        : Promise.resolve({ sent: false }),
    ]).catch(() => {});

    return NextResponse.json({
      order: { id: orderRef.id, ...orderData },
    });
  } catch (error) {
    console.error("[/api/orders/create] Error:", error);
    return NextResponse.json(
      { error: "Unable to book order" },
      { status: 500 }
    );
  }
}
