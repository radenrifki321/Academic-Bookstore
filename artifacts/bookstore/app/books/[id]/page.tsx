"use client";
/**
 * Book detail page — shows full book info, and allows adding to cart.
 */
import { use, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import {
  ArrowLeft,
  ShoppingCart,
  BookOpen,
  User,
  Tag,
  Hash,
  Building,
  Calendar,
  Star,
  Loader2,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface Book {
  id: number;
  title: string;
  author: string;
  description: string;
  price: number;
  stock: number;
  imageUrl?: string | null;
  isbn?: string | null;
  pages?: number | null;
  publisher?: string | null;
  publishedAt?: string | null;
  category: { id: number; name: string };
}

export default function BookDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data: session } = useSession();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    fetch(`/api/books/${id}`)
      .then((r) => r.json())
      .then((data) => {
        setBook(data.book || null);
        setLoading(false);
      });
  }, [id]);

  async function handleAddToCart() {
    if (!session) {
      toast.error("Please sign in to add items to your cart");
      return;
    }
    setAdding(true);
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookId: book!.id, quantity }),
    });
    setAdding(false);
    if (res.ok) {
      toast.success(`${book!.title} added to cart!`);
    } else {
      const data = await res.json();
      toast.error(data.error || "Failed to add to cart");
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64 py-20">
        <Loader2 className="h-8 w-8 animate-spin text-blue-900" />
      </div>
    );
  }

  if (!book) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-500 text-lg">Book not found</p>
        <Link href="/books" className="text-blue-700 mt-4 inline-block hover:underline">
          ← Back to books
        </Link>
      </div>
    );
  }

  const imageUrl =
    book.imageUrl ||
    `https://placehold.co/400x560/1e3a8a/white?text=${encodeURIComponent(book.title.slice(0, 20))}`;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Back link */}
      <Link
        href="/books"
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-blue-700 mb-6"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Books
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Book Cover */}
        <div className="flex justify-center">
          <div className="relative w-72 h-[420px] rounded-2xl overflow-hidden shadow-xl">
            <Image
              src={imageUrl}
              alt={book.title}
              fill
              className="object-cover"
              sizes="300px"
            />
          </div>
        </div>

        {/* Book Info */}
        <div className="flex flex-col">
          {/* Category badge */}
          <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 text-xs font-medium px-3 py-1 rounded-full w-fit mb-3">
            <Tag className="h-3 w-3" />
            {book.category.name}
          </span>

          <h1 className="text-3xl font-bold text-gray-900 mb-2">{book.title}</h1>

          <div className="flex items-center gap-1 mb-1">
            <User className="h-4 w-4 text-gray-400" />
            <p className="text-gray-600 font-medium">{book.author}</p>
          </div>

          {/* Star rating (decorative) */}
          <div className="flex items-center gap-1 mb-4">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`h-4 w-4 ${i < 4 ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}`}
              />
            ))}
            <span className="text-sm text-gray-500 ml-1">(4.0)</span>
          </div>

          {/* Price */}
          <div className="text-3xl font-bold text-blue-900 mb-2">
            {formatCurrency(book.price)}
          </div>

          {/* Stock indicator */}
          <p
            className={`text-sm font-medium mb-4 ${
              book.stock > 0 ? "text-green-600" : "text-red-500"
            }`}
          >
            {book.stock > 0 ? `✓ In Stock (${book.stock} available)` : "✗ Out of Stock"}
          </p>

          {/* Quantity + Add to cart */}
          {book.stock > 0 && (
            <div className="flex items-center gap-3 mb-6">
              <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3 py-2 hover:bg-gray-50 font-bold text-gray-700"
                >
                  −
                </button>
                <span className="px-4 py-2 font-medium">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(book.stock, q + 1))}
                  className="px-3 py-2 hover:bg-gray-50 font-bold text-gray-700"
                >
                  +
                </button>
              </div>
              <button
                onClick={handleAddToCart}
                disabled={adding}
                className="flex-1 flex items-center justify-center gap-2 bg-blue-900 text-white py-3 rounded-xl font-semibold hover:bg-blue-800 disabled:opacity-50 transition-colors"
              >
                {adding ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ShoppingCart className="h-4 w-4" />
                )}
                Add to Cart
              </button>
            </div>
          )}

          {/* Book details */}
          <div className="border-t border-gray-100 pt-4 space-y-2">
            {book.isbn && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Hash className="h-4 w-4 text-gray-400" />
                <span className="font-medium">ISBN:</span> {book.isbn}
              </div>
            )}
            {book.pages && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <BookOpen className="h-4 w-4 text-gray-400" />
                <span className="font-medium">Pages:</span> {book.pages}
              </div>
            )}
            {book.publisher && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Building className="h-4 w-4 text-gray-400" />
                <span className="font-medium">Publisher:</span> {book.publisher}
              </div>
            )}
            {book.publishedAt && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Calendar className="h-4 w-4 text-gray-400" />
                <span className="font-medium">Published:</span> {book.publishedAt}
              </div>
            )}
          </div>

          {/* Description */}
          <div className="mt-6">
            <h2 className="font-semibold text-gray-900 mb-2">About this Book</h2>
            <p className="text-gray-600 text-sm leading-relaxed">{book.description}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
