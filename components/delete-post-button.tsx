"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { deletePost } from "@/app/actions/posts"
import { Button } from "@/components/ui/button"
import { Trash2 } from "lucide-react"

export function DeletePostButton({ postId }: { postId: number }) {
  const router = useRouter()
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    if (deleting) return
    setDeleting(true)
    await deletePost(postId)
    router.push("/")
    router.refresh()
  }

  if (!confirming) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={() => setConfirming(true)}
        className="text-destructive"
      >
        <Trash2 className="size-4" aria-hidden="true" />
        Delete
      </Button>
    )
  }

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="destructive"
        size="sm"
        onClick={handleDelete}
        disabled={deleting}
      >
        {deleting ? "Deleting..." : "Yes, delete"}
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setConfirming(false)}
        disabled={deleting}
      >
        Keep it
      </Button>
    </div>
  )
}
