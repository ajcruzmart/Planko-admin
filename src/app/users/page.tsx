import Link from "next/link";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";

export default async function UsersPage() {
  const session = await auth();
  if (!session?.user?.email) redirect("/auth/signin");

  const currentUser = await db.user.findUnique({ where: { email: session.user.email } });
  if (!currentUser?.isAdmin) redirect("/auth/signin");

  const users = await db.user.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, email: true, isAdmin: true, isCreator: true, createdAt: true },
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <aside className="fixed inset-y-0 left-0 w-56 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-100">
          <span className="text-xl font-bold text-gray-900">Planko Admin</span>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          <Link href="/dashboard" className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-500 hover:bg-gray-50 transition">Dashboard</Link>
          <Link href="/users" className="flex items-center gap-3 px-3 py-2 rounded-lg bg-gray-100 text-sm font-medium text-gray-900">Users</Link>
        </nav>
        <div className="p-4 border-t border-gray-100">
          <Link href="/auth/signin" className="text-sm text-gray-400 hover:text-gray-600">Sign out</Link>
        </div>
      </aside>

      <div className="ml-56 flex flex-col min-h-screen">
        <header className="flex items-center justify-between px-8 py-4 bg-white border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900">Users</h1>
          <span className="text-sm text-gray-500">{users.length} total</span>
        </header>

        <main className="p-8">
          <div className="bg-white rounded-xl border border-gray-200">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-left text-xs text-gray-400 uppercase tracking-wide">
                  <th className="px-6 py-3 font-medium">User</th>
                  <th className="px-6 py-3 font-medium">Email</th>
                  <th className="px-6 py-3 font-medium">Role</th>
                  <th className="px-6 py-3 font-medium">Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr><td colSpan={4} className="px-6 py-6 text-center text-gray-400">No users yet.</td></tr>
                ) : users.map((u) => {
                  const initials = u.name
                    ? u.name.split(" ").map((n) => n[0]).join("").toUpperCase()
                    : u.email[0].toUpperCase();
                  return (
                    <tr key={u.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition">
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gray-900 flex items-center justify-center text-xs font-semibold text-white shrink-0">{initials}</div>
                          <span className="font-medium text-gray-900">{u.name ?? "—"}</span>
                        </div>
                      </td>
                      <td className="px-6 py-3 text-gray-500">{u.email}</td>
                      <td className="px-6 py-3">
                        <div className="flex gap-1">
                          {u.isAdmin && <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-black text-white">Admin</span>}
                          {u.isCreator && <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-gray-800 text-white">Creator</span>}
                          {!u.isAdmin && !u.isCreator && <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">User</span>}
                        </div>
                      </td>
                      <td className="px-6 py-3 text-gray-400">{u.createdAt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
  );
}
