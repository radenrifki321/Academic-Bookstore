/**
 * Admin Book CRUD — single book operations.
 * GET /api/admin/books/:id — Get book.
 * PUT /api/admin/books/:id — Update book.
 * DELETE /api/admin/books/:id — Delete book.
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

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const book = await prisma.book.findUnique({
    where: { id: parseInt(id) },
    include: { category: true },
  });
  if (!book) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ book });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  try {
    const body = await request.json();
    const book = await prisma.book.update({
      where: { id: parseInt(id) },
      data: {
        title: body.title,
        author: body.author,
        description: body.description,
        price: parseFloat(body.price),
        stock: parseInt(body.stock),
        imageUrl: body.imageUrl || null,
        isbn: body.isbn || null,
        pages: body.pages ? parseInt(body.pages) : null,
        publisher: body.publisher || null,
        publishedAt: body.publishedAt || null,
        categoryId: parseInt(body.categoryId),
      },
      include: { category: true },
    });
    return NextResponse.json({ book });
  } catch (error) {
    console.error("PUT /api/admin/books/:id error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  try {
    await prisma.book.delete({ where: { id: parseInt(id) } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/admin/books/:id error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
