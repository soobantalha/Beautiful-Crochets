import { NextResponse } from "next/server";
import { adminDb, isAdminConfigured, verifyRequestUser } from "@/lib/firebase/admin";
import { checkoutSchema } from "@/lib/validators";
import { getSiteSettings } from "@/lib/catalog";
import { generateOrderNumber } from "@/lib/utils";
import { sendEmail } from "@/lib/email";
import type { Order, OrderItem, Product } from "@/types";

export async function POST(request: Request) {
  const user = await verifyRequestUser(request);
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in with Google to place an order." },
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
      paymentMethod: body.paymentMethod || "cod",
      notes: body.notes || "",
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid checkout details" },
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

    // Verify prices and stock directly from Firestore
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
      return NextResponse.json({ error: "No valid items in order" }, { status: 400 });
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
      status: "pending",
      paymentMethod: parsed.data.paymentMethod,
      paymentStatus: "pending",
      shippingAddress: parsed.data.shippingAddress,
      notes: parsed.data.notes || "",
      createdAt: now,
      updatedAt: now,
    };

    batch.set(orderRef, orderData);
    await batch.commit();

    if (user.email) {
      await sendEmail({
        to: user.email,
        subject: `Order Confirmed — ${orderNumber} | Beautiful Crochets`,
        html: `
          <div style="font-family: Georgia, serif; color: #2A211B; max-width: 560px; margin: 0 auto;">
            <h2>Thank you for your Beautiful Crochets order, ${parsed.data.shippingAddress.fullName}!</h2>
            <p>Your order <strong>${orderNumber}</strong> has been received and queued for our studio team.</p>
            <p>Total: <strong>$${(total / 100).toFixed(2)}</strong> (${parsed.data.paymentMethod.toUpperCase()})</p>
            <p style="color:#7A6A5C;">Handmade with love, crafted to last.</p>
          </div>
        `,
      });
    }

    return NextResponse.json({
      order: { id: orderRef.id, ...orderData },
    });
  } catch (error) {
    console.error("[/api/orders/create] Error:", error);
    return NextResponse.json(
      { error: "Unable to create order" },
      { status: 500 }
    );
  }
}
