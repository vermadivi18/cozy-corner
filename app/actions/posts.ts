"use server"

import { and, desc, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { post, user as userTable } from "@/lib/db/schema"

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error("Unauthorized")
  return session.user.id
}

/** Feed: all posts with author names, newest first. Requires sign-in. */
export async function getAllPosts() {
  await getUserId()
  return db
    .select({
      id: post.id,
      title: post.title,
      content: post.content,
      createdAt: post.createdAt,
      authorName: userTable.name,
      authorId: post.userId,
    })
    .from(post)
    .leftJoin(userTable, eq(post.userId, userTable.id))
    .orderBy(desc(post.createdAt))
    .limit(50)
}

/** A single post with its author. Requires sign-in. */
export async function getPost(id: number) {
  await getUserId()
  const rows = await db
    .select({
      id: post.id,
      title: post.title,
      content: post.content,
      createdAt: post.createdAt,
      authorName: userTable.name,
      authorId: post.userId,
    })
    .from(post)
    .leftJoin(userTable, eq(post.userId, userTable.id))
    .where(eq(post.id, id))
    .limit(1)
  return rows[0] ?? null
}

/** Create a post owned by the signed-in user. */
export async function createPost(formData: FormData) {
  const userId = await getUserId()
  const title = String(formData.get("title") ?? "").trim()
  const content = String(formData.get("content") ?? "").trim()
  if (!title || !content) return { error: "Title and story are both required." }
  if (title.length > 200) return { error: "Title must be under 200 characters." }

  const [created] = await db
    .insert(post)
    .values({ userId, title, content })
    .returning({ id: post.id })
  revalidatePath("/")
  return { id: created.id }
}

/** Update a post — only if the signed-in user owns it. */
export async function updatePost(id: number, formData: FormData) {
  const userId = await getUserId()
  const title = String(formData.get("title") ?? "").trim()
  const content = String(formData.get("content") ?? "").trim()
  if (!title || !content) return { error: "Title and story are both required." }

  await db
    .update(post)
    .set({ title, content, updatedAt: new Date() })
    .where(and(eq(post.id, id), eq(post.userId, userId)))
  revalidatePath("/")
  revalidatePath(`/posts/${id}`)
  return { id }
}

/** Delete a post — only if the signed-in user owns it. */
export async function deletePost(id: number) {
  const userId = await getUserId()
  await db.delete(post).where(and(eq(post.id, id), eq(post.userId, userId)))
  revalidatePath("/")
}
