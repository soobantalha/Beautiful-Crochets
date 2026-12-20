/**
 * ============================================================================
 * BEAUTIFUL CROCHETS — Executive Google Sheets Ledger & Free Email OTP Engine
 * Developed by Sooban Talha Technologies (https://soobantalhatech.xyz)
 * ============================================================================
 *
 * SETUP INSTRUCTIONS (3 Minutes, 100% Free, Single URL Env Var):
 * 1. Open Google Sheets (sheets.google.com) under crochetsbeautiful@gmail.com
 *    and create a new spreadsheet named: "Beautiful Crochets — Atelier Ledger".
 * 2. Click Extensions -> Apps Script.
 * 3. Delete any code in Code.gs and paste THIS ENTIRE FILE.
 * 4. Click Save (Ctrl+S), then run `setupWorkbook` once from the top dropdown
 *    to authorize Sheets & Gmail sending permissions.
 * 5. Click Deploy -> New deployment -> Select type: "Web app".
 *    - Description: Beautiful Crochets Live Webhook
 *    - Execute as: Me (crochetsbeautiful@gmail.com)
 *    - Who has access: Anyone
 * 6. Copy the generated Web App URL (ends with /exec) and paste it into:
 *    GOOGLE_SHEET_WEBHOOK_URL=https://script.google.com/macros/s/.../exec
 * ============================================================================
 */

var BRAND_PALETTE = {
  espresso: "#2A211B",
  caramel: "#C08457",
  cream: "#FAF6F0",
  peach: "#E8C4A0",
  white: "#FFFFFF",
  muted: "#7A6A5C",
  border: "#E6D8C8",
  amberBg: "#FEF3C7",
  amberText: "#92400E",
  greenBg: "#D1FAE5",
  greenText: "#065F46",
  roseBg: "#FFE4E6",
  roseText: "#9F1239",
  blueBg: "#DBEAFE",
  blueText: "#1E40AF",
};

var TABS = {
  SUMMARY: "Executive Dashboard",
  USERS: "Users & Activity",
  ORDERS: "Orders Ledger",
  SECURITY: "Admin Security",
};

/**
 * Run this once manually in Apps Script to initialize luxury formatting & tabs.
 */
function setupWorkbook() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureSummarySheet_(ss);
  ensureUsersSheet_(ss);
  ensureOrdersSheet_(ss);
  ensureSecuritySheet_(ss);
  return "Workbook initialized successfully.";
}

function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({
      ok: true,
      service: "Beautiful Crochets Atelier Webhook",
      developer: "Sooban Talha Technologies (https://soobantalhatech.xyz)",
      timestamp: new Date().toISOString(),
    })
  ).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    var payload = JSON.parse(raw);
    var action = payload.action || "track_activity";
    var ss = SpreadsheetApp.getActiveSpreadsheet();

    if (action === "track_activity") {
      handleTrackActivity_(ss, payload);
      return jsonOk_({ action: action });
    }

    if (action === "upsert_order") {
      handleUpsertOrder_(ss, payload);
      return jsonOk_({ action: action });
    }

    if (action === "send_otp") {
      handleSendOtp_(ss, payload);
      return jsonOk_({ action: action });
    }

    if (action === "send_order_email") {
      handleSendOrderEmail_(payload);
      return jsonOk_({ action: action });
    }

    if (action === "log_security") {
      handleLogSecurity_(ss, payload);
      return jsonOk_({ action: action });
    }

    return jsonOk_({ ignored: true, action: action });
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

/* ============================================================================
 * 1. USERS & ACTIVITY TRACKER
 * Tracks: Timestamp, Active User ID, Name, Email, Phone, Role, What Used,
 *         Order ID (if any), Order Status, Device
 * ============================================================================ */
function handleTrackActivity_(ss, data) {
  ensureSummarySheet_(ss);
  var sheet = ensureUsersSheet_(ss);

  var row = [
    formatTimestamp_(data.timestamp),
    data.userId || "guest",
    data.name || "Guest Visitor",
    data.email || "—",
    data.phone || "—",
    data.role || "customer",
    data.whatUsed || "Visited Storefront",
    data.orderId || "—",
    data.orderStatus ? String(data.orderStatus).toUpperCase() : "—",
    data.device || "Web",
  ];

  sheet.appendRow(row);
  var lastRow = sheet.getLastRow();
  styleDataRow_(sheet, lastRow, row.length);
}

/* ============================================================================
 * 2. ORDERS LEDGER (UPSERT BY ORDER ID)
 * ============================================================================ */
function handleUpsertOrder_(ss, data) {
  ensureSummarySheet_(ss);
  var sheet = ensureOrdersSheet_(ss);

  var orderId = String(data.orderId || "");
  var values = [
    formatTimestamp_(data.updatedAt || data.timestamp),
    orderId,
    data.orderNumber || "—",
    data.userId || "—",
    data.customerName || "—",
    data.email || "—",
    data.phone || "—",
    data.itemsSummary || "—",
    typeof data.totalDollars === "number" ? data.totalDollars : Number(data.totalDollars || 0),
    String(data.status || "in_review").toUpperCase(),
    data.location || "—",
    data.notes || "—",
  ];

  var targetRow = findRowByColValue_(sheet, 2, orderId);
  if (targetRow > 1) {
    sheet.getRange(targetRow, 1, 1, values.length).setValues([values]);
  } else {
    sheet.appendRow(values);
    targetRow = sheet.getLastRow();
  }

  styleDataRow_(sheet, targetRow, values.length);
  sheet.getRange(targetRow, 9).setNumberFormat("₹#,##0.00");
  applyOrderStatusBadge_(sheet.getRange(targetRow, 10), values[9]);
}

/* ============================================================================
 * 3. FREE ADMIN NEW-DEVICE EMAIL OTP DELIVERY
 * ============================================================================ */
function handleSendOtp_(ss, data) {
  var email = String(data.email || "").trim();
  var code = String(data.code || "").trim();
  var deviceLabel = String(data.deviceLabel || "New Browser / Device");

  if (!email || !code) {
    throw new Error("Missing email or OTP code");
  }

  var subject = "Beautiful Crochets Admin Verification Code: " + code;
  var htmlBody =
    '<div style="font-family: Georgia, serif; background:#FAF6F0; padding:32px; color:#2A211B;">' +
    '  <div style="max-width:520px; margin:0 auto; background:#FFFFFF; border:1px solid #E6D8C8; border-radius:20px; padding:32px;">' +
    '    <p style="font-size:11px; letter-spacing:3px; text-transform:uppercase; color:#C08457; margin:0 0 8px;">Beautiful Crochets · Admin Security</p>' +
    '    <h1 style="font-size:24px; margin:0 0 12px; font-weight:600;">New Device Sign-In Verification</h1>' +
    '    <p style="font-size:14px; line-height:1.6; color:#7A6A5C; margin:0 0 20px;">' +
    '      An admin sign-in was detected on <strong>' + escapeHtml_(deviceLabel) + '</strong>. Enter the 6-digit code below within 10 minutes to trust this device:' +
    '    </p>' +
    '    <div style="background:#FAF6F0; border:1px dashed #C08457; border-radius:14px; padding:18px; text-align:center; margin:20px 0;">' +
    '      <span style="font-family:monospace; font-size:34px; font-weight:700; letter-spacing:8px; color:#2A211B;">' + escapeHtml_(code) + '</span>' +
    '    </div>' +
    '    <p style="font-size:12px; color:#7A6A5C; margin:16px 0 0;">If this was not you, sign out of Google sessions immediately.</p>' +
    '    <hr style="border:none; border-top:1px solid #E6D8C8; margin:24px 0 14px;" />' +
    '    <p style="font-size:11px; color:#7A6A5C; margin:0;">Developed by <a href="https://soobantalhatech.xyz" style="color:#C08457; text-decoration:none;">Sooban Talha Technologies</a></p>' +
    '  </div>' +
    '</div>';

  MailApp.sendEmail({
    to: email,
    subject: subject,
    htmlBody: htmlBody,
    name: "Beautiful Crochets Security",
  });

  handleLogSecurity_(ss, {
    timestamp: data.timestamp,
    adminEmail: email,
    deviceId: data.deviceId || "unknown",
    event: "OTP_EMAILED",
    details: "Verification code dispatched to " + email + " (" + deviceLabel + ")",
  });
}

/* ============================================================================
 * 4. OPTIONAL FREE ORDER STATUS EMAIL VIA MAILAPP
 * ============================================================================ */
function handleSendOrderEmail_(data) {
  var to = String(data.to || "").trim();
  var subject = String(data.subject || "Beautiful Crochets Order Update");
  var message = String(data.message || "");
  if (!to || !message) return;

  MailApp.sendEmail({
    to: to,
    subject: subject,
    htmlBody:
      '<div style="font-family:Georgia,serif;background:#FAF6F0;padding:28px;color:#2A211B;">' +
      '<div style="max-width:540px;margin:0 auto;background:#FFFFFF;border:1px solid #E6D8C8;border-radius:18px;padding:28px;">' +
      '<p style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#C08457;margin:0 0 8px;">Beautiful Crochets</p>' +
      '<h2 style="margin:0 0 12px;">' + escapeHtml_(subject) + '</h2>' +
      '<p style="font-size:14px;line-height:1.65;color:#2A211B;">' + message + '</p>' +
      '<hr style="border:none;border-top:1px solid #E6D8C8;margin:22px 0 12px;" />' +
      '<p style="font-size:11px;color:#7A6A5C;margin:0;">Developed by <a href="https://soobantalhatech.xyz" style="color:#C08457;">Sooban Talha Technologies</a></p>' +
      '</div></div>',
    name: "Beautiful Crochets Atelier",
  });
}

function handleLogSecurity_(ss, data) {
  var sheet = ensureSecuritySheet_(ss);
  var row = [
    formatTimestamp_(data.timestamp),
    data.adminEmail || "—",
    data.deviceId || "—",
    data.event || "SECURITY_EVENT",
    data.details || "—",
  ];
  sheet.appendRow(row);
  styleDataRow_(sheet, sheet.getLastRow(), row.length);
}

/* ============================================================================
 * SHEET BUILDERS & LUXURY STYLING
 * ============================================================================ */
function ensureSummarySheet_(ss) {
  var sheet = ss.getSheetByName(TABS.SUMMARY);
  if (sheet) return sheet;

  sheet = ss.insertSheet(TABS.SUMMARY, 0);
  sheet.setTabColor(BRAND_PALETTE.caramel);
  sheet.setHiddenGridlines(true);

  sheet.getRange("B2:E2").merge()
    .setValue("BEAUTIFUL CROCHETS — EXECUTIVE ATELIER LEDGER")
    .setFontFamily("Georgia")
    .setFontSize(18)
    .setFontWeight("bold")
    .setFontColor(BRAND_PALETTE.cream)
    .setBackground(BRAND_PALETTE.espresso)
    .setVerticalAlignment("middle");
  sheet.setRowHeight(2, 46);

  sheet.getRange("B3:E3").merge()
    .setValue("Crafted Beyond the Ordinary · Developed by Sooban Talha Technologies (soobantalhatech.xyz)")
    .setFontSize(10)
    .setFontStyle("italic")
    .setFontColor(BRAND_PALETTE.espresso)
    .setBackground(BRAND_PALETTE.peach);
  sheet.setRowHeight(3, 26);

  var metrics = [
    ["Metric", "Live Value", "Source Tab", "Notes"],
    ["Tracked Activity Events", "=MAX(0, COUNTA('" + TABS.USERS + "'!A2:A))", TABS.USERS, "Every active user action"],
    ["Unique Active Users (UIDs)", "=IFERROR(COUNTA(UNIQUE(FILTER('" + TABS.USERS + "'!B2:B, '" + TABS.USERS + "'!B2:B<>\"\", '" + TABS.USERS + "'!B2:B<>\"guest\"))), 0)", TABS.USERS, "Authenticated unique patrons"],
    ["Total Booked Orders", "=MAX(0, COUNTA('" + TABS.ORDERS + "'!B2:B))", TABS.ORDERS, "All booked orders"],
    ["Orders In Review", "=COUNTIF('" + TABS.ORDERS + "'!J2:J, \"IN_REVIEW\")", TABS.ORDERS, "Awaiting admin Accept / Decline"],
    ["Accepted / Active Orders", "=COUNTIF('" + TABS.ORDERS + "'!J2:J, \"ACCEPTED\")+COUNTIF('" + TABS.ORDERS + "'!J2:J, \"PROCESSING\")+COUNTIF('" + TABS.ORDERS + "'!J2:J, \"SHIPPED\")+COUNTIF('" + TABS.ORDERS + "'!J2:J, \"DELIVERED\")", TABS.ORDERS, "Confirmed orders"],
    ["Declined Orders", "=COUNTIF('" + TABS.ORDERS + "'!J2:J, \"DECLINED\")", TABS.ORDERS, "Declined in admin review"],
    ["Confirmed Order Value (₹)", "=SUMIFS('" + TABS.ORDERS + "'!I2:I, '" + TABS.ORDERS + "'!J2:J, \"<>DECLINED\", '" + TABS.ORDERS + "'!J2:J, \"<>CANCELLED\")", TABS.ORDERS, "Excludes declined & cancelled"],
  ];

  var range = sheet.getRange(5, 2, metrics.length, 4);
  range.setValues(metrics);
  sheet.getRange(5, 2, 1, 4)
    .setBackground(BRAND_PALETTE.espresso)
    .setFontColor(BRAND_PALETTE.cream)
    .setFontWeight("bold");
  sheet.getRange(6, 2, metrics.length - 1, 4)
    .setBackground(BRAND_PALETTE.cream)
    .setBorder(true, true, true, true, true, true, BRAND_PALETTE.border, SpreadsheetApp.BorderStyle.SOLID);
  sheet.getRange(6, 3, metrics.length - 1, 1).setFontWeight("bold").setFontSize(12);
  sheet.getRange(12, 3).setNumberFormat("₹#,##0.00");

  sheet.setColumnWidth(1, 30);
  sheet.setColumnWidth(2, 260);
  sheet.setColumnWidth(3, 160);
  sheet.setColumnWidth(4, 160);
  sheet.setColumnWidth(5, 260);
  return sheet;
}

function ensureUsersSheet_(ss) {
  var sheet = ss.getSheetByName(TABS.USERS);
  if (sheet) return sheet;

  sheet = ss.insertSheet(TABS.USERS);
  sheet.setTabColor(BRAND_PALETTE.espresso);
  var headers = [
    "Timestamp",
    "Active User ID (UID)",
    "Name",
    "Email",
    "Phone / WhatsApp",
    "Role",
    "What Used / Action",
    "Order ID (if any)",
    "Order Status",
    "Device",
  ];
  initHeaderRow_(sheet, headers, [160, 210, 170, 220, 150, 110, 260, 160, 130, 160]);
  return sheet;
}

function ensureOrdersSheet_(ss) {
  var sheet = ss.getSheetByName(TABS.ORDERS);
  if (sheet) return sheet;

  sheet = ss.insertSheet(TABS.ORDERS);
  sheet.setTabColor("#4A7C59");
  var headers = [
    "Updated At",
    "Order ID",
    "Order Number",
    "User ID",
    "Customer Name",
    "Email",
    "Phone / WhatsApp",
    "Items",
    "Total (₹)",
    "Status",
    "City / Country",
    "Notes / Reason",
  ];
  initHeaderRow_(sheet, headers, [160, 180, 140, 200, 170, 210, 150, 260, 110, 130, 170, 240]);
  return sheet;
}

function ensureSecuritySheet_(ss) {
  var sheet = ss.getSheetByName(TABS.SECURITY);
  if (sheet) return sheet;

  sheet = ss.insertSheet(TABS.SECURITY);
  sheet.setTabColor("#B23A3A");
  var headers = ["Timestamp", "Admin Email", "Device ID", "Event", "Details"];
  initHeaderRow_(sheet, headers, [160, 220, 210, 170, 340]);
  return sheet;
}

function initHeaderRow_(sheet, headers, widths) {
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  sheet.getRange(1, 1, 1, headers.length)
    .setBackground(BRAND_PALETTE.espresso)
    .setFontColor(BRAND_PALETTE.cream)
    .setFontWeight("bold")
    .setFontSize(10)
    .setVerticalAlignment("middle");
  sheet.setRowHeight(1, 34);
  sheet.setFrozenRows(1);
  for (var i = 0; i < widths.length; i++) {
    sheet.setColumnWidth(i + 1, widths[i]);
  }
}

function styleDataRow_(sheet, rowIdx, colCount) {
  var bg = rowIdx % 2 === 0 ? BRAND_PALETTE.white : BRAND_PALETTE.cream;
  sheet.getRange(rowIdx, 1, 1, colCount)
    .setBackground(bg)
    .setFontColor(BRAND_PALETTE.espresso)
    .setFontSize(10)
    .setVerticalAlignment("middle")
    .setBorder(true, true, true, true, true, true, BRAND_PALETTE.border, SpreadsheetApp.BorderStyle.SOLID);
  sheet.setRowHeight(rowIdx, 26);
}

function applyOrderStatusBadge_(cell, statusText) {
  var s = String(statusText || "").toUpperCase();
  if (s === "IN_REVIEW") {
    cell.setBackground(BRAND_PALETTE.amberBg).setFontColor(BRAND_PALETTE.amberText).setFontWeight("bold");
  } else if (s === "ACCEPTED" || s === "DELIVERED") {
    cell.setBackground(BRAND_PALETTE.greenBg).setFontColor(BRAND_PALETTE.greenText).setFontWeight("bold");
  } else if (s === "DECLINED" || s === "CANCELLED") {
    cell.setBackground(BRAND_PALETTE.roseBg).setFontColor(BRAND_PALETTE.roseText).setFontWeight("bold");
  } else {
    cell.setBackground(BRAND_PALETTE.blueBg).setFontColor(BRAND_PALETTE.blueText).setFontWeight("bold");
  }
}

function findRowByColValue_(sheet, colIndex, value) {
  if (!value) return -1;
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;
  var vals = sheet.getRange(2, colIndex, lastRow - 1, 1).getValues();
  for (var i = 0; i < vals.length; i++) {
    if (String(vals[i][0]) === String(value)) {
      return i + 2;
    }
  }
  return -1;
}

function formatTimestamp_(iso) {
  try {
    var d = iso ? new Date(iso) : new Date();
    return Utilities.formatDate(d, Session.getScriptTimeZone() || "UTC", "yyyy-MM-dd HH:mm:ss");
  } catch (e) {
    return new Date().toISOString();
  }
}

function escapeHtml_(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function jsonOk_(extra) {
  var res = { ok: true };
  if (extra) {
    for (var k in extra) res[k] = extra[k];
  }
  return ContentService.createTextOutput(JSON.stringify(res)).setMimeType(
    ContentService.MimeType.JSON
  );
}
