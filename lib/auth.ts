import { betterAuth } from "better-auth"
import { count, eq } from "drizzle-orm"
import { db, pool } from "@/lib/db"
import { loginEvent, user as userTable } from "@/lib/db/schema"

export const auth = betterAuth({
  database: pool,
  baseURL:
    process.env.BETTER_AUTH_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : process.env.V0_RUNTIME_URL),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "user",
        input: false, // users cannot set their own role at sign-up
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        // Authorization bootstrap: the very first account becomes admin.
        before: async (newUser) => {
          const [{ value }] = await db.select({ value: count() }).from(userTable)
          return {
            data: { ...newUser, role: value === 0 ? "admin" : "user" },
          }
        },
      },
    },
    session: {
      create: {
        // Accounting: a new session means a successful login.
        after: async (session) => {
          const [u] = await db
            .select({ email: userTable.email })
            .from(userTable)
            .where(eq(userTable.id, session.userId))
          await db.insert(loginEvent).values({
            userId: session.userId,
            email: u?.email ?? "unknown",
            event: "login",
          })
        },
      },
    },
  },
  trustedOrigins: [
    ...(process.env.NODE_ENV === "development"
      ? ["http://localhost:3000", "https://*.vercel.run"]
      : []),
    // Vercel deployment URLs (production, previews, and aliases).
    "https://*.vercel.app",
    ...(process.env.BETTER_AUTH_URL ? [process.env.BETTER_AUTH_URL] : []),
    ...(process.env.V0_RUNTIME_URL ? [process.env.V0_RUNTIME_URL] : []),
    ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
    ...(process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`]
      : []),
  ],
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day
  },
  ...(process.env.NODE_ENV === "development"
    ? {
        advanced: {
          // In dev (v0 preview iframe), force cross-site cookies so the
          // session cookie is stored by the browser.
          defaultCookieAttributes: {
            sameSite: "none" as const,
            secure: true,
          },
        },
      }
    : {}),
})
