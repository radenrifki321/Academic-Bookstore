"use client";
/**
 * Books listing page — search, filter by category, pagination.
 */
import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { BookCard } from "@/components/BookCard";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { Search, Filter, ChevronLeft, ChevronRight } from "lucide-react";

interface Book {
  id: number;
  title: string;
  author: string;
  price: number;
  imageUrl?: string | null;
  stock: number;
  category: { id: number; name: string };
}

interface Category {
  id: number;
  name: string;
  _count: { books: number };
}

function BooksContent() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const search = searchParams.get("search") || "";
  const categoryId = searchParams.get("category") || "";
  const page = parseInt(searchParams.get("page") || "1");
  const LIMIT = 12;

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (categoryId) params.set("category", categoryId);
    params.set("page", String(page));
    params.set("limit", String(LIMIT));

    Promise.all([
      fetch(`/api/books?${params}`).then((r) => r.json()),
      fetch("/api/categories").then((r) => r.json()),
    ]).then(([booksData, catsData]) => {
      setBooks(booksData.books || []);
      setTotal(booksData.total || 0);
      setCategories(catsData.categories || []);
      setLoading(false);
    });
  }, [search, categoryId, page]);

  function updateFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete("page");
    router.push(`/books?${params.toString()}`);
  }

  async function handleAddToCart(bookId: number) {
    if (!session) {
      toast.error("Please sign in to add items to your cart");
      return;
    }
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookId }),
    });
    if (res.ok) {
      toast.success("Added to cart!");
    } else {
      const data = await res.json();
      toast.error(data.error || "Failed to add to cart");
    }
  }

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Browse Books</h1>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search title, author..."
            defaultValue={search}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                updateFilter("search", (e.target as HTMLInputElement).value);
              }
            }}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
        </div>
        {/* Category filter */}
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <select
            value={categoryId}
            onChange={(e) => updateFilter("category", e.target.value)}
            className="pl-10 pr-8 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm appearance-none bg-white min-w-40"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name} ({cat._count.books})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results count */}
      <p className="text-sm text-gray-500 mb-4">
        {loading ? "Loading..." : `${total} book${total !== 1 ? "s" : ""} found`}
        {search && ` for "${search}"`}
      </p>

      {/* Book grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {[...Array(12)].map((_, i) => (
            <div key={i} className="bg-gray-100 rounded-xl h-72 animate-pulse" />
          ))}
        </div>
      ) : books.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-400 text-lg">No books found</p>
          <p className="text-gray-400 text-sm mt-2">Try a different search or category</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {books.map((book) => (
              <BookCard key={book.id} book={book} onAddToCart={handleAddToCart} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-10">
              <button
                disabled={page <= 1}
                onClick={() => updateFilter("page", String(page - 1))}
                className="p-2 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => updateFilter("page", String(i + 1))}
                  className={`w-8 h-8 rounded-lg text-sm font-medium ${
                    page === i + 1
                      ? "bg-blue-900 text-white"
                      : "border border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                disabled={page >= totalPages}
                onClick={() => updateFilter("page", String(page + 1))}
                className="p-2 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function BooksPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading...</div>}>
      <BooksContent />
    </Suspense>
  );
}
