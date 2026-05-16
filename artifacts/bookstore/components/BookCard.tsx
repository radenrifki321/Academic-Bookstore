/**
 * Reusable card component for displaying a single book.
 * Used on the home page, book listing, and search results.
 */
import Link from "next/link";
import Image from "next/image";
import { ShoppingCart, Star } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface BookCardProps {
  book: {
    id: number;
    title: string;
    author: string;
    price: number;
    imageUrl?: string | null;
    stock: number;
    category: { name: string };
  };
  onAddToCart?: (bookId: number) => void;
}

export function BookCard({ book, onAddToCart }: BookCardProps) {
  const imageUrl = book.imageUrl || `https://placehold.co/200x280/1e3a8a/white?text=${encodeURIComponent(book.title.slice(0, 15))}`;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow group">
      {/* Book cover image */}
      <Link href={`/books/${book.id}`}>
        <div className="relative h-48 bg-gray-100 overflow-hidden">
          <Image
            src={imageUrl}
            alt={book.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
          />
          {/* Category badge */}
          <span className="absolute top-2 left-2 bg-blue-900 text-white text-xs px-2 py-1 rounded-full">
            {book.category.name}
          </span>
          {/* Out of stock badge */}
          {book.stock === 0 && (
            <span className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
              Out of stock
            </span>
          )}
        </div>
      </Link>

      <div className="p-4">
        {/* Title and author */}
        <Link href={`/books/${book.id}`}>
          <h3 className="font-semibold text-gray-900 line-clamp-2 hover:text-blue-700 transition-colors text-sm leading-tight mb-1">
            {book.title}
          </h3>
        </Link>
        <p className="text-gray-500 text-xs mb-3">{book.author}</p>

        {/* Stars (decorative) */}
        <div className="flex items-center gap-0.5 mb-3">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={`h-3 w-3 ${i < 4 ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}`}
            />
          ))}
        </div>

        {/* Price and add to cart */}
        <div className="flex items-center justify-between">
          <span className="font-bold text-blue-900 text-lg">
            {formatCurrency(book.price)}
          </span>
          {onAddToCart && (
            <button
              onClick={() => onAddToCart(book.id)}
              disabled={book.stock === 0}
              className="flex items-center gap-1 bg-blue-900 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ShoppingCart className="h-3 w-3" />
              Add
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
