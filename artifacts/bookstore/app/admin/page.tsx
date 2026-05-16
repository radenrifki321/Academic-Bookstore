"use client";
/**
 * Admin dashboard — shows key statistics and recent orders.
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  Users, BookOpen, ShoppingBag, MessageSquare,
  DollarSign, Loader2, ArrowRight,
} from "lucide-react";

interface DashboardData {
  stats: {
    totalUsers: number;
    totalBooks: number;
    totalOrders: number;
    totalMessages: number;
    unreadMessages: number;
    totalRevenue: number;
  };
  recentOrders: {
    id: number;
    total: number;
    status: string;
    createdAt: string;
    user: { name: string };
  }[];
}

const statusColors: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  PROCESSING: "bg-blue-100 text-blue-800",
  SHIPPED: "bg-purple-100 text-purple-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
};

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/dashboard")
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-blue-900" />
      </div>
    );
  }

  const stats = data?.stats;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard Overview</h1>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {[
          { icon: Users, label: "Registered Users", value: stats?.totalUsers ?? 0, color: "bg-blue-100 text-blue-900", link: "/admin/users" },
          { icon: BookOpen, label: "Total Books", value: stats?.totalBooks ?? 0, color: "bg-green-100 text-green-900", link: "/admin/books" },
          { icon: ShoppingBag, label: "Total Orders", value: stats?.totalOrders ?? 0, color: "bg-purple-100 text-purple-900", link: "/admin/orders" },
          { icon: DollarSign, label: "Total Revenue", value: formatCurrency(stats?.totalRevenue ?? 0), color: "bg-yellow-100 text-yellow-900", link: "/admin/orders" },
          { icon: MessageSquare, label: "Messages", value: `${stats?.totalMessages ?? 0} (${stats?.unreadMessages ?? 0} unread)`, color: "bg-red-100 text-red-900", link: "/admin/messages" },
        ].map(({ icon: Icon, label, value, color, link }) => (
          <Link key={label} href={link} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow flex items-center gap-4">
            <div className={`p-3 rounded-xl ${color}`}>
              <Icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-gray-500 text-xs font-medium">{label}</p>
              <p className="font-bold text-gray-900 text-lg">{value}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-gray-900">Recent Orders</h2>
          <Link href="/admin/orders" className="text-sm text-blue-700 hover:underline flex items-center gap-1">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {data?.recentOrders.length === 0 ? (
          <p className="text-gray-400 text-sm">No orders yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left text-gray-500 font-medium py-2 pr-4">Order</th>
                  <th className="text-left text-gray-500 font-medium py-2 pr-4">Customer</th>
                  <th className="text-left text-gray-500 font-medium py-2 pr-4">Date</th>
                  <th className="text-left text-gray-500 font-medium py-2 pr-4">Status</th>
                  <th className="text-right text-gray-500 font-medium py-2">Total</th>
                </tr>
              </thead>
              <tbody>
                {data?.recentOrders.map((order) => (
                  <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-3 pr-4 font-medium">#{order.id}</td>
                    <td className="py-3 pr-4 text-gray-600">{order.user.name}</td>
                    <td className="py-3 pr-4 text-gray-500">{formatDate(order.createdAt)}</td>
                    <td className="py-3 pr-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[order.status] || "bg-gray-100 text-gray-600"}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 text-right font-medium">{formatCurrency(order.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
