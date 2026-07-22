import "server-only"

import { headers } from "next/headers"
import { eq } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { user as userTable } from "@/lib/db/schema"

export type SessionUser = {
  id: string
  name: string
  email: string
  role: string
  createdAt: Date
}

/**
 * Authentication: reads the session cookie and verifies it server-side.
 * Returns the current user (with their role) or null when not signed in.
 */
export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) return null

  const [u] = await db
    .select({
      id: userTable.id,
      name: userTable.name,
      email: userTable.email,
      role: userTable.role,
      createdAt: userTable.createdAt,
    })
    .from(userTable)
    .where(eq(userTable.id, session.user.id))

  return u ?? null
}
