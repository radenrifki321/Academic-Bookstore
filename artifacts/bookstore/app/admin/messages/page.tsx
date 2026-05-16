"use client";
/**
 * Admin Messages page — view and mark contact messages as read.
 */
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { formatDate } from "@/lib/utils";
import { MessageSquare, Mail, MailOpen, Loader2 } from "lucide-react";

interface Message {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  user?: { name: string } | null;
}

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/admin/messages")
      .then((r) => r.json())
      .then((data) => {
        setMessages(data.messages || []);
        setLoading(false);
      });
  }, []);

  async function markRead(id: number) {
    const res = await fetch(`/api/admin/messages/${id}`, { method: "PATCH" });
    if (res.ok) {
      setMessages((prev) => prev.map((m) => m.id === id ? { ...m, isRead: true } : m));
      toast.success("Marked as read");
    }
  }

  const unread = messages.filter((m) => !m.isRead).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Contact Messages</h1>
        {unread > 0 && (
          <span className="bg-red-100 text-red-700 text-sm font-semibold px-3 py-1 rounded-full">
            {unread} unread
          </span>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-blue-900" /></div>
      ) : messages.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <MessageSquare className="h-10 w-10 mx-auto mb-2" />
          <p className="text-sm">No messages yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`bg-white rounded-xl border shadow-sm overflow-hidden ${
                msg.isRead ? "border-gray-100" : "border-blue-200"
              }`}
            >
              <div
                className="flex items-start gap-4 p-4 cursor-pointer hover:bg-gray-50"
                onClick={() => {
                  setExpanded(expanded === msg.id ? null : msg.id);
                  if (!msg.isRead) markRead(msg.id);
                }}
              >
                <div className={`p-2 rounded-lg flex-shrink-0 ${msg.isRead ? "bg-gray-100" : "bg-blue-100"}`}>
                  {msg.isRead ? (
                    <MailOpen className="h-5 w-5 text-gray-500" />
                  ) : (
                    <Mail className="h-5 w-5 text-blue-700" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`font-semibold text-sm ${msg.isRead ? "text-gray-700" : "text-gray-900"}`}>
                      {msg.name}
                    </span>
                    {!msg.isRead && (
                      <span className="bg-blue-100 text-blue-700 text-xs font-medium px-2 py-0.5 rounded-full">New</span>
                    )}
                  </div>
                  <p className="text-blue-800 text-sm font-medium truncate">{msg.subject}</p>
                  <p className="text-gray-500 text-xs">{msg.email} · {formatDate(msg.createdAt)}</p>
                </div>
              </div>

              {/* Expanded message */}
              {expanded === msg.id && (
                <div className="border-t border-gray-100 px-4 pb-4 pt-3 bg-gray-50">
                  <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{msg.message}</p>
                  {!msg.isRead && (
                    <button
                      onClick={() => markRead(msg.id)}
                      className="mt-3 text-xs text-blue-700 font-medium hover:underline"
                    >
                      Mark as read
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
