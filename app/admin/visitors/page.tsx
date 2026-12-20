"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Eye, Phone, RefreshCw, Search, Mail, Globe } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import type { VisitorLog } from "@/types";
import { formatDateTime } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/card";

export default function AdminVisitorsPage() {
  const { getIdToken } = useAuth();
  const [visitors, setVisitors] = useState<VisitorLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getIdToken();
      const res = await fetch("/api/admin/visitors", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setVisitors(data.visitors || []);
      }
    } finally {
      setLoading(false);
    }
  }, [getIdToken]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = visitors.filter((v) => {
    const q = search.toLowerCase();
    if (!q) return true;
    return `${v.name} ${v.visitorId} ${v.email || ""} ${v.phone || ""} ${v.lastAction}`
      .toLowerCase()
      .includes(q);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary)] inline-flex items-center gap-1.5">
            <Eye className="h-3.5 w-3.5" />
            Live Site Activity
          </p>
          <h1 className="font-display text-3xl font-medium">
            Active Visitors & Trail
          </h1>
          <p className="text-xs text-[var(--muted)] mt-1">
            Short live mirror of your Google Sheet — see each visitor&apos;s
            unique ID, contact, pages visited, and last active time.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={load} disabled={loading}>
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted)]" />
        <Input
          placeholder="Search by name, BC-USR ID, email, phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="overflow-x-auto rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--border-warm)] text-xs uppercase tracking-wider text-[var(--muted)]">
            <tr>
              <th className="p-4">Visitor / ID</th>
              <th className="p-4">Contact</th>
              <th className="p-4">Where They Browsed</th>
              <th className="p-4">Visits</th>
              <th className="p-4">Last Seen</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-warm)]">
            {loading ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-[var(--muted)]">
                  Loading live visitors...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-10 text-center text-[var(--muted)]">
                  No visitor activity recorded yet.
                </td>
              </tr>
            ) : (
              filtered.map((v) => (
                <tr key={v.id} className="hover:bg-[var(--bg)]/40 align-top">
                  <td className="p-4">
                    <p className="font-semibold">{v.name}</p>
                    <p className="text-[11px] font-mono text-[var(--primary)]">
                      {v.visitorId}
                    </p>
                    <Badge variant="outline" className="mt-1 text-[10px]">
                      {v.role}
                    </Badge>
                  </td>
                  <td className="p-4 text-xs space-y-1">
                    {v.email && (
                      <a
                        href={`mailto:${v.email}`}
                        className="flex items-center gap-1.5 text-[var(--text)] hover:text-[var(--primary)]"
                      >
                        <Mail className="h-3.5 w-3.5 text-[var(--muted)]" />
                        {v.email}
                      </a>
                    )}
                    {v.phone && (
                      <a
                        href={`tel:${v.phone}`}
                        className="flex items-center gap-1.5 text-[var(--text)] hover:text-[var(--primary)]"
                      >
                        <Phone className="h-3.5 w-3.5 text-[var(--muted)]" />
                        {v.phone}
                      </a>
                    )}
                    {!v.email && !v.phone && (
                      <span className="text-[var(--muted)]">Guest browser</span>
                    )}
                  </td>
                  <td className="p-4">
                    <p className="text-xs font-medium mb-1.5">{v.lastAction}</p>
                    <div className="flex flex-wrap gap-1">
                      {v.recentPages?.slice(0, 5).map((pg, idx) => (
                        <span
                          key={`${pg}-${idx}`}
                          className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)]/20 px-2 py-0.5 text-[10px] text-[var(--muted)]"
                        >
                          <Globe className="h-2.5 w-2.5" />
                          {pg}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="p-4 font-semibold text-xs">{v.visitCount}</td>
                  <td className="p-4 text-xs text-[var(--muted)] whitespace-nowrap">
                    {formatDateTime(v.lastSeenAt)}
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
