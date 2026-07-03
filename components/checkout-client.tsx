"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/cart-provider";
import { formatCurrency } from "@/lib/currency";
import { DeliverySlot } from "@/lib/delivery";

type CheckoutClientProps = {
  deliverySlots: DeliverySlot[];
  deliveryFeeCents: number;
  serviceAreaNotice: string;
  businessPhone: string;
  businessEmail: string;
};

export function CheckoutClient({
  deliverySlots,
  deliveryFeeCents,
  serviceAreaNotice,
  businessPhone,
  businessEmail
}: CheckoutClientProps) {
  const router = useRouter();
  const { items, subtotalCents, updateQuantity, removeItem, clearCart } = useCart();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [fulfillmentMethod, setFulfillmentMethod] = useState<"DELIVERY" | "PICKUP">("DELIVERY");
  const [selectedSlot, setSelectedSlot] = useState(deliverySlots[0]?.label ?? "");
  const hasDeliverySlots = deliverySlots.length > 0;

  const groupedSlots = deliverySlots.reduce<Record<string, DeliverySlot[]>>((accumulator, slot) => {
    accumulator[slot.date] = accumulator[slot.date] ? [...accumulator[slot.date], slot] : [slot];
    return accumulator;
  }, {});

  const appliedDeliveryFeeCents = fulfillmentMethod === "DELIVERY" ? deliveryFeeCents : 0;
  const totalCents = subtotalCents + appliedDeliveryFeeCents;

  async function onSubmit(formData: FormData) {
    setError(null);

    const slot = deliverySlots.find((entry) => entry.label === selectedSlot);

    if (!slot) {
      setError("Please select a delivery window.");
      return;
    }

    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    const payload = {
      fulfillmentMethod,
      customerName: String(formData.get("customerName") ?? ""),
      customerPhone: String(formData.get("customerPhone") ?? ""),
      customerEmail: String(formData.get("customerEmail") ?? ""),
      addressLine1: String(formData.get("addressLine1") ?? ""),
      addressLine2: String(formData.get("addressLine2") ?? ""),
      city: String(formData.get("city") ?? ""),
      deliveryNotes: String(formData.get("deliveryNotes") ?? ""),
      deliveryDate: slot.date,
      deliveryWindowStart: slot.start,
      items: items.map((item) => ({
        productId: item.productId,
        variantId: item.variantId,
        quantity: item.quantity
      }))
    };

    startTransition(async () => {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = (await response.json()) as { error?: string; orderNumber?: string };

      if (!response.ok || !data.orderNumber) {
        setError(data.error ?? "We could not submit your order. Please try again.");
        return;
      }

      clearCart();
      router.push(`/order/${data.orderNumber}`);
    });
  }

  return (
    <div className="checkout-grid">
      <section className="card" style={{ padding: "1.5rem" }}>
        <div className="stack" style={{ marginBottom: "1.25rem" }}>
          <span className="eyebrow">Checkout</span>
          <h1 className="display" style={{ margin: 0, fontSize: "clamp(2.2rem, 6vw, 4.3rem)" }}>
            Confirm your order.
          </h1>
          <p className="muted" style={{ margin: 0 }}>
            Choose pickup or delivery, then select a time window at least 24 hours ahead. Payment is collected when your order is handed over.
          </p>
        </div>

        {error ? <div className="alert" style={{ marginBottom: "1rem" }}>{error}</div> : null}
        {!hasDeliverySlots ? (
          <div className="alert" style={{ marginBottom: "1rem" }}>
            There are no valid delivery windows available right now. Please adjust business delivery hours in admin or try again later.
          </div>
        ) : null}

        <form
          action={onSubmit}
          className="stack"
          style={{ gap: "1rem" }}
        >
          <div className="field">
            <label htmlFor="fulfillmentMethod">Order type</label>
            <select
              id="fulfillmentMethod"
              value={fulfillmentMethod}
              onChange={(event) => setFulfillmentMethod(event.target.value as "DELIVERY" | "PICKUP")}
            >
              <option value="DELIVERY">Delivery</option>
              <option value="PICKUP">Pickup</option>
            </select>
          </div>

          <div className="two-up-grid">
            <div className="field">
              <label htmlFor="customerName">Full name</label>
              <input id="customerName" name="customerName" required />
            </div>
            <div className="field">
              <label htmlFor="customerPhone">Phone</label>
              <input id="customerPhone" name="customerPhone" required />
            </div>
          </div>

          <div className="two-up-grid">
            <div className="field">
              <label htmlFor="customerEmail">Email</label>
              <input id="customerEmail" name="customerEmail" type="email" />
            </div>
            {fulfillmentMethod === "DELIVERY" ? (
              <div className="field">
                <label htmlFor="city">Town / city</label>
                <input id="city" name="city" required />
              </div>
            ) : (
              <div className="card" style={{ padding: "1rem", boxShadow: "none" }}>
                <strong>Pickup</strong>
                <div className="muted">No delivery address is needed for pickup orders.</div>
              </div>
            )}
          </div>

          {fulfillmentMethod === "DELIVERY" ? (
            <>
              <div className="field">
                <label htmlFor="addressLine1">Address line 1</label>
                <input id="addressLine1" name="addressLine1" required />
              </div>

              <div className="field">
                <label htmlFor="addressLine2">Address line 2</label>
                <input id="addressLine2" name="addressLine2" />
              </div>
            </>
          ) : null}

          <div className="field">
            <label htmlFor="slot">Preferred {fulfillmentMethod === "DELIVERY" ? "delivery" : "pickup"} window</label>
            <select
              id="slot"
              value={selectedSlot}
              disabled={!hasDeliverySlots}
              onChange={(event) => setSelectedSlot(event.target.value)}
            >
              {Object.entries(groupedSlots).map(([date, slots]) => (
                <optgroup key={date} label={date}>
                  {slots.map((slot) => (
                    <option key={slot.label} value={slot.label}>
                      {slot.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="deliveryNotes">{fulfillmentMethod === "DELIVERY" ? "Delivery notes" : "Pickup notes"}</label>
            <textarea
              id="deliveryNotes"
              name="deliveryNotes"
              placeholder={
                fulfillmentMethod === "DELIVERY"
                  ? "Gate code, landmark, or special instructions."
                  : "Anything you want us to know before pickup."
              }
            />
          </div>

          <button className="button" type="submit" disabled={isPending || items.length === 0 || !hasDeliverySlots}>
            {isPending ? "Submitting..." : "Confirm order"}
          </button>
        </form>
      </section>

      <aside className="stack">
        <section className="card" style={{ padding: "1.3rem" }}>
          <div className="stack">
            <h2 style={{ margin: 0 }}>Your order</h2>
            {items.length === 0 ? <p className="muted" style={{ margin: 0 }}>Your cart is empty.</p> : null}
            {items.map((item) => (
              <div
                key={item.variantId}
                style={{
                  display: "grid",
                  gap: "0.5rem",
                  padding: "1rem",
                  borderRadius: "16px",
                  background: "rgba(255,255,255,0.62)"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem" }}>
                  <div>
                    <strong>{item.name}</strong>
                    <div className="muted">{item.sizeLabel}</div>
                  </div>
                  <strong>{formatCurrency(item.unitPriceCents * item.quantity)}</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", alignItems: "center" }}>
                  <label className="muted" htmlFor={`qty-${item.variantId}`}>
                    Quantity
                  </label>
                  <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                    <input
                      id={`qty-${item.variantId}`}
                      type="number"
                      min={1}
                      max={24}
                      value={item.quantity}
                      onChange={(event) => updateQuantity(item.variantId, Number(event.target.value))}
                      style={{ width: "82px" }}
                    />
                    <button className="button-ghost" type="button" onClick={() => removeItem(item.variantId)}>
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
            <div className="stack" style={{ gap: "0.35rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span className="muted">Subtotal</span>
                <strong>{formatCurrency(subtotalCents)}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span className="muted">{fulfillmentMethod === "DELIVERY" ? "Delivery" : "Pickup"}</span>
                <strong>{fulfillmentMethod === "DELIVERY" ? formatCurrency(appliedDeliveryFeeCents) : "Free"}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "1.1rem" }}>
                <span>Total</span>
                <strong>{formatCurrency(totalCents)}</strong>
              </div>
            </div>
          </div>
        </section>

        <section className="card" style={{ padding: "1.3rem" }}>
          <div className="stack">
            <span className="pill">Need-to-know</span>
            <p className="muted" style={{ margin: 0 }}>
              {fulfillmentMethod === "DELIVERY"
                ? serviceAreaNotice
                : "Pickup orders are collected during the selected pickup window and have no delivery fee."}
            </p>
            <p className="muted" style={{ margin: 0 }}>
              Need help before ordering? Contact us at {businessPhone} or {businessEmail}.
            </p>
          </div>
        </section>
      </aside>
    </div>
  );
}
