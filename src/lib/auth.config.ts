import type { NextAuthConfig } from "next-auth";

// Edge-safe config (no Node-only providers/deps) shared by middleware and the
// full auth.ts config. Credentials + Prisma live only in auth.ts.
export const authConfig: NextAuthConfig = {
  pages: {
    signIn: "/signin",
  },
  session: { strategy: "jwt" },
  providers: [],
  callbacks: {
    jwt: async ({ token, user }) => {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    session: async ({ session, token }) => {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as "STUDENT" | "INSTRUCTOR";
      }
      return session;
    },
    authorized: ({ auth, request }) => {
      const isLoggedIn = !!auth?.user;
      const role = auth?.user?.role;
      const path = request.nextUrl.pathname;

      if (path.startsWith("/instructor")) {
        return isLoggedIn && role === "INSTRUCTOR";
      }
      if (path.startsWith("/dashboard") || path.startsWith("/learn")) {
        return isLoggedIn;
      }
      return true;
    },
  },
};
