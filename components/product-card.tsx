"use client";

import { useEffect, useState } from "react";
import { formatCurrency } from "@/lib/currency";
import { CatalogProduct } from "@/lib/types";
import { useCart } from "@/components/cart-provider";

export function ProductCard({ product }: { product: CatalogProduct }) {
  const { addItem } = useCart();
  const [variantId, setVariantId] = useState(product.variants[0]?.id ?? "");
  const [addedMessage, setAddedMessage] = useState("");

  const selectedVariant = product.variants.find((variant) => variant.id === variantId) ?? product.variants[0];

  useEffect(() => {
    if (!addedMessage) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setAddedMessage("");
    }, 2200);

    return () => window.clearTimeout(timeoutId);
  }, [addedMessage]);

  return (
    <article className="card" style={{ overflow: "hidden", display: "grid" }}>
      <div style={{ aspectRatio: "5 / 4", background: "#ead7bf" }}>
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : null}
      </div>
      <div className="stack" style={{ padding: "1.2rem" }}>
        <div className="stack" style={{ gap: "0.45rem" }}>
          <h3 style={{ margin: 0, fontSize: "1.35rem" }}>{product.name}</h3>
          <p className="muted" style={{ margin: 0 }}>
            {product.description}
          </p>
        </div>
        <div className="field">
          <label htmlFor={`variant-${product.id}`}>Choose a size</label>
          <select
            id={`variant-${product.id}`}
            value={variantId}
            onChange={(event) => setVariantId(event.target.value)}
          >
            {product.variants.map((variant) => (
              <option key={variant.id} value={variant.id}>
                {variant.sizeLabel} • {formatCurrency(variant.priceCents)}
              </option>
            ))}
          </select>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", alignItems: "center" }}>
          <strong style={{ fontSize: "1.1rem" }}>
            {selectedVariant ? formatCurrency(selectedVariant.priceCents) : "Unavailable"}
          </strong>
          <button
            className={addedMessage ? "button-secondary" : "button"}
            type="button"
            disabled={!selectedVariant}
            onClick={() => {
              if (!selectedVariant) {
                return;
              }

              addItem({
                productId: product.id,
                variantId: selectedVariant.id,
                name: product.name,
                sizeLabel: selectedVariant.sizeLabel,
                unitPriceCents: selectedVariant.priceCents,
                quantity: 1
              });

              setAddedMessage(`${selectedVariant.sizeLabel} added to your cart.`);
            }}
          >
            {addedMessage ? "Added" : "Add to order"}
          </button>
        </div>
        <p
          className={`cart-feedback ${addedMessage ? "is-visible" : ""}`}
          aria-live="polite"
          style={{ margin: 0 }}
        >
          {addedMessage || "Item added to your cart."}
        </p>
      </div>
    </article>
  );
}
