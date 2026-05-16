/**
 * GET /api/cart/count — Returns the number of items in the user's cart.
 * Used by the Navbar to show the cart badge.
 */
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ count: 0 });
  }

  try {
    const cart = await prisma.cart.findUnique({
      where: { userId: parseInt(session.user.id) },
      include: { items: true },
    });

    const count = cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;
    return NextResponse.json({ count });
  } catch {
    return NextResponse.json({ count: 0 });
  }
}
