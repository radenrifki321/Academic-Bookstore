"use client";
/**
 * Admin Orders page — view all orders and update their status.
 */
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ChevronDown, ChevronUp, Loader2 } from "lucide-react";

interface Order {
  id: number;
  status: string;
  total: number;
  address: string;
  phone: string;
  notes?: string;
  createdAt: string;
  user: { name: string; email: string };
  items: {
    id: number; quantity: number; price: number;
    book: { title: string };
  }[];
}

const STATUSES = ["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];

const statusColors: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  PROCESSING: "bg-blue-100 text-blue-800",
  SHIPPED: "bg-purple-100 text-purple-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [updating, setUpdating] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/admin/orders")
      .then((r) => r.json())
      .then((data) => {
        setOrders(data.orders || []);
        setLoading(false);
      });
  }, []);

  async function updateStatus(orderId: number, status: string) {
    setUpdating(orderId);
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      toast.success("Order status updated");
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o))
      );
    } else {
      toast.error("Update failed");
    }
    setUpdating(null);
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">All Orders</h1>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-blue-900" /></div>
      ) : orders.length === 0 ? (
        <div className="text-center py-12 text-gray-400">No orders yet.</div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              {/* Order header */}
              <div className="flex items-center gap-4 p-4 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-gray-900">Order #{order.id}</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[order.status] || "bg-gray-100 text-gray-600"}`}>
                      {order.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500">
                    {order.user.name} ({order.user.email}) · {formatDate(order.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-blue-900">{formatCurrency(order.total)}</span>
                  {/* Status dropdown */}
                  <select
                    value={order.status}
                    onChange={(e) => updateStatus(order.id, e.target.value)}
                    disabled={updating === order.id}
                    className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                  >
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <button onClick={() => setExpanded(expanded === order.id ? null : order.id)} className="text-gray-400 hover:text-gray-600">
                    {expanded === order.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Expanded details */}
              {expanded === order.id && (
                <div className="border-t border-gray-100 p-4 bg-gray-50 space-y-3 text-sm">
                  <div>
                    <p className="font-medium text-gray-700 mb-1">Items:</p>
                    {order.items.map((item) => (
                      <p key={item.id} className="text-gray-600">
                        {item.book.title} × {item.quantity} = {formatCurrency(item.price * item.quantity)}
                      </p>
                    ))}
                  </div>
                  <div>
                    <p className="font-medium text-gray-700">Delivery Address:</p>
                    <p className="text-gray-600">{order.address}</p>
                    <p className="text-gray-600">{order.phone}</p>
                    {order.notes && <p className="text-gray-500 italic">Note: {order.notes}</p>}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
