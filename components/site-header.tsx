import Link from "next/link"
import { UserMenu } from "@/components/user-menu"
import { Button } from "@/components/ui/button"
import { Heart, PenLine } from "lucide-react"

type SiteHeaderProps = {
  user: { name: string; email: string; role: string }
}

export function SiteHeader({ user }: SiteHeaderProps) {
  return (
    <header className="border-b border-border bg-card/60">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-full bg-primary/15">
            <Heart className="size-4 text-primary" aria-hidden="true" />
          </span>
          <span className="font-serif text-lg font-semibold text-foreground">
            Cozy Corner
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <Button size="sm" nativeButton={false} render={<Link href="/write" />}>
            <PenLine className="size-4" aria-hidden="true" />
            Write
          </Button>
          <UserMenu
            name={user.name}
            email={user.email}
            isAdmin={user.role === "admin"}
          />
        </div>
      </div>
    </header>
  )
}
