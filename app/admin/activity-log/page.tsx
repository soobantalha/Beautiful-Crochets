"use client";

import React, { useEffect, useState } from "react";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import type { ActivityLog } from "@/types";
import { formatDateTime } from "@/lib/utils";
import { Badge } from "@/components/ui/card";

export default function AdminActivityLogPage() {
  const { getIdToken, isSuperAdmin } = useAuth();
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!isSuperAdmin) {
        setLoading(false);
        return;
      }
      try {
        const token = await getIdToken();
        const res = await fetch("/api/admin/activity-log", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setLogs(data.logs || []);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [getIdToken, isSuperAdmin]);

  if (!isSuperAdmin) {
    return (
      <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-10 text-center space-y-3">
        <ShieldAlert className="mx-auto h-8 w-8 text-[#B23A3A]" />
        <h1 className="font-display text-2xl font-medium">
          Super Admin Access Only
        </h1>
        <p className="text-sm text-[var(--muted)]">
          Audit logs are visible strictly to Super Admins.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">
          Audit Trail
        </p>
        <h1 className="font-display text-3xl font-medium">Activity Log</h1>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--border-warm)] text-xs uppercase tracking-wider text-[var(--muted)]">
            <tr>
              <th className="p-4">Timestamp</th>
              <th className="p-4">Admin</th>
              <th className="p-4">Action</th>
              <th className="p-4">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-warm)]">
            {loading ? (
              <tr>
                <td colSpan={4} className="p-8 text-center text-[var(--muted)]">
                  Loading audit logs...
                </td>
              </tr>
            ) : logs.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-8 text-center text-[var(--muted)]">
                  No admin actions recorded yet.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id}>
                  <td className="p-4 text-xs text-[var(--muted)] whitespace-nowrap">
                    {formatDateTime(log.createdAt)}
                  </td>
                  <td className="p-4 text-xs font-medium">{log.adminEmail}</td>
                  <td className="p-4">
                    <Badge variant="outline">{log.action}</Badge>
                  </td>
                  <td className="p-4 text-xs text-[var(--muted)]">
                    {log.details}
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
