import Link from "next/link";

export default function NotFoundPage() {
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: "720px" }}>
        <div className="card" style={{ padding: "1.8rem" }}>
          <div className="stack">
            <span className="eyebrow">Not found</span>
            <h1 className="display" style={{ margin: 0, fontSize: "clamp(2.2rem, 6vw, 4.4rem)" }}>
              We couldn&apos;t find that page.
            </h1>
            <p className="muted" style={{ margin: 0 }}>
              The page may have moved, or the order number may be invalid.
            </p>
            <div style={{ display: "flex", gap: "0.8rem", flexWrap: "wrap" }}>
              <Link href="/" className="button">
                Back home
              </Link>
              <Link href="/products" className="button-secondary">
                View products
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
