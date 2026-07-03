import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin-dashboard";
import { isAdminAuthenticated } from "@/lib/auth";
import { getAdminOrders } from "@/lib/orders";
import { getAdminProducts, getBusinessSettingsDTO } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();

  if (!authenticated) {
    redirect("/admin/login");
  }

  const [products, settings, orders] = await Promise.all([
    getAdminProducts(),
    getBusinessSettingsDTO(),
    getAdminOrders()
  ]);

  return (
    <section className="section">
      <div className="container stack">
        <div className="stack" style={{ gap: "0.35rem" }}>
          <span className="eyebrow">Admin</span>
          <h1 className="display" style={{ margin: 0, fontSize: "clamp(2.5rem, 7vw, 5rem)" }}>
            Store operations.
          </h1>
        </div>
        <AdminDashboard initialProducts={products} initialSettings={settings} initialOrders={orders} />
      </div>
    </section>
  );
}
