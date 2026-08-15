import Link from "next/link";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.email) redirect("/auth/signin");

  const currentUser = await db.user.findUnique({ where: { email: session.user.email } });
  if (!currentUser?.isAdmin) redirect("/auth/signin");

  const [users, shops] = await Promise.all([
    db.user.findMany({ orderBy: { createdAt: "desc" }, select: { id: true, name: true, email: true, isAdmin: true, isCreator: true, createdAt: true } }),
    db.shop.findMany({ orderBy: { createdAt: "desc" }, include: { user: { select: { name: true, email: true } }, items: { select: { id: true, price: true, stock: true } } } }),
  ]);

  const totalItems = shops.reduce((sum, s) => sum + s.items.length, 0);
  const totalStock = shops.reduce((sum, s) => sum + s.items.reduce((a, i) => a + i.stock, 0), 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <aside className="fixed inset-y-0 left-0 w-56 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-100">
          <span className="text-xl font-bold text-gray-900">Planko Admin</span>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          <Link href="/dashboard" className="flex items-center gap-3 px-3 py-2 rounded-lg bg-gray-100 text-sm font-medium text-gray-900">Dashboard</Link>
          <Link href="/users" className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-500 hover:bg-gray-50 transition">Users</Link>
        </nav>
        <div className="p-4 border-t border-gray-100">
          <Link href="/auth/signin" className="text-sm text-gray-400 hover:text-gray-600">Sign out</Link>
        </div>
      </aside>

      <div className="ml-56 flex flex-col min-h-screen">
        <header className="flex items-center justify-between px-8 py-4 bg-white border-b border-gray-200">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-xs text-gray-400">Full platform overview</p>
          </div>
          <span className="text-sm text-gray-500">{currentUser.email}</span>
        </header>

        <main className="p-8 space-y-8">
          <div className="grid grid-cols-4 gap-4">
            {[
              { label: "Total Users", value: users.length },
              { label: "Total Shops", value: shops.length },
              { label: "Total Listings", value: totalItems },
              { label: "Total Stock", value: totalStock },
            ].map((s) => (
              <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-6">
                <p className="text-sm text-gray-500">{s.label}</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{s.value}</p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-xl border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-100">
              <h2 className="text-base font-semibold text-gray-900">All Shops</h2>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-left text-xs text-gray-400 uppercase tracking-wide">
                  <th className="px-6 py-3 font-medium">Shop</th>
                  <th className="px-6 py-3 font-medium">Owner</th>
                  <th className="px-6 py-3 font-medium">Listings</th>
                  <th className="px-6 py-3 font-medium">Stock</th>
                  <th className="px-6 py-3 font-medium">Avg Price</th>
                  <th className="px-6 py-3 font-medium">Created</th>
                </tr>
              </thead>
              <tbody>
                {shops.length === 0 ? (
                  <tr><td colSpan={6} className="px-6 py-6 text-center text-gray-400">No shops yet.</td></tr>
                ) : shops.map((shop) => {
                  const avgPrice = shop.items.length ? shop.items.reduce((a, i) => a + i.price, 0) / shop.items.length : 0;
                  return (
                    <tr key={shop.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition">
                      <td className="px-6 py-3">
                        <p className="font-medium text-gray-900">{shop.name}</p>
                        {shop.description && <p className="text-xs text-gray-400 truncate max-w-xs">{shop.description}</p>}
                      </td>
                      <td className="px-6 py-3">
                        <p className="text-gray-700">{shop.user.name ?? "—"}</p>
                        <p className="text-xs text-gray-400">{shop.user.email}</p>
                      </td>
                      <td className="px-6 py-3 text-gray-700">{shop.items.length}</td>
                      <td className="px-6 py-3 text-gray-700">{shop.items.reduce((a, i) => a + i.stock, 0)}</td>
                      <td className="px-6 py-3 text-gray-700">{shop.items.length ? `$${avgPrice.toFixed(2)}` : "—"}</td>
                      <td className="px-6 py-3 text-gray-400">{shop.createdAt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</td>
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
