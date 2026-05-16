# BookStore

A full-stack academic book shop web application with authentication, book browsing, shopping cart, checkout (payment on delivery), order history, and a complete admin dashboard.

## Run & Operate

- `pnpm --filter @workspace/bookstore run dev` — run the BookStore (port 19990)
- `pnpm --filter @workspace/bookstore run db:push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/bookstore run db:seed` — reseed the database with sample data
- `DATABASE_URL` — provided by Replit environment (PostgreSQL at helium)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Framework: Next.js 15 (App Router, React 19)
- Database: PostgreSQL + Prisma ORM v6
- Authentication: NextAuth.js v4 (JWT sessions, Credentials provider)
- Passwords: bcryptjs (bcrypt hashing)
- Styling: Tailwind CSS v4 with @tailwindcss/postcss
- Toasts: Sonner
- Icons: Lucide React

## Where things live

```
artifacts/bookstore/
├── app/                     # Next.js App Router pages and API routes
│   ├── page.tsx             # Home page (hero, categories, featured books)
│   ├── login/page.tsx       # Login
│   ├── register/page.tsx    # Registration
│   ├── books/               # Book listing + detail pages
│   ├── cart/page.tsx        # Shopping cart
│   ├── checkout/page.tsx    # Checkout (payment on delivery)
│   ├── orders/page.tsx      # Order history
│   ├── about/page.tsx       # About page
│   ├── contact/page.tsx     # Contact form
│   ├── admin/               # Admin dashboard (books, categories, users, orders, messages)
│   └── api/                 # All API routes (Next.js Route Handlers)
├── components/              # Reusable UI components
│   ├── Navbar.tsx           # Global navigation bar
│   ├── Footer.tsx           # Footer
│   ├── BookCard.tsx         # Book display card
│   ├── AdminSidebar.tsx     # Admin navigation sidebar
│   ├── SessionWrapper.tsx   # NextAuth SessionProvider wrapper
│   └── Toaster.tsx          # Sonner toast provider
├── lib/
│   ├── prisma.ts            # Prisma client singleton
│   ├── auth.ts              # NextAuth options (source of truth for auth config)
│   └── utils.ts             # Utility functions (cn, formatCurrency, formatDate)
├── prisma/
│   ├── schema.prisma        # Database schema (source of truth)
│   └── seed.ts              # Database seed script
├── types/next-auth.d.ts     # NextAuth type augmentation (role, id on session)
├── middleware.ts            # Route protection middleware
├── next.config.ts           # Next.js configuration
└── .env                     # Local env vars (NEXTAUTH_SECRET)
```

## Architecture decisions

- **Next.js App Router** — unified frontend + backend in one service; no separate API server needed
- **SQLite → PostgreSQL** — Originally planned SQLite, switched to Replit's built-in PostgreSQL since `DATABASE_URL` is pre-configured in the environment
- **JWT sessions** — Stateless, simpler than database sessions for an academic app
- **Payment on Delivery** — No payment gateway needed; checkout creates an order with status PENDING
- **Open Library covers** — Book covers from `covers.openlibrary.org` (free, public domain ISBN-based covers)

## Product

- Public: Browse books by category, search by title/author/description, view book details
- Auth: Register, login, JWT-based role-based sessions (USER / ADMIN)
- Users: Shopping cart (add/update/remove), checkout with delivery address, order history
- Admin: Full CRUD for books (with image upload), categories, view users, manage order statuses, read contact messages

## User preferences

- Use PostgreSQL via Replit environment's `DATABASE_URL`
- App runs on port 19990 (set in artifact.toml and by Replit proxy)

## Gotchas

- **Do NOT** start the `api-server` artifact — it would conflict with the bookstore's `/api` routes (the api-server's path was cleared to `[]` for this reason)
- First-load API calls in dev mode may take 3-5 seconds (Next.js on-demand compilation); subsequent calls are fast (< 100ms)
- NEXTAUTH_URL is intentionally unset; NextAuth auto-detects from the Host header in dev

## Seed credentials

- **Admin**: admin@bookstore.com / admin123
- **User**: user@bookstore.com / user123

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
