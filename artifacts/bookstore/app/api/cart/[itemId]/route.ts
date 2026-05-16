/**
 * PUT /api/cart/:itemId — Update quantity of a cart item.
 * DELETE /api/cart/:itemId — Remove an item from the cart.
 */
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ itemId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { itemId } = await params;
  const { quantity } = await request.json();

  if (quantity < 1) {
    return NextResponse.json({ error: "Quantity must be at least 1" }, { status: 400 });
  }

  try {
    await prisma.cartItem.update({
      where: { id: parseInt(itemId) },
      data: { quantity },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PUT /api/cart/:itemId error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ itemId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { itemId } = await params;

  try {
    await prisma.cartItem.delete({ where: { id: parseInt(itemId) } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/cart/:itemId error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
