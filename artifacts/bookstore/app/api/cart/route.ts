/**
 * Cart API routes.
 * GET /api/cart — Get current user's cart with items.
 * POST /api/cart — Add a book to the cart (or increment quantity).
 */
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const cart = await prisma.cart.findUnique({
      where: { userId: parseInt(session.user.id) },
      include: {
        items: {
          include: {
            book: {
              include: { category: { select: { name: true } } },
            },
          },
        },
      },
    });

    return NextResponse.json({ cart: cart || { items: [] } });
  } catch (error) {
    console.error("GET /api/cart error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { bookId, quantity = 1 } = await request.json();
    const userId = parseInt(session.user.id);

    // Check book exists and has stock
    const book = await prisma.book.findUnique({ where: { id: bookId } });
    if (!book) {
      return NextResponse.json({ error: "Book not found" }, { status: 404 });
    }
    if (book.stock === 0) {
      return NextResponse.json({ error: "Book out of stock" }, { status: 400 });
    }

    // Get or create cart for user
    let cart = await prisma.cart.findUnique({ where: { userId } });
    if (!cart) {
      cart = await prisma.cart.create({ data: { userId } });
    }

    // Upsert the cart item — increment quantity if already present
    const existingItem = await prisma.cartItem.findUnique({
      where: { cartId_bookId: { cartId: cart.id, bookId } },
    });

    if (existingItem) {
      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + quantity },
      });
    } else {
      await prisma.cartItem.create({
        data: { cartId: cart.id, bookId, quantity },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("POST /api/cart error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
