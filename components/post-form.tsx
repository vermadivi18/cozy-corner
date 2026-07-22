"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createPost, updatePost } from "@/app/actions/posts"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

type PostFormProps = {
  post?: { id: number; title: string; content: string }
}

export function PostForm({ post }: PostFormProps) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const isEdit = Boolean(post)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (saving) return
    setSaving(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    const result = post
      ? await updatePost(post.id, formData)
      : await createPost(formData)

    if ("error" in result && result.error) {
      setError(result.error)
      setSaving(false)
      return
    }
    if ("id" in result) {
      router.push(`/posts/${result.id}`)
      router.refresh()
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-serif text-xl">
          {isEdit ? "Edit your story" : "Share a story"}
        </CardTitle>
        <CardDescription>
          {isEdit
            ? "Make it even better, then save your changes."
            : "Write something warm for the corner. Everyone here will see it."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              name="title"
              placeholder="A cozy little title"
              defaultValue={post?.title ?? ""}
              maxLength={200}
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="content">Your story</Label>
            <textarea
              id="content"
              name="content"
              placeholder="Once upon a rainy afternoon..."
              defaultValue={post?.content ?? ""}
              required
              rows={10}
              className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <div className="flex items-center gap-3">
            <Button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : isEdit
                  ? "Save changes"
                  : "Publish story"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => router.back()}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
