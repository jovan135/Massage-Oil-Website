import Link from "next/link";
import { getCatalogProducts, getBusinessSettingsDTO } from "@/lib/catalog";
import { formatCurrency } from "@/lib/currency";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, settings] = await Promise.all([getCatalogProducts(), getBusinessSettingsDTO()]);
  const featured = products.slice(0, 3);

  return (
    <>
      <section className="section">
        <div className="container">
          <div className="hero-grid">
            <div className="stack" style={{ gap: "1.25rem" }}>
              <span className="eyebrow">Next-day massage oil delivery</span>
              <h1 className="display" style={{ margin: 0, fontSize: "clamp(3.4rem, 8vw, 6.7rem)" }}>
                Premium oils for therapists, spas, and self-care rituals.
              </h1>
              <p className="muted" style={{ margin: 0, fontSize: "1.12rem", maxWidth: "62ch" }}>
                Browse curated blends, choose the right size for your treatment room or home routine, and book a delivery window at least 24 hours in advance.
              </p>
              <div style={{ display: "flex", gap: "0.8rem", flexWrap: "wrap" }}>
                <Link href="/products" className="button">
                  Shop oils
                </Link>
                <Link href="/checkout" className="button-secondary">
                  View checkout
                </Link>
              </div>
              <div style={{ display: "flex", gap: "0.8rem", flexWrap: "wrap" }}>
                <span className="pill">Flat delivery fee: {formatCurrency(settings.deliveryFeeCents)}</span>
                <span className="pill">Pay on delivery</span>
                <span className="pill">2-hour delivery windows</span>
              </div>
            </div>

            <div
              className="card"
              style={{
                padding: "1.3rem",
                display: "grid",
                gap: "1rem",
                transform: "rotate(-1.5deg)"
              }}
            >
              <img
                src="https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=1200&q=80"
                alt="Massage oil bottles arranged on a spa table"
                style={{ borderRadius: "24px", aspectRatio: "4 / 5", objectFit: "cover" }}
              />
              <div className="stack" style={{ gap: "0.45rem" }}>
                <strong>{settings.businessName}</strong>
                <p className="muted" style={{ margin: 0 }}>
                  {settings.serviceAreaNotice}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          <div className="cards-grid">
            {[
              "Fast reorders for therapy rooms and spas",
              "Transparent size-based pricing in TTD",
              "Delivery windows never less than 24 hours"
            ].map((item) => (
              <div key={item} className="card" style={{ padding: "1.3rem" }}>
                <strong>{item}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", alignItems: "end", marginBottom: "1.25rem", flexWrap: "wrap" }}>
            <div className="stack" style={{ gap: "0.35rem" }}>
              <span className="eyebrow">Featured blends</span>
              <h2 className="display" style={{ margin: 0, fontSize: "clamp(2rem, 5vw, 4rem)" }}>
                Built for real treatment sessions.
              </h2>
            </div>
            <Link href="/products" className="button-secondary">
              Browse full catalog
            </Link>
          </div>
          <div className="cards-grid">
            {featured.map((product) => (
              <div key={product.id} className="card" style={{ overflow: "hidden" }}>
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    style={{ aspectRatio: "4 / 3", objectFit: "cover" }}
                  />
                ) : null}
                <div className="stack" style={{ padding: "1.2rem" }}>
                  <strong>{product.name}</strong>
                  <span className="muted">{product.description}</span>
                  <span className="pill">
                    From {formatCurrency(product.variants[0]?.priceCents ?? 0)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
