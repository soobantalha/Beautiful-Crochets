"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Shield } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import type { UserProfile, UserRole } from "@/types";
import { formatDate, formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/card";

interface CustomerRow extends UserProfile {
  orderCount: number;
  totalSpent: number;
}

export default function AdminCustomersPage() {
  const { getIdToken, isSuperAdmin } = useAuth();
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getIdToken();
      const res = await fetch("/api/admin/customers", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setCustomers(data.customers || []);
      }
    } finally {
      setLoading(false);
    }
  }, [getIdToken]);

  useEffect(() => {
    load();
  }, [load]);

  const handleRoleChange = async (uid: string, role: UserRole) => {
    try {
      const token = await getIdToken();
      const res = await fetch("/api/admin/customers", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ uid, role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update role");
      setCustomers((prev) =>
        prev.map((c) => (c.uid === uid ? { ...c, role } : c))
      );
      toast.success(`Role updated to ${role}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update role");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">
            Directory
          </p>
          <h1 className="font-display text-3xl font-medium">
            Patrons & Team Roles
          </h1>
        </div>
        {isSuperAdmin && (
          <Badge variant="caramel" className="gap-1.5 self-start">
            <Shield className="h-3.5 w-3.5" />
            Super Admin Role Controls Enabled
          </Badge>
        )}
      </div>

      <div className="overflow-x-auto rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--border-warm)] text-xs uppercase tracking-wider text-[var(--muted)]">
            <tr>
              <th className="p-4">Patron</th>
              <th className="p-4">Joined</th>
              <th className="p-4">Orders</th>
              <th className="p-4">Total Spent</th>
              <th className="p-4">Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-warm)]">
            {loading ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-[var(--muted)]">
                  Loading directory...
                </td>
              </tr>
            ) : customers.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-[var(--muted)]">
                  No signed-in patrons yet.
                </td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c.uid}>
                  <td className="p-4">
                    <p className="font-medium">{c.name || "Unnamed Patron"}</p>
                    <p className="text-xs text-[var(--muted)]">{c.email}</p>
                  </td>
                  <td className="p-4 text-xs text-[var(--muted)]">
                    {formatDate(c.createdAt)}
                  </td>
                  <td className="p-4">{c.orderCount}</td>
                  <td className="p-4 font-semibold">
                    {formatPrice(c.totalSpent)}
                  </td>
                  <td className="p-4">
                    {isSuperAdmin ? (
                      <select
                        aria-label={`Role for ${c.email}`}
                        value={c.role}
                        onChange={(e) =>
                          handleRoleChange(c.uid, e.target.value as UserRole)
                        }
                        className="rounded-xl border border-[var(--border-warm)] bg-[var(--bg)] px-3 py-1.5 text-xs font-medium"
                      >
                        <option value="customer">customer</option>
                        <option value="admin">admin</option>
                        <option value="super_admin">super_admin</option>
                      </select>
                    ) : (
                      <Badge variant="outline">{c.role}</Badge>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
