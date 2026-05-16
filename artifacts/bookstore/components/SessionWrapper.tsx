"use client";
/**
 * Client-side wrapper that provides NextAuth SessionProvider.
 * Must be a client component because SessionProvider uses React context.
 */
import { SessionProvider } from "next-auth/react";
import { ReactNode } from "react";

export function SessionWrapper({ children }: { children: ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}
