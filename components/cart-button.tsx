"use client";

import Link from "next/link";
import { useCart } from "@/components/cart-provider";

export function CartButton() {
  const { itemCount } = useCart();

  return (
    <Link href="/checkout" className="button">
      Cart <span aria-live="polite">{itemCount}</span>
    </Link>
  );
}
