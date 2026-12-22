import { HugeiconsIcon } from "@hugeicons/react";
import { Image01Icon, StarIcon } from "@hugeicons/core-free-icons";
import { cn } from "kadesh/utils/cn";
import { STORE_SOURCE_DOT, STORE_SOURCE_LABELS } from "./constants";
import { CHIP_CLASS, THUMB_CLASS, THUMB_EMPTY_CLASS, stockState, toneChip } from "./storeStyles";

/** Source of a product: gray chip, the color only in its dot (own teal, Dropi violet, Mercado Libre amber). */
export function StoreSourceChip({ source }: { source: string | null | undefined }) {
  const key = source ?? "";
  return (
    <span className={cn(CHIP_CLASS, "bg-tint-gray text-tint-gray-fg")}>
      <span className={cn("size-1.5 shrink-0 rounded-full", STORE_SOURCE_DOT[key] ?? "bg-dash-line-strong")} aria-hidden />
      {STORE_SOURCE_LABELS[key] ?? (source || "Sin origen")}
    </span>
  );
}

/** Stock chip: in stock green, low amber, out red, not counted gray. */
export function StoreStockChip({ row }: { row: { source: string; inventoryPolicy: string; stockTotal: number } }) {
  const stock = stockState(row);
  return <span className={toneChip(stock.tone)}>{stock.text}</span>;
}

/** Five stars in amber (filled up to `rating`). */
export function StoreStars({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <HugeiconsIcon
          key={star}
          icon={StarIcon}
          size={size}
          className={star <= Math.round(rating) ? "fill-current text-tint-amber-fg" : "text-dash-line-strong"}
          aria-hidden
        />
      ))}
    </span>
  );
}

/** Square thumbnail with an image icon when there is none. */
export function StoreThumb({ url, size = 48 }: { url: string | null | undefined; size?: number }) {
  if (!url) {
    return (
      <span className={THUMB_EMPTY_CLASS} style={{ width: size, height: size }} aria-hidden>
        <HugeiconsIcon icon={Image01Icon} size={Math.round(size * 0.38)} />
      </span>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt="" className={THUMB_CLASS} style={{ width: size, height: size }} loading="lazy" />;
}
