"use client";
/**
 * Home page — featured books, categories, and hero banner.
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { BookCard } from "@/components/BookCard";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { ArrowRight, BookOpen, Truck, Shield, Star } from "lucide-react";

interface Book {
  id: number;
  title: string;
  author: string;
  price: number;
  imageUrl?: string | null;
  stock: number;
  category: { name: string };
}

interface Category {
  id: number;
  name: string;
  _count: { books: number };
}

export default function HomePage() {
  const { data: session } = useSession();
  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchWithRetry(url: string, retries = 3): Promise<Response> {
      for (let i = 0; i < retries; i++) {
        try {
          const res = await fetch(url);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          // Verify it's valid JSON by cloning and testing
          const text = await res.text();
          if (!text) throw new Error("Empty response");
          return new Response(text, { headers: { "Content-Type": "application/json" } });
        } catch (err) {
          if (i === retries - 1) throw err;
          await new Promise((r) => setTimeout(r, 500 * (i + 1)));
        }
      }
      throw new Error("Max retries exceeded");
    }

    Promise.all([
      fetchWithRetry("/api/books?limit=8").then((r) => r.json()),
      fetchWithRetry("/api/categories").then((r) => r.json()),
    ]).then(([booksData, catsData]) => {
      setBooks(booksData.books || []);
      setCategories(catsData.categories || []);
      setLoading(false);
    }).catch(() => {
      setLoading(false);
    });
  }, []);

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
      toast.success("Book added to cart!");
    } else {
      const data = await res.json();
      toast.error(data.error || "Failed to add to cart");
    }
  }

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 text-white py-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex justify-center mb-6">
            <BookOpen className="h-16 w-16 text-yellow-400" />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-4">
            Your Academic <span className="text-yellow-400">BookStore</span>
          </h1>
          <p className="text-blue-200 text-lg md:text-xl mb-8 max-w-2xl mx-auto">
            Discover thousands of books across all subjects. From textbooks to
            fiction, find exactly what you need for your studies and beyond.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/books"
              className="bg-yellow-400 text-blue-900 px-8 py-3 rounded-xl font-bold text-lg hover:bg-yellow-300 transition-colors flex items-center justify-center gap-2"
            >
              Browse Books <ArrowRight className="h-5 w-5" />
            </Link>
            {!session && (
              <Link
                href="/register"
                className="border-2 border-white text-white px-8 py-3 rounded-xl font-bold text-lg hover:bg-white hover:text-blue-900 transition-colors"
              >
                Register Free
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-white py-10 border-b">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: Truck, title: "Payment on Delivery", desc: "Pay when your books arrive at your door" },
            { icon: BookOpen, title: "10,000+ Books", desc: "Vast collection across all academic subjects" },
            { icon: Shield, title: "Secure & Trusted", desc: "Safe transactions and reliable service" },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-center gap-4 p-4">
              <div className="bg-blue-100 p-3 rounded-xl">
                <Icon className="h-7 w-7 text-blue-900" />
              </div>
              <div>
                <p className="font-bold text-gray-900">{title}</p>
                <p className="text-gray-500 text-sm">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Browse by Category</h2>
          <Link href="/books" className="text-blue-700 hover:text-blue-900 text-sm font-medium flex items-center gap-1">
            All books <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {categories.slice(0, 10).map((cat) => (
            <Link
              key={cat.id}
              href={`/books?category=${cat.id}`}
              className="bg-white border border-gray-200 rounded-xl p-4 text-center hover:border-blue-500 hover:shadow-md transition-all group"
            >
              <p className="font-semibold text-gray-900 group-hover:text-blue-700 text-sm">{cat.name}</p>
              <p className="text-gray-400 text-xs mt-1">{cat._count.books} books</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Books */}
      <section className="max-w-7xl mx-auto px-4 py-4 pb-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Featured Books</h2>
          <Link href="/books" className="text-blue-700 hover:text-blue-900 text-sm font-medium flex items-center gap-1">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-gray-100 rounded-xl h-72 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {books.map((book) => (
              <BookCard key={book.id} book={book} onAddToCart={handleAddToCart} />
            ))}
          </div>
        )}
      </section>

      {/* Testimonials */}
      <section className="bg-blue-50 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
            What Our Readers Say
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: "Sarah M.", text: "Amazing selection of textbooks. Saved me so much time and money!", rating: 5 },
              { name: "James K.", text: "Fast delivery and great prices. My go-to bookstore for all subjects.", rating: 5 },
              { name: "Priya L.", text: "The search feature is brilliant. Found exactly what I needed instantly.", rating: 4 },
            ].map((t) => (
              <div key={t.name} className="bg-white rounded-xl p-6 shadow-sm">
                <div className="flex gap-0.5 mb-3">
                  {[...Array(t.rating)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-600 text-sm mb-3 italic">"{t.text}"</p>
                <p className="font-semibold text-gray-900 text-sm">— {t.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
