import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      role: "admin" | "creator" | "supporter";
      id: string;
    } & DefaultSession["user"];
  }

  interface User {
    role?: "admin" | "creator" | "supporter";
  }
}
