"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Mail, MailOpen, Send } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import type { ContactMessage } from "@/types";
import { formatDateTime, cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/card";

export default function AdminMessagesPage() {
  const { getIdToken } = useAuth();
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getIdToken();
      const res = await fetch("/api/admin/messages", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
        if (data.messages?.[0] && !activeId) {
          setActiveId(data.messages[0].id);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [getIdToken, activeId]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const activeMsg = messages.find((m) => m.id === activeId) || null;

  const toggleRead = async (msg: ContactMessage) => {
    const token = await getIdToken();
    await fetch("/api/admin/messages", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ messageId: msg.id, isRead: !msg.isRead }),
    });
    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, isRead: !m.isRead } : m))
    );
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMsg || !replyText.trim()) return;
    setSending(true);
    try {
      const token = await getIdToken();
      const res = await fetch("/api/admin/messages", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          messageId: activeMsg.id,
          replyBody: replyText.trim(),
        }),
      });
      if (!res.ok) throw new Error("Reply failed");

      setMessages((prev) =>
        prev.map((m) =>
          m.id === activeMsg.id
            ? {
                ...m,
                isRead: true,
                replyBody: replyText.trim(),
                repliedAt: new Date().toISOString(),
              }
            : m
        )
      );
      setReplyText("");
      toast.success("Reply saved (and emailed if EMAIL_ENABLED=true).");
    } catch {
      toast.error("Could not send reply");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">
          Client Inbox
        </p>
        <h1 className="font-display text-3xl font-medium">Messages</h1>
      </div>

      {loading ? (
        <div className="h-80 rounded-3xl skeleton-warm" />
      ) : messages.length === 0 ? (
        <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-12 text-center text-sm text-[var(--muted)]">
          Inbox is clear. Messages submitted on /contact appear here.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* List */}
          <div className="lg:col-span-5 space-y-2">
            {messages.map((msg) => (
              <button
                key={msg.id}
                type="button"
                onClick={() => setActiveId(msg.id)}
                className={cn(
                  "w-full rounded-2xl border p-4 text-left transition-all cursor-pointer",
                  activeId === msg.id
                    ? "border-[#C08457] bg-[var(--surface)] shadow-sm"
                    : "border-[var(--border-warm)] bg-[var(--surface)]/60 hover:bg-[var(--surface)]"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm truncate">
                    {msg.name}
                  </span>
                  {!msg.isRead && <Badge variant="caramel">Unread</Badge>}
                </div>
                <p className="mt-1 text-xs font-medium truncate">
                  {msg.subject}
                </p>
                <p className="mt-1 text-[11px] text-[var(--muted)]">
                  {formatDateTime(msg.createdAt)}
                </p>
              </button>
            ))}
          </div>

          {/* Reader & Reply */}
          <div className="lg:col-span-7">
            {activeMsg && (
              <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 space-y-5 shadow-sm">
                <div className="flex items-start justify-between gap-4 border-b border-[var(--border-warm)] pb-4">
                  <div>
                    <h2 className="font-display text-2xl font-medium">
                      {activeMsg.subject}
                    </h2>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      From {activeMsg.name} ({activeMsg.email}) ·{" "}
                      {formatDateTime(activeMsg.createdAt)}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toggleRead(activeMsg)}
                  >
                    {activeMsg.isRead ? (
                      <>
                        <Mail className="h-3.5 w-3.5" />
                        Mark Unread
                      </>
                    ) : (
                      <>
                        <MailOpen className="h-3.5 w-3.5" />
                        Mark Read
                      </>
                    )}
                  </Button>
                </div>

                <p className="whitespace-pre-line text-sm leading-relaxed">
                  {activeMsg.body}
                </p>

                {activeMsg.replyBody && (
                  <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--bg)] p-4 text-sm">
                    <p className="text-xs font-semibold uppercase tracking-widest text-[var(--primary)] mb-1">
                      Your Reply
                    </p>
                    <p>{activeMsg.replyBody}</p>
                  </div>
                )}

                <form onSubmit={handleReply} className="space-y-3 pt-2">
                  <Textarea
                    rows={4}
                    placeholder="Write a reply..."
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                  />
                  <Button type="submit" variant="primary" disabled={sending}>
                    <Send className="h-4 w-4" />
                    {sending ? "Sending..." : "Send Reply"}
                  </Button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
