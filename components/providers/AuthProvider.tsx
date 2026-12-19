"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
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
  signIn: () => Promise<UserProfile | null>;
  signOut: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const GUEST_NAME_KEY = "bc_guest_name";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(isFirebaseConfigured);
  const [guestName, setGuestNameState] = useState<string>("");
  const [needsNamePrompt, setNeedsNamePrompt] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [savingName, setSavingName] = useState(false);

  const mergeGuestCart = useCartStore((s) => s.mergeGuestCart);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem(GUEST_NAME_KEY) || "";
      setGuestNameState(saved);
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

        const res = await fetch("/api/auth/onSignIn", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            fallbackName: firebaseUser.displayName || savedGuestName || "",
          }),
        });

        if (res.ok) {
          const data = await res.json();
          const syncedProfile = data.profile as UserProfile;
          setProfile(syncedProfile);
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

      // Fallback direct Firestore read if API failed
      if (db) {
        try {
          const snap = await getDoc(doc(db, "users", firebaseUser.uid));
          if (snap.exists()) {
            const p = { uid: snap.id, ...snap.data() } as UserProfile;
            setProfile(p);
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
      }
      setLoading(false);
    });

    return () => unsub();
  }, [syncUserOnSignIn]);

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
        signIn,
        signOut,
        getIdToken,
        refreshProfile,
      }}
    >
      {children}

      {/* Prompt once after sign-in if user doc has no name */}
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
