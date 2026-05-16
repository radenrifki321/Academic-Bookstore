/**
 * Admin Books API.
 * GET /api/admin/books — List all books (with pagination).
 * POST /api/admin/books — Create a new book.
 */
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") return null;
  return session;
}

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const books = await prisma.book.findMany({
      include: { category: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ books });
  } catch (error) {
    console.error("Admin GET /api/admin/books error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const {
      title, author, description, price, stock, imageUrl,
      isbn, pages, publisher, publishedAt, categoryId,
    } = body;

    if (!title || !author || !description || !price || !categoryId) {
      return NextResponse.json(
        { error: "Title, author, description, price, and category are required" },
        { status: 400 }
      );
    }

    const book = await prisma.book.create({
      data: {
        title,
        author,
        description,
        price: parseFloat(price),
        stock: parseInt(stock) || 0,
        imageUrl: imageUrl || null,
        isbn: isbn || null,
        pages: pages ? parseInt(pages) : null,
        publisher: publisher || null,
        publishedAt: publishedAt || null,
        categoryId: parseInt(categoryId),
      },
      include: { category: true },
    });

    return NextResponse.json({ book }, { status: 201 });
  } catch (error) {
    console.error("Admin POST /api/admin/books error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
