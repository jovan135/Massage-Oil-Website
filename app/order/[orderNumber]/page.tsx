import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrderConfirmation } from "@/lib/orders";
import { formatCurrency } from "@/lib/currency";

export const dynamic = "force-dynamic";

export default async function OrderConfirmationPage({
  params
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const order = await getOrderConfirmation(orderNumber);

  if (!order) {
    notFound();
  }

  return (
    <section className="section">
      <div className="container">
        <div className="card" style={{ padding: "1.8rem", maxWidth: "860px", margin: "0 auto" }}>
          <div className="stack">
            <span className="eyebrow">Order confirmed</span>
            <h1 className="display" style={{ margin: 0, fontSize: "clamp(2.4rem, 6vw, 4.8rem)" }}>
              Thank you, {order.customerName}.
            </h1>
            <p className="muted" style={{ margin: 0 }}>
              Your order <strong>{order.orderNumber}</strong> has been received. Please have payment ready on {order.fulfillmentMethod === "DELIVERY" ? "delivery" : "pickup"}.
            </p>
            <div className="two-up-grid">
              <div className="card" style={{ padding: "1rem", boxShadow: "none" }}>
                <strong>{order.fulfillmentMethod === "DELIVERY" ? "Delivery window" : "Pickup window"}</strong>
                <div className="muted">{order.deliveryDate}</div>
                <div className="muted">{order.deliveryWindowLabel}</div>
              </div>
              <div className="card" style={{ padding: "1rem", boxShadow: "none" }}>
                <strong>Payment</strong>
                <div className="muted">{order.paymentLabel}</div>
                <div className="muted">Please pay when your order is handed over.</div>
              </div>
            </div>

            <div className="stack">
              {order.items.map((item) => (
                <div
                  key={`${item.productName}-${item.sizeLabel}`}
                  style={{ display: "flex", justifyContent: "space-between", gap: "1rem" }}
                >
                  <span>
                    {item.productName} ({item.sizeLabel}) x{item.quantity}
                  </span>
                  <strong>{formatCurrency(item.lineTotalCents)}</strong>
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem" }}>
                <span className="muted">Subtotal</span>
                <strong>{formatCurrency(order.subtotalCents)}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem" }}>
                <span className="muted">{order.fulfillmentMethod === "DELIVERY" ? "Delivery fee" : "Pickup"}</span>
                <strong>{formatCurrency(order.deliveryFeeCents)}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", fontSize: "1.12rem" }}>
                <span>Total due on delivery</span>
                <strong>{formatCurrency(order.totalCents)}</strong>
              </div>
            </div>

            <div className="alert">{order.serviceAreaNotice}</div>

            <div style={{ display: "flex", gap: "0.8rem", flexWrap: "wrap" }}>
              <Link href="/products" className="button">
                Continue shopping
              </Link>
              <Link href="/" className="button-secondary">
                Back to home
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
