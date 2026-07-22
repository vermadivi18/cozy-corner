"use server"

import { desc, eq, gt } from "drizzle-orm"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { loginEvent, session as sessionTable, user as userTable } from "@/lib/db/schema"

async function getSession() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error("Unauthorized")
  return session
}

/**
 * Accounting: records a logout event for the current user.
 * Called by the sign-out button right before the session is destroyed.
 */
export async function logLogout() {
  const session = await getSession()
  await db.insert(loginEvent).values({
    userId: session.user.id,
    email: session.user.email,
    event: "logout",
  })
}

/** Every user may see their OWN login history (scoped by userId). */
export async function getMyLoginEvents() {
  const session = await getSession()
  return db
    .select()
    .from(loginEvent)
    .where(eq(loginEvent.userId, session.user.id))
    .orderBy(desc(loginEvent.createdAt))
    .limit(20)
}

async function requireAdmin() {
  const session = await getSession()
  const [u] = await db
    .select({ role: userTable.role })
    .from(userTable)
    .where(eq(userTable.id, session.user.id))
  if (u?.role !== "admin") throw new Error("Forbidden: admin only")
  return session
}

/** Authorization: admin-only. Lists all registered users. */
export async function getAllUsers() {
  await requireAdmin()
  return db
    .select({
      id: userTable.id,
      name: userTable.name,
      email: userTable.email,
      role: userTable.role,
      createdAt: userTable.createdAt,
    })
    .from(userTable)
    .orderBy(desc(userTable.createdAt))
}

/** Authorization: admin-only. Full accounting log for all users. */
export async function getAllLoginEvents() {
  await requireAdmin()
  return db.select().from(loginEvent).orderBy(desc(loginEvent.createdAt)).limit(100)
}

/**
 * Authorization: admin-only. IDs of users with a non-expired session,
 * i.e. users who are currently signed in.
 */
export async function getOnlineUserIds() {
  await requireAdmin()
  const rows = await db
    .select({ userId: sessionTable.userId })
    .from(sessionTable)
    .where(gt(sessionTable.expiresAt, new Date()))
  return [...new Set(rows.map((r) => r.userId))]
}
