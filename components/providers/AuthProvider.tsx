"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import {
  onAuthStateChanged,
  signOut as firebaseSignOut,
  type User,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { toast } from "sonner";
import {
  auth,
  db,
  getRedirectResult,
  isFirebaseConfigured,
  signInWithGoogle,
} from "@/lib/firebase/client";
import type { UserProfile } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/primitives";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/stores/cartStore";

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  signingIn: boolean;
  syncingProfile: boolean;
  profileError: string | null;
  guestName: string;
  visitorId: string;
  setGuestIdentity: (name: string) => string;
  displayGreetingName: string;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  deviceId: string;
  deviceTrusted: boolean;
  markDeviceTrusted: () => void;
  signIn: () => Promise<UserProfile | null>;
  signOut: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const GUEST_NAME_KEY = "bc_guest_name";
const VISITOR_ID_KEY = "bc_visitor_id";
const DEVICE_ID_KEY = "bc_device_id";

function generateVisitorId(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `BC-USR-${code}`;
}

function getOrCreateDeviceId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem(DEVICE_ID_KEY);
  if (!id) {
    id = `dev_${crypto.randomUUID()}`;
    localStorage.setItem(DEVICE_ID_KEY, id);
  }
  return id;
}

function getOrCreateVisitorId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem(VISITOR_ID_KEY);
  if (!id) {
    id = generateVisitorId();
    localStorage.setItem(VISITOR_ID_KEY, id);
  }
  return id;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(isFirebaseConfigured);
  const [signingIn, setSigningIn] = useState<boolean>(false);
  const [syncingProfile, setSyncingProfile] = useState<boolean>(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [guestName, setGuestNameState] = useState<string>("");
  const [visitorId, setVisitorId] = useState<string>("");
  const [deviceId, setDeviceId] = useState<string>("");
  const [deviceTrusted, setDeviceTrusted] = useState<boolean>(false);
  const [needsNamePrompt, setNeedsNamePrompt] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [savingName, setSavingName] = useState(false);
  const signInLockRef = useRef(false);

  const mergeGuestCart = useCartStore((s) => s.mergeGuestCart);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setGuestNameState(localStorage.getItem(GUEST_NAME_KEY) || "");
      setVisitorId(localStorage.getItem(VISITOR_ID_KEY) || "");
      setDeviceId(getOrCreateDeviceId());
    }
  }, []);

  const setGuestIdentity = useCallback((name: string): string => {
    const cleaned = name.trim();
    const id = getOrCreateVisitorId();
    setGuestNameState(cleaned);
    setVisitorId(id);
    if (typeof window !== "undefined") {
      localStorage.setItem(GUEST_NAME_KEY, cleaned);
      localStorage.setItem(VISITOR_ID_KEY, id);
    }
    // Immediately log first-time visitor + unique ID to Google Sheets
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        visitorId: id,
        guestName: cleaned,
        whatUsed: "First Visit — Entered Name",
        device: getOrCreateDeviceId(),
      }),
    }).catch(() => {});
    return id;
  }, []);

  const syncUserOnSignIn = useCallback(
    async (firebaseUser: User): Promise<UserProfile | null> => {
      setSyncingProfile(true);
      setProfileError(null);
      try {
        const token = await firebaseUser.getIdToken(true);
        const savedGuestName =
          typeof window !== "undefined"
            ? localStorage.getItem(GUEST_NAME_KEY) || ""
            : "";
        const savedVisitorId =
          typeof window !== "undefined"
            ? localStorage.getItem(VISITOR_ID_KEY) || ""
            : "";
        const devId = getOrCreateDeviceId();

        const res = await fetch("/api/auth/onSignIn", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            fallbackName: firebaseUser.displayName || savedGuestName || "",
            visitorId: savedVisitorId,
            deviceId: devId,
          }),
        });

        const data = await res.json().catch(() => ({}));

        if (res.ok && data?.profile) {
          const syncedProfile = data.profile as UserProfile;
          setUser(firebaseUser);
          setProfile(syncedProfile);
          setDeviceTrusted(Boolean(data.deviceTrusted));
          if (!syncedProfile.name || syncedProfile.name.trim().length < 1) {
            setNeedsNamePrompt(true);
          }
          if (Array.isArray(data.savedCart) && data.savedCart.length > 0) {
            mergeGuestCart(data.savedCart);
          }
          return syncedProfile;
        } else {
          const msg =
            data?.error ||
            `Server sign-in sync failed (HTTP ${res.status}). Check FIREBASE_ADMIN_* variables in Vercel.`;
          setProfileError(msg);
          toast.error(msg);
        }
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "Could not reach sign-in verification API.";
        setProfileError(msg);
        console.error("[Auth] onSignIn API sync error:", err);
      } finally {
        setSyncingProfile(false);
      }

      if (db) {
        try {
          const snap = await getDoc(doc(db, "users", firebaseUser.uid));
          if (snap.exists()) {
            const p = { uid: snap.id, ...snap.data() } as UserProfile;
            setProfile(p);
            const devId = getOrCreateDeviceId();
            setDeviceTrusted(Boolean(p.trustedDevices?.includes(devId)));
            if (!p.name) setNeedsNamePrompt(true);
            return p;
          }
        } catch {
          // ignore
        }
      }
      return null;
    },
    [mergeGuestCart]
  );

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }

    getRedirectResult(auth)
      .then(async (cred) => {
        if (cred?.user) {
          setUser(cred.user);
          await syncUserOnSignIn(cred.user);
        }
      })
      .catch(() => {});

    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await syncUserOnSignIn(firebaseUser);
      } else {
        setProfile(null);
        setProfileError(null);
        setDeviceTrusted(false);
      }
      setLoading(false);
    });

    return () => unsub();
  }, [syncUserOnSignIn]);

  // Silent telemetry for active users -> Google Sheet
  useEffect(() => {
    if (!pathname) return;
    if (!user && !guestName) return;

    let cancelled = false;
    async function trackVisit() {
      try {
        const token = user ? await user.getIdToken() : null;
        if (cancelled) return;
        await fetch("/api/track", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            visitorId,
            whatUsed: `Visited ${pathname}`,
            guestName,
            phone: profile?.phone || "",
            device: deviceId || "Web",
          }),
        });
      } catch {
        // silent telemetry
      }
    }
    trackVisit();
    return () => {
      cancelled = true;
    };
  }, [pathname, user, guestName, visitorId, profile?.phone, deviceId]);

  const signIn = useCallback(async () => {
    if (!isFirebaseConfigured) {
      toast.error(
        "Firebase is not configured yet. Add your Firebase keys in Vercel / .env.local to sign in."
      );
      return null;
    }

    if (signInLockRef.current) return null;
    signInLockRef.current = true;
    setSigningIn(true);

    try {
      const cred = await signInWithGoogle();
      if (cred?.user) {
        setUser(cred.user);
        const p = await syncUserOnSignIn(cred.user);
        if (p) {
          toast.success(`Welcome back${p.name ? `, ${p.name}` : ""}!`);
        }
        return p;
      }
      return null;
    } catch (error: unknown) {
      const code =
        typeof error === "object" && error !== null && "code" in error
          ? String((error as { code: string }).code)
          : "";
      const msg =
        error instanceof Error ? error.message : "Google Sign-In failed";

      // Ignore benign duplicate/user-closed popup messages
      if (
        code === "auth/popup-closed-by-user" ||
        code === "auth/cancelled-popup-request"
      ) {
        return null;
      }

      if (code === "auth/popup-blocked") {
        toast.error(
          "Pop-up was blocked by your browser. Please allow pop-ups for this site and click Sign In again."
        );
      } else if (code === "auth/unauthorized-domain") {
        toast.error(
          "Add this domain to Firebase Console → Authentication → Settings → Authorized domains."
        );
      } else {
        toast.error(msg);
      }
      return null;
    } finally {
      signInLockRef.current = false;
      setSigningIn(false);
    }
  }, [syncUserOnSignIn]);

  const signOut = useCallback(async () => {
    if (!auth) return;
    await firebaseSignOut(auth);
    setUser(null);
    setProfile(null);
    setProfileError(null);
    setDeviceTrusted(false);
    toast.success("Signed out gracefully.");
  }, []);

  const getIdToken = useCallback(async () => {
    if (!auth?.currentUser) return null;
    return auth.currentUser.getIdToken();
  }, []);

  const refreshProfile = useCallback(async () => {
    if (auth?.currentUser) {
      await syncUserOnSignIn(auth.currentUser);
    }
  }, [syncUserOnSignIn]);

  const markDeviceTrusted = useCallback(() => {
    setDeviceTrusted(true);
  }, []);

  const handleSaveMissingName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim() || !user) return;
    setSavingName(true);
    try {
      const cleaned = nameInput.trim();
      if (db) {
        await setDoc(
          doc(db, "users", user.uid),
          { name: cleaned, updatedAt: new Date().toISOString() },
          { merge: true }
        );
      }
      setProfile((prev) => (prev ? { ...prev, name: cleaned } : prev));
      setGuestIdentity(cleaned);
      setNeedsNamePrompt(false);
      toast.success(`Lovely to meet you, ${cleaned}.`);
    } catch {
      toast.error("Could not save name right now.");
    } finally {
      setSavingName(false);
    }
  };

  const displayGreetingName = profile?.name || guestName || "";
  const isAdmin =
    profile?.role === "admin" || profile?.role === "super_admin";
  const isSuperAdmin = profile?.role === "super_admin";

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        signingIn,
        syncingProfile,
        profileError,
        guestName,
        visitorId,
        setGuestIdentity,
        displayGreetingName,
        isAdmin,
        isSuperAdmin,
        deviceId,
        deviceTrusted,
        markDeviceTrusted,
        signIn,
        signOut,
        getIdToken,
        refreshProfile,
      }}
    >
      {children}

      <Dialog open={needsNamePrompt} onOpenChange={() => {}}>
        <DialogContent
          className="max-w-md"
          onPointerDownOutside={(e) => e.preventDefault()}
          onEscapeKeyDown={(e) => e.preventDefault()}
        >
          <DialogTitle className="font-display text-2xl font-medium">
            How may we address you?
          </DialogTitle>
          <DialogDescription className="mt-2 text-sm text-[var(--muted)]">
            Your name is required to personalize your atelier profile and orders.
          </DialogDescription>
          <form onSubmit={handleSaveMissingName} className="mt-5 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="account-name-prompt">Your Full Name</Label>
              <Input
                id="account-name-prompt"
                placeholder="e.g. Ayesha Khan"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                required
              />
            </div>
            <Button
              type="submit"
              variant="primary"
              className="w-full"
              disabled={savingName}
            >
              {savingName ? "Saving..." : "Save to My Profile"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
