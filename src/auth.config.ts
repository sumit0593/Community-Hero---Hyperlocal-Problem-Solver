import type { NextAuthConfig } from "next-auth"
import GitHub from "next-auth/providers/github"
import Google from "next-auth/providers/google"
import Credentials from "next-auth/providers/credentials"

export const authConfig = {
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/auth/signin",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id as string
        token.role = (user.role as "CITIZEN" | "MODERATOR" | "AUTHORITY" | "ADMIN") || "CITIZEN"
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string
        session.user.role = token.role as "CITIZEN" | "MODERATOR" | "AUTHORITY" | "ADMIN"
      }
      return session
    },
  },
  providers: [
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID,
      clientSecret: process.env.AUTH_GITHUB_SECRET,
    }),
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
    Credentials({
      name: "Development Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        role: { label: "Role (CITIZEN, MODERATOR, AUTHORITY, ADMIN)", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.email) return null

        const role = (credentials.role as string)?.toUpperCase() || "CITIZEN"
        const validRoles = ["CITIZEN", "MODERATOR", "AUTHORITY", "ADMIN"]
        
        return {
          id: `dev_${Date.now()}`,
          name: (credentials.email as string).split("@")[0],
          email: credentials.email as string,
          role: (validRoles.includes(role) ? role : "CITIZEN") as "CITIZEN" | "MODERATOR" | "AUTHORITY" | "ADMIN",
        }
      },
    }),
  ],
} satisfies NextAuthConfig
