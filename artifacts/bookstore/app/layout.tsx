/**
 * Root layout — wraps every page with the session provider, navbar, and footer.
 */
import type { Metadata } from "next";
import "./globals.css";
import { SessionWrapper } from "@/components/SessionWrapper";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Toaster } from "@/components/Toaster";

export const metadata: Metadata = {
  title: "BookStore — Your Academic Book Shop",
  description:
    "Discover and purchase academic books across all subjects. Wide selection of textbooks, science, history, and fiction.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <SessionWrapper>
          <Navbar />
          <main className="min-h-screen">{children}</main>
          <Footer />
          <Toaster />
        </SessionWrapper>
      </body>
    </html>
  );
}
