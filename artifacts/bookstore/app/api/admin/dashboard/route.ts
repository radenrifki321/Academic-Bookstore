/**
 * GET /api/admin/dashboard — Returns summary statistics for the admin dashboard.
 */
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [
      totalUsers,
      totalBooks,
      totalOrders,
      totalMessages,
      unreadMessages,
      recentOrders,
      totalRevenue,
    ] = await Promise.all([
      prisma.user.count({ where: { role: "USER" } }),
      prisma.book.count(),
      prisma.order.count(),
      prisma.contactMessage.count(),
      prisma.contactMessage.count({ where: { isRead: false } }),
      prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true } } },
      }),
      prisma.order.aggregate({
        _sum: { total: true },
        where: { status: { not: "CANCELLED" } },
      }),
    ]);

    return NextResponse.json({
      stats: {
        totalUsers,
        totalBooks,
        totalOrders,
        totalMessages,
        unreadMessages,
        totalRevenue: totalRevenue._sum.total ?? 0,
      },
      recentOrders,
    });
  } catch (error) {
    console.error("GET /api/admin/dashboard error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
