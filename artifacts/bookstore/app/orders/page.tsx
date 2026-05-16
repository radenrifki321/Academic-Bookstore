"use client";
/**
 * Order history page — shows all past orders for the current user.
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { Package, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";

interface Order {
  id: number;
  status: string;
  total: number;
  address: string;
  phone: string;
  notes?: string;
  createdAt: string;
  items: {
    id: number;
    quantity: number;
    price: number;
    book: { title: string; imageUrl?: string };
  }[];
}

const statusColors: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  PROCESSING: "bg-blue-100 text-blue-800",
  SHIPPED: "bg-purple-100 text-purple-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/orders")
      .then((r) => r.json())
      .then((data) => {
        setOrders(data.orders || []);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-blue-900" />
      </div>
    );
  }

  if (!orders.length) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-900 mb-2">No orders yet</h2>
        <p className="text-gray-500 mb-6">Start shopping and your orders will appear here.</p>
        <Link
          href="/books"
          className="bg-blue-900 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-800 transition-colors inline-block"
        >
          Browse Books
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Orders</h1>
      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order.id}
            className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden"
          >
            {/* Order header */}
            <div className="flex items-center justify-between p-5">
              <div className="flex items-center gap-4">
                <div>
                  <p className="font-semibold text-gray-900">Order #{order.id}</p>
                  <p className="text-sm text-gray-500">{formatDate(order.createdAt)}</p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[order.status] || "bg-gray-100 text-gray-600"}`}
                >
                  {order.status}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-bold text-blue-900 text-lg">
                  {formatCurrency(order.total)}
                </span>
                <button
                  onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  {expanded === order.id ? (
                    <ChevronUp className="h-5 w-5" />
                  ) : (
                    <ChevronDown className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Expanded details */}
            {expanded === order.id && (
              <div className="border-t border-gray-100 p-5 bg-gray-50 space-y-4">
                {/* Items */}
                <div>
                  <h3 className="font-semibold text-sm text-gray-700 mb-2">Items Ordered</h3>
                  <div className="space-y-2">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span className="text-gray-700">
                          {item.book.title} × {item.quantity}
                        </span>
                        <span className="font-medium text-gray-900">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                {/* Delivery info */}
                <div>
                  <h3 className="font-semibold text-sm text-gray-700 mb-1">Delivery Address</h3>
                  <p className="text-sm text-gray-600">{order.address}</p>
                  <p className="text-sm text-gray-600">{order.phone}</p>
                  {order.notes && (
                    <p className="text-sm text-gray-500 italic mt-1">Note: {order.notes}</p>
                  )}
                </div>
                <div className="text-xs text-gray-400">
                  Payment: Cash on Delivery
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
