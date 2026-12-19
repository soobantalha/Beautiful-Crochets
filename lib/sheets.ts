export interface SheetActivityPayload {
  userId: string;
  name: string;
  email: string;
  phone?: string;
  role?: string;
  whatUsed: string;
  orderId?: string;
  orderStatus?: string;
  device?: string;
}

export interface SheetOrderPayload {
  orderId: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  email: string;
  phone: string;
  itemsSummary: string;
  totalDollars: number;
  status: string;
  location: string;
  notes?: string;
  updatedAt?: string;
}

async function postToSheetWebhook(payload: Record<string, unknown>): Promise<boolean> {
  const url = process.env.GOOGLE_SHEET_WEBHOOK_URL;
  if (!url || url.includes("YOUR_DEPLOY_ID")) {
    return false;
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...payload,
        timestamp: new Date().toISOString(),
      }),
      redirect: "follow",
    });
    return res.ok;
  } catch (error) {
    console.error("[GoogleSheet] Webhook call failed:", error);
    return false;
  }
}

export async function trackSheetActivity(data: SheetActivityPayload) {
  return postToSheetWebhook({
    action: "track_activity",
    ...data,
  });
}

export async function syncOrderToSheet(data: SheetOrderPayload) {
  return postToSheetWebhook({
    action: "upsert_order",
    ...data,
  });
}

export async function sendAdminOtpViaSheet(params: {
  email: string;
  code: string;
  deviceId: string;
  deviceLabel: string;
}) {
  return postToSheetWebhook({
    action: "send_otp",
    ...params,
  });
}

export async function sendOrderEmailViaSheet(params: {
  to: string;
  subject: string;
  message: string;
}) {
  return postToSheetWebhook({
    action: "send_order_email",
    ...params,
  });
}

export async function logSecurityToSheet(params: {
  adminEmail: string;
  deviceId: string;
  event: string;
  details: string;
}) {
  return postToSheetWebhook({
    action: "log_security",
    ...params,
  });
}
