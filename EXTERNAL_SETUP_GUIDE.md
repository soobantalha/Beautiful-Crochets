# External Setup Guide — Beautiful Crochets (100% Free Tier)

> **Developed by [Sooban Talha Technologies](https://soobantalhatech.xyz)**  
> Studio Contact Email: `crochetsbeautiful@gmail.com`

This guide gives you **every single external configuration, rule, script, and Vercel environment variable** needed to launch Beautiful Crochets with **$0/month cost**.

---

## 1. Firebase Setup (Spark Free Plan + Google Auth + Firestore)

1. Go to [console.firebase.google.com](https://console.firebase.google.com/) and create a project (`beautiful-crochets`).
2. **Enable Google Authentication:**
   - Open **Build → Authentication → Get started**.
   - Select **Sign-in method → Google → Enable**.
   - Set support email to `crochetsbeautiful@gmail.com` and Save.
   - Under **Authentication → Settings → Authorized domains**, add your Vercel production domain (e.g. `beautifulcrochets.vercel.app`) alongside `localhost`.
3. **Create Firestore Database:**
   - Open **Build → Firestore Database → Create database** → Start in **Production mode**.
   - Open the **Rules** tab, paste the exact contents of `firestore.rules` from this repository, and click **Publish**.
4. **Get Client SDK Keys (`NEXT_PUBLIC_FIREBASE_*`):**
   - Go to **Project Settings (gear icon) → General → Your apps → Web (`</>`)**.
   - Register the app and copy:
     - `NEXT_PUBLIC_FIREBASE_API_KEY`
     - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
     - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
     - `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
     - `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
     - `NEXT_PUBLIC_FIREBASE_APP_ID`
5. **Get Service Account Keys (`FIREBASE_ADMIN_*`):**
   - Go to **Project Settings → Service accounts → Generate new private key**.
   - From the downloaded JSON, copy:
     - `FIREBASE_ADMIN_PROJECT_ID` (`project_id`)
     - `FIREBASE_ADMIN_CLIENT_EMAIL` (`client_email`)
     - `FIREBASE_ADMIN_PRIVATE_KEY` (`private_key` — keep `\n` line breaks inside quotes when pasting into Vercel / `.env.local`)

---

## 2. Google Sheets + `code.gs` Setup (Single URL Env Var!)

No OAuth JSON, no Google Cloud Sheets API setup—just **one single webhook URL** (`GOOGLE_SHEET_WEBHOOK_URL`) that handles BOTH:
- **Executive Google Sheets Ledger** (`Executive Dashboard`, `Users & Activity`, `Orders Ledger`, `Admin Security`)
- **Free Admin New-Device Email OTPs & Order Status Emails** via `MailApp.sendEmail` from your Gmail!

### Steps:
1. Sign into [sheets.google.com](https://sheets.google.com) with `crochetsbeautiful@gmail.com`.
2. Create a new blank spreadsheet named **`Beautiful Crochets — Atelier Ledger`**.
3. Copy the spreadsheet browser URL if you want to paste it into **Admin → Site Settings → Google Sheet Direct View URL** for one-click opening from the dashboard.
4. Click **Extensions → Apps Script**.
5. Delete the starter `myFunction` inside `Code.gs`, and paste the **entire contents** of `google-apps-script/code.gs` from this project.
6. Press **Ctrl+S** (Save).
7. At the top toolbar, select **`setupWorkbook`** from the function dropdown and click **Run**.
   - Grant permissions when Google asks (**Advanced → Go to Beautiful Crochets (unsafe) → Allow** — this lets the script write to your own Sheet and send OTP emails from your own Gmail).
8. Click **Deploy → New deployment**:
   - Click the gear icon → Select **Web app**
   - Description: `Beautiful Crochets Live Webhook`
   - Execute as: **Me (`crochetsbeautiful@gmail.com`)**
   - Who has access: **Anyone**
   - Click **Deploy** and copy the **Web app URL** (ends with `/exec`).
9. Paste that single URL into `.env.local` and Vercel:
   ```env
   GOOGLE_SHEET_WEBHOOK_URL=https://script.google.com/macros/s/YOUR_DEPLOY_ID/exec
   ```

---

## 3. Cloudinary Setup (Free Tier — 25GB Storage + 25GB Bandwidth)

1. Sign up free at [cloudinary.com](https://cloudinary.com) (no credit card required).
2. Open **Settings → Upload → Upload presets → Add upload preset**.
3. Set **Signing mode** to **Unsigned** and name it:
   `beautiful-crochets-products`
4. Copy your **Cloud Name** from the Cloudinary Dashboard:
   ```env
   NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
   NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=beautiful-crochets-products
   ```

---

## 4. Two Super Admins & New-Device Email OTP Security

Set your two Super Admin Google emails in `.env.local` and Vercel:
```env
SUPER_ADMIN_1_EMAIL=crochetsbeautiful@gmail.com
SUPER_ADMIN_2_EMAIL=second-super-admin@gmail.com
```

- Whenever either Super Admin (or any promoted Admin) signs in with Google on `/admin`, the system checks if their current browser `deviceId` is trusted.
- On any **new device or browser**, the admin sees a **New Device Verification** screen and clicks **Send 6-Digit Email OTP**.
- Google Apps Script (`code.gs`) emails a 6-digit code to their inbox (`expires in 10 minutes`).
- Entering the code trusts that device in Firestore (`users/{uid}.trustedDevices`) and logs the verification event in both Firestore `activityLog` and the Google Sheet `Admin Security` tab.

---

## 5. Vercel Deployment Checklist

1. Push the project folder (`beautiful-crochets`) to GitHub.
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → Import your repository.
3. Add these Environment Variables in **Project Settings → Environment Variables**:
   - `NEXT_PUBLIC_SITE_URL` (`https://your-domain.vercel.app`)
   - `NEXT_PUBLIC_FIREBASE_API_KEY`
   - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
   - `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
   - `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
   - `NEXT_PUBLIC_FIREBASE_APP_ID`
   - `FIREBASE_ADMIN_PROJECT_ID`
   - `FIREBASE_ADMIN_CLIENT_EMAIL`
   - `FIREBASE_ADMIN_PRIVATE_KEY`
   - `SUPER_ADMIN_1_EMAIL=crochetsbeautiful@gmail.com`
   - `SUPER_ADMIN_2_EMAIL=...`
   - `GOOGLE_SHEET_WEBHOOK_URL=https://script.google.com/macros/s/.../exec`
   - `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`
   - `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=beautiful-crochets-products`
   - `EMAIL_ENABLED=false` (Apps Script already delivers Email OTPs & order emails for free!)
4. Click **Deploy**.
5. Sign in once with `SUPER_ADMIN_1_EMAIL`, then run `npm run seed` locally (with `.env.local` filled) to seed the 6 categories, 12 products, and default settings!
