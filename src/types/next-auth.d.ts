import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface User {
    role?: "STUDENT" | "INSTRUCTOR";
  }

  interface Session {
    user: {
      id: string;
      role: "STUDENT" | "INSTRUCTOR";
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: "STUDENT" | "INSTRUCTOR";
  }
}
