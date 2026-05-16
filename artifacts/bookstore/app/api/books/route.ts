/**
 * GET /api/books — List all books with optional search and category filter.
 */
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const categoryId = searchParams.get("category");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "12");
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

    // Full-text search across title, author, and description
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { author: { contains: search } },
        { description: { contains: search } },
      ];
    }

    // Filter by category if provided
    if (categoryId) {
      where.categoryId = parseInt(categoryId);
    }

    const [books, total] = await Promise.all([
      prisma.book.findMany({
        where,
        include: { category: { select: { id: true, name: true } } },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.book.count({ where }),
    ]);

    return NextResponse.json({ books, total, page, limit });
  } catch (error) {
    console.error("GET /api/books error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
