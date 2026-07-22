import { notFound, redirect } from "next/navigation"
import { getSessionUser } from "@/lib/session"
import {
  getAllLoginEvents,
  getAllUsers,
  getOnlineUserIds,
} from "@/app/actions/accounting"
import { SiteHeader } from "@/components/site-header"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export default async function AdminPage() {
  // Authentication: must be signed in.
  const user = await getSessionUser()
  if (!user) redirect("/sign-in")

  // Authorization: enforced silently — non-admins simply get a 404,
  // so the page's existence is never revealed to them.
  if (user.role !== "admin") notFound()

  const [users, events, onlineIds] = await Promise.all([
    getAllUsers(),
    getAllLoginEvents(),
    getOnlineUserIds(),
  ])
  const online = new Set(onlineIds)

  return (
    <main className="min-h-svh bg-background">
      <SiteHeader user={user} />

      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Admin
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage users and review activity across the site.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Users</CardTitle>
            <CardDescription>
              All registered accounts. Users with an active session are shown
              as online.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Joined</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">
                      <span className="flex items-center gap-2">
                        <span
                          className={`size-2 shrink-0 rounded-full ${
                            online.has(u.id)
                              ? "bg-primary"
                              : "bg-muted-foreground/30"
                          }`}
                          aria-hidden="true"
                        />
                        {u.name}
                      </span>
                    </TableCell>
                    <TableCell className="text-muted-foreground break-all">
                      {u.email}
                    </TableCell>
                    <TableCell>
                      <Badge variant={online.has(u.id) ? "default" : "outline"}>
                        {online.has(u.id) ? "Online" : "Offline"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {u.createdAt.toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Activity logs</CardTitle>
            <CardDescription>
              The 100 most recent sign-in and sign-out events across all users.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {events.length === 0 ? (
              <p className="text-sm text-muted-foreground">No activity yet.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Activity</TableHead>
                    <TableHead>Time</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {events.map((e) => (
                    <TableRow key={e.id}>
                      <TableCell className="text-muted-foreground break-all">
                        {e.email}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={e.event === "login" ? "default" : "outline"}
                        >
                          {e.event === "login" ? "Signed in" : "Signed out"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {e.createdAt.toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
