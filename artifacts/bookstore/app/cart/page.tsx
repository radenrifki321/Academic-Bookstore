"use client";
/**
 * Shopping cart page — view items, update quantities, remove items, proceed to checkout.
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";
import { ShoppingCart, Trash2, ArrowRight, Loader2 } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface CartItem {
  id: number;
  quantity: number;
  book: {
    id: number;
    title: string;
    author: string;
    price: number;
    imageUrl?: string | null;
    stock: number;
    category: { name: string };
  };
}

interface Cart {
  items: CartItem[];
}

export default function CartPage() {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<number | null>(null);

  useEffect(() => {
    fetchCart();
  }, []);

  async function fetchCart() {
    const res = await fetch("/api/cart");
    const data = await res.json();
    setCart(data.cart || { items: [] });
    setLoading(false);
  }

  async function updateQuantity(itemId: number, quantity: number) {
    setUpdating(itemId);
    await fetch(`/api/cart/${itemId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity }),
    });
    await fetchCart();
    setUpdating(null);
  }

  async function removeItem(itemId: number) {
    setUpdating(itemId);
    await fetch(`/api/cart/${itemId}`, { method: "DELETE" });
    toast.success("Item removed from cart");
    await fetchCart();
    setUpdating(null);
  }

  const subtotal = cart?.items.reduce(
    (sum, item) => sum + item.book.price * item.quantity,
    0
  ) ?? 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-blue-900" />
      </div>
    );
  }

  if (!cart?.items.length) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <ShoppingCart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
        <p className="text-gray-500 mb-6">Add some books to get started!</p>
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
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        Shopping Cart ({cart.items.length} item{cart.items.length !== 1 ? "s" : ""})
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cart.items.map((item) => {
            const imageUrl =
              item.book.imageUrl ||
              `https://placehold.co/80x110/1e3a8a/white?text=${encodeURIComponent(item.book.title.slice(0, 10))}`;
            return (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-gray-100 p-4 flex gap-4 shadow-sm"
              >
                {/* Book image */}
                <div className="relative w-20 h-28 flex-shrink-0 rounded-lg overflow-hidden">
                  <Image src={imageUrl} alt={item.book.title} fill className="object-cover" sizes="80px" />
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <Link href={`/books/${item.book.id}`}>
                    <h3 className="font-semibold text-gray-900 hover:text-blue-700 truncate">
                      {item.book.title}
                    </h3>
                  </Link>
                  <p className="text-gray-500 text-sm">{item.book.author}</p>
                  <p className="text-blue-900 font-bold mt-1">{formatCurrency(item.book.price)}</p>

                  <div className="flex items-center gap-3 mt-3">
                    {/* Quantity controls */}
                    <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                      <button
                        onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                        disabled={updating === item.id}
                        className="px-2.5 py-1 hover:bg-gray-50 font-bold text-gray-700 disabled:opacity-50"
                      >
                        −
                      </button>
                      <span className="px-3 py-1 text-sm font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, Math.min(item.book.stock, item.quantity + 1))}
                        disabled={updating === item.id}
                        className="px-2.5 py-1 hover:bg-gray-50 font-bold text-gray-700 disabled:opacity-50"
                      >
                        +
                      </button>
                    </div>

                    {/* Remove button */}
                    <button
                      onClick={() => removeItem(item.id)}
                      disabled={updating === item.id}
                      className="text-red-400 hover:text-red-600 disabled:opacity-50"
                    >
                      {updating === item.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Item total */}
                <div className="text-right">
                  <p className="font-bold text-gray-900">
                    {formatCurrency(item.book.price * item.quantity)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Summary */}
        <div>
          <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm sticky top-20">
            <h2 className="font-bold text-gray-900 text-lg mb-4">Order Summary</h2>
            <div className="space-y-2 text-sm mb-4">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal ({cart.items.length} items)</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Delivery</span>
                <span className="text-green-600">Free</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Payment Method</span>
                <span>On Delivery</span>
              </div>
            </div>
            <div className="border-t border-gray-100 pt-4 mb-6">
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span className="text-blue-900">{formatCurrency(subtotal)}</span>
              </div>
            </div>
            <Link
              href="/checkout"
              className="w-full bg-blue-900 text-white py-3 rounded-xl font-semibold hover:bg-blue-800 transition-colors flex items-center justify-center gap-2"
            >
              Proceed to Checkout <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/books"
              className="w-full text-center text-sm text-gray-500 hover:text-blue-700 mt-3 block"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
