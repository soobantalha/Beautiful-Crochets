"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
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
  guestName: string;
  setGuestName: (name: string) => void;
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
const DEVICE_ID_KEY = "bc_device_id";

function getOrCreateDeviceId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem(DEVICE_ID_KEY);
  if (!id) {
    id = `dev_${crypto.randomUUID()}`;
    localStorage.setItem(DEVICE_ID_KEY, id);
  }
  return id;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(isFirebaseConfigured);
  const [guestName, setGuestNameState] = useState<string>("");
  const [deviceId, setDeviceId] = useState<string>("");
  const [deviceTrusted, setDeviceTrusted] = useState<boolean>(false);
  const [needsNamePrompt, setNeedsNamePrompt] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [savingName, setSavingName] = useState(false);

  const mergeGuestCart = useCartStore((s) => s.mergeGuestCart);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setGuestNameState(localStorage.getItem(GUEST_NAME_KEY) || "");
      setDeviceId(getOrCreateDeviceId());
    }
  }, []);

  const setGuestName = useCallback((name: string) => {
    const cleaned = name.trim();
    setGuestNameState(cleaned);
    if (typeof window !== "undefined") {
      localStorage.setItem(GUEST_NAME_KEY, cleaned);
    }
  }, []);

  const syncUserOnSignIn = useCallback(
    async (firebaseUser: User): Promise<UserProfile | null> => {
      try {
        const token = await firebaseUser.getIdToken();
        const savedGuestName =
          typeof window !== "undefined"
            ? localStorage.getItem(GUEST_NAME_KEY) || ""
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
            deviceId: devId,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          const syncedProfile = data.profile as UserProfile;
          setProfile(syncedProfile);
          setDeviceTrusted(Boolean(data.deviceTrusted));
          if (!syncedProfile.name || syncedProfile.name.trim().length < 1) {
            setNeedsNamePrompt(true);
          }
          if (Array.isArray(data.savedCart) && data.savedCart.length > 0) {
            mergeGuestCart(data.savedCart);
          }
          return syncedProfile;
        }
      } catch (err) {
        console.error("[Auth] onSignIn API sync error:", err);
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

    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await syncUserOnSignIn(firebaseUser);
      } else {
        setProfile(null);
        setDeviceTrusted(false);
      }
      setLoading(false);
    });

    return () => unsub();
  }, [syncUserOnSignIn]);

  // Track active user page visits silently for operational Google Sheet ledger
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
  }, [pathname, user, guestName, profile?.phone, deviceId]);

  const signIn = useCallback(async () => {
    if (!isFirebaseConfigured) {
      toast.error(
        "Firebase is not configured yet. Add your Firebase keys in .env.local to sign in."
      );
      return null;
    }
    try {
      const cred = await signInWithGoogle();
      if (cred?.user) {
        const p = await syncUserOnSignIn(cred.user);
        toast.success(`Welcome back${p?.name ? `, ${p.name}` : ""}!`);
        return p;
      }
      return null;
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : "Google Sign-In failed";
      if (!msg.includes("popup-closed-by-user")) {
        toast.error(msg);
      }
      return null;
    }
  }, [syncUserOnSignIn]);

  const signOut = useCallback(async () => {
    if (!auth) return;
    await firebaseSignOut(auth);
    setUser(null);
    setProfile(null);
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
      setGuestName(cleaned);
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
        guestName,
        setGuestName,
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

      <Dialog open={needsNamePrompt} onOpenChange={setNeedsNamePrompt}>
        <DialogContent className="max-w-md">
          <DialogTitle className="font-display text-2xl font-medium">
            How may we address you?
          </DialogTitle>
          <DialogDescription className="mt-2 text-sm text-[var(--muted)]">
            Your name personalizes your atelier orders and care cards.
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
