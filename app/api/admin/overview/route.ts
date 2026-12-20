import { NextResponse } from "next/server";
import { adminDb, isAdminConfigured, requireAdmin } from "@/lib/firebase/admin";
import { getSiteSettings } from "@/lib/catalog";
import type { Order, Product, VisitorLog } from "@/types";

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const settings = await getSiteSettings();

  if (!isAdminConfigured || !adminDb) {
    return NextResponse.json({
      kpis: {
        revenue: 0,
        orders: 0,
        inReview: 0,
        accepted: 0,
        customers: 0,
        unreadMessages: 0,
        pendingReviews: 0,
        newCustomOrders: 0,
      },
      chartData: [],
      inReviewOrders: [],
      recentOrders: [],
      recentVisitors: [],
      lowStock: [],
      googleSheetUrl: settings.googleSheetUrl || "",
    });
  }

  const [
    ordersSnap,
    usersSnap,
    msgsSnap,
    productsSnap,
    reviewsSnap,
    customSnap,
    visitorsSnap,
  ] = await Promise.all([
    adminDb.collection("orders").get(),
    adminDb.collection("users").get(),
    adminDb.collection("messages").where("isRead", "==", false).get(),
    adminDb.collection("products").get(),
    adminDb.collection("reviews").where("isApproved", "==", false).get(),
    adminDb.collection("customOrders").where("status", "==", "new").get(),
    adminDb.collection("visitorLogs").orderBy("lastSeenAt", "desc").limit(6).get().catch(() => null),
  ]);

  const orders = ordersSnap.docs
    .map((d) => ({ id: d.id, ...(d.data() as Omit<Order, "id">) }))
    .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));

  const products = productsSnap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Product, "id">),
  }));

  const validOrders = orders.filter(
    (o) => o.status !== "cancelled" && o.status !== "declined"
  );
  const totalRevenue = validOrders.reduce((sum, o) => sum + (o.total || 0), 0);

  const inReviewOrders = orders.filter((o) => o.status === "in_review");
  const acceptedCount = orders.filter((o) =>
    ["accepted", "processing", "shipped", "delivered"].includes(o.status)
  ).length;

  const today = new Date();
  const dailyMap = new Map<string, number>();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    dailyMap.set(key, 0);
  }
  for (const ord of validOrders) {
    const key = (ord.createdAt || "").slice(0, 10);
    if (dailyMap.has(key)) {
      dailyMap.set(
        key,
        (dailyMap.get(key) || 0) + Math.round((ord.total || 0) / 100)
      );
    }
  }

  const chartData = Array.from(dailyMap.entries()).map(([date, revenue]) => ({
    date: date.slice(5),
    revenue,
  }));

  const lowStock = products
    .filter((p) => p.stock <= 5)
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 6);

  const recentVisitors = visitorsSnap
    ? visitorsSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<VisitorLog, "id">),
      }))
    : [];

  return NextResponse.json({
    kpis: {
      revenue: totalRevenue,
      orders: orders.length,
      inReview: inReviewOrders.length,
      accepted: acceptedCount,
      customers: usersSnap.size,
      unreadMessages: msgsSnap.size,
      pendingReviews: reviewsSnap.size,
      newCustomOrders: customSnap.size,
    },
    chartData,
    inReviewOrders: inReviewOrders.slice(0, 8),
    recentOrders: orders.slice(0, 6),
    recentVisitors,
    lowStock,
    googleSheetUrl: settings.googleSheetUrl || "",
  });
}
