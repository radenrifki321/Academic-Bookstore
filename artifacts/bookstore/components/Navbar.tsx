"use client";
/**
 * Main navigation bar.
 * Shows different links based on authentication state and user role.
 */
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { useState, useEffect } from "react";
import {
  BookOpen,
  ShoppingCart,
  User,
  Menu,
  X,
  Search,
  LogOut,
  LayoutDashboard,
  Package,
} from "lucide-react";

export function Navbar() {
  const { data: session } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch cart item count when logged in
  useEffect(() => {
    if (session?.user) {
      fetch("/api/cart/count")
        .then((r) => r.json())
        .then((d) => setCartCount(d.count ?? 0))
        .catch(() => {});
    } else {
      setCartCount(0);
    }
  }, [session]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/books?search=${encodeURIComponent(searchQuery.trim())}`;
    }
  }

  return (
    <nav className="bg-blue-900 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-xl">
            <BookOpen className="h-7 w-7 text-yellow-400" />
            <span>BookStore</span>
          </Link>

          {/* Desktop search */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-1 max-w-md mx-8"
          >
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Search books, authors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-4 pr-10 py-2 rounded-lg text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800"
              >
                <Search className="h-4 w-4" />
              </button>
            </div>
          </form>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              href="/books"
              className="text-sm hover:text-yellow-400 transition-colors"
            >
              Books
            </Link>
            <Link
              href="/about"
              className="text-sm hover:text-yellow-400 transition-colors"
            >
              About
            </Link>
            <Link
              href="/contact"
              className="text-sm hover:text-yellow-400 transition-colors"
            >
              Contact
            </Link>

            {/* Cart icon (for logged-in users) */}
            {session && (
              <Link href="/cart" className="relative">
                <ShoppingCart className="h-6 w-6 hover:text-yellow-400 transition-colors" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-yellow-400 text-blue-900 text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Link>
            )}

            {/* Auth buttons */}
            {session ? (
              <div className="flex items-center gap-3">
                {session.user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    className="flex items-center gap-1 text-sm hover:text-yellow-400 transition-colors"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Admin
                  </Link>
                )}
                <Link
                  href="/orders"
                  className="flex items-center gap-1 text-sm hover:text-yellow-400 transition-colors"
                >
                  <Package className="h-4 w-4" />
                  Orders
                </Link>
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="flex items-center gap-1 text-sm hover:text-red-400 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/login"
                  className="text-sm hover:text-yellow-400 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="bg-yellow-400 text-blue-900 px-4 py-1.5 rounded-lg text-sm font-semibold hover:bg-yellow-300 transition-colors"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden"
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden pb-4 space-y-3">
            {/* Mobile search */}
            <form onSubmit={handleSearch} className="flex">
              <input
                type="text"
                placeholder="Search books..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 pl-4 pr-3 py-2 rounded-l-lg text-gray-900 text-sm focus:outline-none"
              />
              <button
                type="submit"
                className="bg-yellow-400 text-blue-900 px-3 rounded-r-lg"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>
            <div className="flex flex-col gap-3 pt-2">
              <Link href="/books" onClick={() => setMenuOpen(false)} className="text-sm hover:text-yellow-400">Books</Link>
              <Link href="/about" onClick={() => setMenuOpen(false)} className="text-sm hover:text-yellow-400">About</Link>
              <Link href="/contact" onClick={() => setMenuOpen(false)} className="text-sm hover:text-yellow-400">Contact</Link>
              {session ? (
                <>
                  <Link href="/cart" onClick={() => setMenuOpen(false)} className="text-sm hover:text-yellow-400">Cart {cartCount > 0 && `(${cartCount})`}</Link>
                  <Link href="/orders" onClick={() => setMenuOpen(false)} className="text-sm hover:text-yellow-400">Orders</Link>
                  {session.user.role === "ADMIN" && (
                    <Link href="/admin" onClick={() => setMenuOpen(false)} className="text-sm hover:text-yellow-400">Admin Dashboard</Link>
                  )}
                  <button onClick={() => signOut({ callbackUrl: "/" })} className="text-sm text-red-400 text-left">Sign Out</button>
                </>
              ) : (
                <>
                  <Link href="/login" onClick={() => setMenuOpen(false)} className="text-sm hover:text-yellow-400">Sign In</Link>
                  <Link href="/register" onClick={() => setMenuOpen(false)} className="text-sm hover:text-yellow-400">Register</Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
