import { PrismaAdapter } from "@auth/prisma-adapter";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";

/**
 * NextAuth (Auth.js) + PrismaAdapter. Session strategy: JWT (credentials).
 * Server remains source of truth; never expose passwordHash.
 */
const authConfig = {
  adapter: PrismaAdapter(prisma),
  trustHost: true,
  session: { strategy: "jwt", maxAge: 60 * 60 * 8 },
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      id: "credentials",
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const emailRaw = credentials?.email;
        const passwordRaw = credentials?.password;
        const email =
          typeof emailRaw === "string" ? emailRaw.trim().toLowerCase() : "";
        const password = typeof passwordRaw === "string" ? passwordRaw : "";
        if (!email || !password) return null;

        const user = await prisma.user.findUnique({
          where: { email },
          select: {
            id: true,
            email: true,
            name: true,
            passwordHash: true,
            role: true,
            status: true,
            customerId: true,
            locale: true,
          },
        });

        if (
          !user ||
          !user.passwordHash ||
          user.status !== "ACTIVE" ||
          !user.email
        ) {
          return null;
        }

        const valid = await verifyPassword(password, user.passwordHash);
        if (!valid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name ?? user.email,
          image: null,
          role: user.role,
          customerId: user.customerId,
          locale: user.locale,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.sub = user.id;
        token.id = user.id;
        token.role = user.role;
        token.customerId = user.customerId ?? null;
        token.email = user.email;
        token.name = user.name;
        token.locale = user.locale ?? "en";
      }
      if (trigger === "update" && session?.locale) {
        const next = String(session.locale).toLowerCase();
        if (next === "en" || next === "sv") token.locale = next;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? token.id;
        session.user.role = token.role;
        session.user.customerId = token.customerId ?? null;
        if (token.email) session.user.email = token.email;
        if (token.name) session.user.name = token.name;
        session.user.locale = token.locale ?? "en";
      }
      return session;
    },
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
