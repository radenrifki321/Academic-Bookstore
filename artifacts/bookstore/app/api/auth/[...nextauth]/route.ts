/**
 * NextAuth catch-all route handler.
 * Handles all authentication requests: sign-in, sign-out, session, callbacks.
 */
import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
