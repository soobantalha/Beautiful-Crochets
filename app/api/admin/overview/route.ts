import { NextResponse } from "next/server";
import { adminDb, isAdminConfigured, requireAdmin } from "@/lib/firebase/admin";
import type { Order, Product } from "@/types";

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!isAdminConfigured || !adminDb) {
    return NextResponse.json({
      kpis: { revenue: 0, orders: 0, customers: 0, unreadMessages: 0 },
      chartData: [],
      recentOrders: [],
      lowStock: [],
    });
  }

  const [ordersSnap, usersSnap, msgsSnap, productsSnap] = await Promise.all([
    adminDb.collection("orders").get(),
    adminDb.collection("users").get(),
    adminDb.collection("messages").where("isRead", "==", false).get(),
    adminDb.collection("products").get(),
  ]);

  const orders = ordersSnap.docs
    .map((d) => ({ id: d.id, ...(d.data() as Omit<Order, "id">) }))
    .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));

  const products = productsSnap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Product, "id">),
  }));

  const validOrders = orders.filter((o) => o.status !== "cancelled");
  const totalRevenue = validOrders.reduce((sum, o) => sum + (o.total || 0), 0);

  // Build 30-day revenue series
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
      dailyMap.set(key, (dailyMap.get(key) || 0) + Math.round((ord.total || 0) / 100));
    }
  }

  const chartData = Array.from(dailyMap.entries()).map(([date, revenue]) => ({
    date: date.slice(5), // MM-DD
    revenue,
  }));

  const lowStock = products
    .filter((p) => p.stock <= 5)
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 6);

  return NextResponse.json({
    kpis: {
      revenue: totalRevenue,
      orders: orders.length,
      customers: usersSnap.size,
      unreadMessages: msgsSnap.size,
    },
    chartData,
    recentOrders: orders.slice(0, 6),
    lowStock,
  });
}
