import Link from "next/link";
import { CartButton } from "@/components/cart-button";

const links = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/checkout", label: "Checkout" },
  { href: "/admin", label: "Admin" }
];

export function SiteHeader() {
  return (
    <header className="container" style={{ paddingTop: "1rem" }}>
      <div
        className="card"
        style={{
          padding: "1rem 1.2rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1rem",
          flexWrap: "wrap"
        }}
      >
        <Link href="/" style={{ display: "grid", gap: "0.15rem" }}>
          <span className="eyebrow">Lush Flow Oils</span>
          <span style={{ fontWeight: 700 }}>Massage oil delivery, made easy.</span>
        </Link>
        <nav style={{ display: "flex", gap: "0.7rem", flexWrap: "wrap", alignItems: "center" }}>
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="button-ghost">
              {link.label}
            </Link>
          ))}
          <CartButton />
        </nav>
      </div>
    </header>
  );
}
