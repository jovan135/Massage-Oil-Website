import { ProductCard } from "@/components/product-card";
import { getCatalogProducts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const products = await getCatalogProducts();

  return (
    <section className="section">
      <div className="container stack">
        <div className="stack" style={{ gap: "0.4rem" }}>
          <span className="eyebrow">Catalog</span>
          <h1 className="display" style={{ margin: 0, fontSize: "clamp(2.8rem, 7vw, 5.5rem)" }}>
            Choose the blend and size that fits your clients.
          </h1>
          <p className="muted" style={{ margin: 0, maxWidth: "58ch" }}>
            Every product lists its available sizes and current pricing so customers can order with confidence.
          </p>
        </div>
        <div className="cards-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
