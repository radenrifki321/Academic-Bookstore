"use client";
/**
 * Admin sidebar navigation component.
 * Used in the admin layout to navigate between admin sections.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Tag,
  Users,
  ShoppingBag,
  MessageSquare,
  BookMarked,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/books", label: "Books", icon: BookOpen },
  { href: "/admin/categories", label: "Categories", icon: Tag },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/messages", label: "Messages", icon: MessageSquare },
];

export function AdminSidebar() {
  const pathname = usePathname();

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  }

  return (
    <aside className="w-64 bg-blue-900 text-white min-h-screen flex flex-col">
      {/* Sidebar header */}
      <div className="p-6 border-b border-blue-800">
        <div className="flex items-center gap-2">
          <BookMarked className="h-6 w-6 text-yellow-400" />
          <span className="font-bold text-lg">Admin Panel</span>
        </div>
      </div>

      {/* Navigation items */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href, item.exact);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                active
                  ? "bg-yellow-400 text-blue-900"
                  : "text-blue-200 hover:bg-blue-800 hover:text-white"
              )}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Back to store link */}
      <div className="p-4 border-t border-blue-800">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm text-blue-300 hover:text-white transition-colors"
        >
          ← Back to Store
        </Link>
      </div>
    </aside>
  );
}
