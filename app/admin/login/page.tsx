import { AdminLoginForm } from "@/components/admin-login-form";

export default function AdminLoginPage() {
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: "520px" }}>
        <div className="card" style={{ padding: "1.6rem" }}>
          <div className="stack">
            <span className="eyebrow">Admin login</span>
            <h1 className="display" style={{ margin: 0, fontSize: "clamp(2.2rem, 6vw, 4rem)" }}>
              Sign in to manage orders and products.
            </h1>
            <AdminLoginForm />
          </div>
        </div>
      </div>
    </section>
  );
}
