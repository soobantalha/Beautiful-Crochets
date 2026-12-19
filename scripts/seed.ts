import fs from "fs";
import path from "path";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { DEFAULT_SITE_SETTINGS } from "../lib/constants";
import {
  SEED_CATEGORIES,
  SEED_PRODUCTS,
  SEED_REVIEWS,
} from "../lib/seed-data";

// Load .env.local manually so `npm run seed` works with zero extra packages
function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;

  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let val = trimmed.slice(eqIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

async function seed() {
  loadEnvLocal();

  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(
    /\\n/g,
    "\n"
  );

  if (!projectId || !clientEmail || !privateKey) {
    console.error(
      "❌ Missing FIREBASE_ADMIN_PROJECT_ID, FIREBASE_ADMIN_CLIENT_EMAIL, or FIREBASE_ADMIN_PRIVATE_KEY in .env.local"
    );
    process.exit(1);
  }

  const app = getApps().length
    ? getApps()[0]
    : initializeApp({
        credential: cert({ projectId, clientEmail, privateKey }),
      });

  const db = getFirestore(app);
  console.log("🧶 Seeding Beautiful Crochets Firestore database...");

  // 1. Seed 6 Categories
  const catBatch = db.batch();
  for (const cat of SEED_CATEGORIES) {
    const { id, ...data } = cat;
    catBatch.set(db.collection("categories").doc(id), data, { merge: true });
  }
  await catBatch.commit();
  console.log(`✅ Seeded ${SEED_CATEGORIES.length} categories`);

  // 2. Seed 12 Sample Products
  const prodBatch = db.batch();
  for (const product of SEED_PRODUCTS) {
    const { id, ...data } = product;
    prodBatch.set(db.collection("products").doc(id), data, { merge: true });
  }
  await prodBatch.commit();
  console.log(`✅ Seeded ${SEED_PRODUCTS.length} products`);

  // 3. Seed Sample Approved Reviews
  const revBatch = db.batch();
  for (const review of SEED_REVIEWS) {
    const { id, ...data } = review;
    revBatch.set(db.collection("reviews").doc(id), data, { merge: true });
  }
  await revBatch.commit();
  console.log(`✅ Seeded ${SEED_REVIEWS.length} reviews`);

  // 4. Write settings/site defaults
  await db
    .collection("settings")
    .doc("site")
    .set(
      {
        ...DEFAULT_SITE_SETTINGS,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  console.log("✅ Seeded settings/site defaults");

  // 5. Promote SUPER_ADMIN_1_EMAIL and SUPER_ADMIN_2_EMAIL if they already signed in
  const superAdmins = [
    process.env.SUPER_ADMIN_1_EMAIL,
    process.env.SUPER_ADMIN_2_EMAIL,
  ]
    .filter((e): e is string => Boolean(e && e.trim()))
    .map((e) => e.trim().toLowerCase());

  if (superAdmins.length > 0) {
    for (const email of superAdmins) {
      const snap = await db
        .collection("users")
        .where("email", "==", email)
        .get();

      if (snap.empty) {
        console.log(
          `ℹ️  Super-admin ${email} has not signed in yet. They will be auto-promoted on first Google Sign-In.`
        );
      } else {
        for (const userDoc of snap.docs) {
          await userDoc.ref.update({
            role: "super_admin",
            updatedAt: new Date().toISOString(),
          });
          console.log(`👑 Promoted ${email} (${userDoc.id}) to super_admin`);
        }
      }
    }
  }

  console.log("✨ Seeding complete! Beautiful Crochets is ready.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
