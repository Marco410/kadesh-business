import type { ElementType, ReactNode } from "react";

export type KadeshProduct = "negocios" | "pet" | "food" | "pos";

/**
 * Root of a page on brand v2: sets the canvas, body font and the product accent
 * (`data-product`), which every component in `kadesh/components/brand` reads.
 * `pos` has no accent yet and falls back to the Negocios orange (see DESIGN.md).
 */
export default function BrandScope({
  product = "negocios",
  as: Tag = "div",
  className = "",
  children,
}: {
  product?: KadeshProduct;
  as?: ElementType;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Tag data-product={product} className={`brand-v2 ${className}`}>
      {children}
    </Tag>
  );
}
