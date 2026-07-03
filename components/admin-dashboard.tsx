"use client";

import { useState } from "react";
import { formatCurrency } from "@/lib/currency";
import { AdminSettingsFormState } from "@/lib/types";

type AdminVariant = {
  id?: string;
  sizeLabel: string;
  priceCents: number;
  active: boolean;
  sortOrder: number;
};

type AdminProduct = {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string | null;
  active: boolean;
  variants: AdminVariant[];
};

type AdminOrder = {
  id: string;
  orderNumber: string;
  fulfillmentMethod: "DELIVERY" | "PICKUP";
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  deliveryNotes: string | null;
  deliveryDate: string;
  deliveryWindowStart: string;
  deliveryWindowEnd: string;
  deliveryFeeCents: number;
  subtotalCents: number;
  totalCents: number;
  status: "NEW" | "CONFIRMED" | "OUT_FOR_DELIVERY" | "DELIVERED" | "CANCELLED";
  items: Array<{
    id: string;
    productNameSnapshot: string;
    sizeLabelSnapshot: string;
    quantity: number;
    lineTotalCents: number;
  }>;
};

type EditableProduct = {
  id?: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  active: boolean;
  variants: AdminVariant[];
};

const defaultProduct: EditableProduct = {
  name: "",
  slug: "",
  description: "",
  image: "",
  active: true,
  variants: [{ id: undefined, sizeLabel: "120ml", priceCents: 0, active: true, sortOrder: 1 }]
};

const weekdayOptions = [
  { value: 0, label: "Sun" },
  { value: 1, label: "Mon" },
  { value: 2, label: "Tue" },
  { value: 3, label: "Wed" },
  { value: 4, label: "Thu" },
  { value: 5, label: "Fri" },
  { value: 6, label: "Sat" }
];

export function AdminDashboard({
  initialProducts,
  initialSettings,
  initialOrders
}: {
  initialProducts: AdminProduct[];
  initialSettings: AdminSettingsFormState;
  initialOrders: AdminOrder[];
}) {
  const [products, setProducts] = useState(initialProducts);
  const [settings, setSettings] = useState(initialSettings);
  const [orders, setOrders] = useState(initialOrders);
  const [editingProduct, setEditingProduct] = useState<EditableProduct | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const totals = {
    activeProducts: products.filter((product) => product.active).length,
    pendingOrders: orders.filter((order) => order.status === "NEW" || order.status === "CONFIRMED").length
  };

  async function saveProduct() {
    if (!editingProduct) {
      return;
    }

    setError(null);
    setMessage(null);

    const response = await fetch("/api/admin/products", {
      method: editingProduct.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingProduct)
    });

    const data = (await response.json()) as { product?: AdminProduct; products?: AdminProduct[]; error?: string };

    if (!response.ok) {
      setError(data.error ?? "Could not save product.");
      return;
    }

    setProducts(data.products ?? products);
    setMessage("Product saved.");
    setEditingProduct(null);
  }

  async function saveSettings() {
    setError(null);
    setMessage(null);

    const response = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings)
    });

    const data = (await response.json()) as { settings?: AdminSettingsFormState; error?: string };

    if (!response.ok || !data.settings) {
      setError(data.error ?? "Could not save settings.");
      return;
    }

    setSettings(data.settings);
    setMessage("Business settings saved.");
  }

  async function updateStatus(id: string, status: AdminOrder["status"]) {
    setError(null);

    const response = await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });

    const data = (await response.json()) as { order?: AdminOrder; error?: string };

    if (!response.ok || !data.order) {
      setError(data.error ?? "Could not update order.");
      return;
    }

    setOrders((current) => current.map((order) => (order.id === id ? data.order! : order)));
    setMessage(`Order ${data.order.orderNumber} updated.`);
  }

  return (
    <div className="stack">
      <section className="cards-grid">
        <div className="card" style={{ padding: "1.2rem" }}>
          <div className="muted">Active products</div>
          <strong style={{ fontSize: "2rem" }}>{totals.activeProducts}</strong>
        </div>
        <div className="card" style={{ padding: "1.2rem" }}>
          <div className="muted">Orders to process</div>
          <strong style={{ fontSize: "2rem" }}>{totals.pendingOrders}</strong>
        </div>
        <div className="card" style={{ padding: "1.2rem" }}>
          <div className="muted">Delivery fee</div>
          <strong style={{ fontSize: "2rem" }}>{formatCurrency(settings.deliveryFeeCents)}</strong>
        </div>
      </section>

      {message ? <div className="pill">{message}</div> : null}
      {error ? <div className="alert">{error}</div> : null}

      <section className="checkout-grid">
        <div className="stack">
          <div className="card" style={{ padding: "1.5rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", alignItems: "center" }}>
              <div className="stack" style={{ gap: "0.35rem" }}>
                <h2 style={{ margin: 0 }}>Products</h2>
                <span className="muted">Manage oils, sizes, pricing, and availability.</span>
              </div>
              <button className="button" type="button" onClick={() => setEditingProduct(defaultProduct)}>
                Add product
              </button>
            </div>
            <div className="stack" style={{ marginTop: "1rem" }}>
              {products.map((product) => (
                <article
                  key={product.id}
                  style={{
                    border: "1px solid rgba(61,39,27,0.12)",
                    borderRadius: "18px",
                    padding: "1rem",
                    display: "grid",
                    gap: "0.75rem"
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", alignItems: "start" }}>
                    <div className="stack" style={{ gap: "0.25rem" }}>
                      <strong>{product.name}</strong>
                      <span className="muted">/{product.slug}</span>
                    </div>
                    <button
                      className="button-ghost"
                      type="button"
                      onClick={() =>
                        setEditingProduct({
                          id: product.id,
                          name: product.name,
                          slug: product.slug,
                          description: product.description,
                          image: product.image ?? "",
                          active: product.active,
                          variants: product.variants.map((variant) => ({ ...variant }))
                        })
                      }
                    >
                      Edit
                    </button>
                  </div>
                  <span className="muted">{product.description}</span>
                  <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
                    {product.variants.map((variant) => (
                      <span key={variant.sizeLabel} className={variant.active ? "pill" : "eyebrow"}>
                        {variant.sizeLabel} • {formatCurrency(variant.priceCents)}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding: "1.5rem" }}>
            <div className="stack" style={{ gap: "0.45rem", marginBottom: "1rem" }}>
              <h2 style={{ margin: 0 }}>Orders</h2>
              <span className="muted">Update status as new requests are processed.</span>
            </div>
            <div className="stack">
              {orders.map((order) => (
                <article
                  key={order.id}
                  style={{
                    padding: "1rem",
                    borderRadius: "18px",
                    background: "rgba(255,255,255,0.66)",
                    display: "grid",
                    gap: "0.75rem"
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
                    <div className="stack" style={{ gap: "0.15rem" }}>
                      <strong>{order.orderNumber}</strong>
                      <span className="muted">{order.customerName} • {order.customerPhone} • {order.fulfillmentMethod.toLowerCase()}</span>
                    </div>
                    <span className="pill">{order.status.replaceAll("_", " ")}</span>
                  </div>
                  <div className="muted">
                    {order.deliveryDate} • {order.deliveryWindowStart} - {order.deliveryWindowEnd}
                  </div>
                  <div className="muted">
                    {order.addressLine1}, {order.city}
                  </div>
                  <div className="muted">
                    {order.items.map((item) => `${item.productNameSnapshot} (${item.sizeLabelSnapshot}) x${item.quantity}`).join(", ")}
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", alignItems: "center", flexWrap: "wrap" }}>
                    <strong>{formatCurrency(order.totalCents)}</strong>
                    <select
                      value={order.status}
                      onChange={(event) => updateStatus(order.id, event.target.value as AdminOrder["status"])}
                      style={{ minWidth: "220px" }}
                    >
                      <option value="NEW">New</option>
                      <option value="CONFIRMED">Confirmed</option>
                      <option value="OUT_FOR_DELIVERY">Out for delivery</option>
                      <option value="DELIVERED">Delivered</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>

        <div className="stack">
          <div className="card" style={{ padding: "1.5rem" }}>
            <div className="stack" style={{ gap: "0.45rem", marginBottom: "1rem" }}>
              <h2 style={{ margin: 0 }}>Business settings</h2>
              <span className="muted">Control delivery pricing, windows, contact info, and service-area notice.</span>
            </div>

            <div className="stack">
              <div className="field">
                <label htmlFor="businessName">Business name</label>
                <input
                  id="businessName"
                  value={settings.businessName}
                  onChange={(event) => setSettings({ ...settings, businessName: event.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="businessEmail">Business email</label>
                <input
                  id="businessEmail"
                  type="email"
                  value={settings.businessEmail}
                  onChange={(event) => setSettings({ ...settings, businessEmail: event.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="businessPhone">Business phone</label>
                <input
                  id="businessPhone"
                  value={settings.businessPhone}
                  onChange={(event) => setSettings({ ...settings, businessPhone: event.target.value })}
                />
              </div>
              <div className="three-up-grid">
                <div className="field">
                  <label htmlFor="deliveryFeeCents">Delivery fee (cents)</label>
                  <input
                    id="deliveryFeeCents"
                    type="number"
                    value={settings.deliveryFeeCents}
                    onChange={(event) =>
                      setSettings({ ...settings, deliveryFeeCents: Number(event.target.value) })
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="deliveryStartHour">Start hour</label>
                  <input
                    id="deliveryStartHour"
                    type="number"
                    min={0}
                    max={22}
                    value={settings.deliveryStartHour}
                    onChange={(event) =>
                      setSettings({ ...settings, deliveryStartHour: Number(event.target.value) })
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="deliveryEndHour">End hour</label>
                  <input
                    id="deliveryEndHour"
                    type="number"
                    min={2}
                    max={24}
                    value={settings.deliveryEndHour}
                    onChange={(event) =>
                      setSettings({ ...settings, deliveryEndHour: Number(event.target.value) })
                    }
                  />
                </div>
              </div>
              <div className="field">
                <label>Delivery days</label>
                <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
                  {weekdayOptions.map((option) => (
                    <label key={option.value} className="button-ghost" style={{ minHeight: "unset" }}>
                      <input
                        type="checkbox"
                        checked={settings.activeWeekdays.includes(option.value)}
                        onChange={(event) => {
                          setSettings({
                            ...settings,
                            activeWeekdays: event.target.checked
                              ? [...settings.activeWeekdays, option.value].sort()
                              : settings.activeWeekdays.filter((value) => value !== option.value)
                          });
                        }}
                      />{" "}
                      {option.label}
                    </label>
                  ))}
                </div>
              </div>
              <div className="field">
                <label htmlFor="serviceAreaNotice">Service-area notice</label>
                <textarea
                  id="serviceAreaNotice"
                  value={settings.serviceAreaNotice}
                  onChange={(event) => setSettings({ ...settings, serviceAreaNotice: event.target.value })}
                />
              </div>
              <button className="button" type="button" onClick={saveSettings}>
                Save settings
              </button>
            </div>
          </div>

          {editingProduct ? (
            <div className="card" style={{ padding: "1.5rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", alignItems: "center" }}>
                <h2 style={{ margin: 0 }}>{editingProduct.id ? "Edit product" : "New product"}</h2>
                <button className="button-ghost" type="button" onClick={() => setEditingProduct(null)}>
                  Close
                </button>
              </div>
              <div className="stack" style={{ marginTop: "1rem" }}>
                <div className="field">
                  <label>Name</label>
                  <input
                    value={editingProduct.name}
                    onChange={(event) =>
                      setEditingProduct({ ...editingProduct, name: event.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label>Slug</label>
                  <input
                    value={editingProduct.slug}
                    onChange={(event) =>
                      setEditingProduct({ ...editingProduct, slug: event.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label>Description</label>
                  <textarea
                    value={editingProduct.description}
                    onChange={(event) =>
                      setEditingProduct({ ...editingProduct, description: event.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label>Image URL</label>
                  <input
                    value={editingProduct.image}
                    onChange={(event) =>
                      setEditingProduct({ ...editingProduct, image: event.target.value })
                    }
                  />
                </div>
                <label className="button-ghost" style={{ minHeight: "unset", justifyContent: "start" }}>
                  <input
                    type="checkbox"
                    checked={editingProduct.active}
                    onChange={(event) =>
                      setEditingProduct({ ...editingProduct, active: event.target.checked })
                    }
                  />{" "}
                  Product is active
                </label>

                <div className="stack">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <strong>Sizes and prices</strong>
                    <button
                      className="button-secondary"
                      type="button"
                      onClick={() =>
                        setEditingProduct({
                          ...editingProduct,
                          variants: [
                            ...editingProduct.variants,
                            {
                              sizeLabel: "",
                              priceCents: 0,
                              active: true,
                              sortOrder: editingProduct.variants.length + 1
                            }
                          ]
                        })
                      }
                    >
                      Add size
                    </button>
                  </div>

                  {editingProduct.variants.map((variant, index) => (
                    <div key={`${variant.id ?? "new"}-${index}`} className="variant-grid">
                      <input
                        placeholder="250ml"
                        value={variant.sizeLabel}
                        onChange={(event) => {
                          const next = [...editingProduct.variants];
                          next[index] = { ...variant, sizeLabel: event.target.value };
                          setEditingProduct({ ...editingProduct, variants: next });
                        }}
                      />
                      <input
                        type="number"
                        placeholder="8200"
                        value={variant.priceCents}
                        onChange={(event) => {
                          const next = [...editingProduct.variants];
                          next[index] = { ...variant, priceCents: Number(event.target.value) };
                          setEditingProduct({ ...editingProduct, variants: next });
                        }}
                      />
                      <label className="button-ghost" style={{ minHeight: "unset" }}>
                        <input
                          type="checkbox"
                          checked={variant.active}
                          onChange={(event) => {
                            const next = [...editingProduct.variants];
                            next[index] = { ...variant, active: event.target.checked };
                            setEditingProduct({ ...editingProduct, variants: next });
                          }}
                        />{" "}
                        Active
                      </label>
                      <button
                        className="button-ghost"
                        type="button"
                        onClick={() =>
                          setEditingProduct({
                            ...editingProduct,
                            variants: editingProduct.variants.filter((_, currentIndex) => currentIndex !== index)
                          })
                        }
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>

                <button className="button" type="button" onClick={saveProduct}>
                  Save product
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
