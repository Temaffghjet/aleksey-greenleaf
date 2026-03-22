import Image from "next/image";
import Link from "next/link";
import { withRef } from "@/lib/links";
import type { Product } from "@/lib/types";
import { PriceBlock } from "./PriceBlock";

type Props = {
  product: Product;
  partnerSlug: string;
  refParam?: string | null;
  onOrder: (product: Product) => void;
};

export function ProductCard({ product, partnerSlug, refParam, onOrder }: Props) {
  const href = withRef(
    `/partner/${partnerSlug}/product/${product.slug}`,
    refParam,
  );
  const cover = product.images[0] ?? "";

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-black/5 bg-white shadow-sm transition hover:shadow-md">
      <Link href={href} className="relative aspect-square bg-black/[0.03]">
        {cover ? (
          <Image
            src={cover}
            alt={product.name}
            fill
            className="object-contain p-4"
            sizes="(max-width:768px) 50vw, 33vw"
          />
        ) : null}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1">
          {product.tags.includes("new") ? (
            <span className="rounded-full bg-[var(--accent)]/20 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-900">
              New
            </span>
          ) : null}
          {product.tags.includes("promo") ? (
            <span className="rounded-full bg-red-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-red-800">
              Акция
            </span>
          ) : null}
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-medium uppercase tracking-wide text-black/40">
          {product.brand}
        </p>
        <Link href={href}>
          <h3 className="mt-1 line-clamp-2 text-sm font-semibold leading-snug text-[var(--foreground)] hover:text-[var(--brand)]">
            {product.name}
          </h3>
        </Link>
        <p className="mt-2 line-clamp-2 text-xs text-black/55">
          {product.shortDescription}
        </p>
        <div className="mt-3">
          <PriceBlock product={product} compact />
        </div>
        <div className="mt-4 flex flex-1 flex-wrap gap-2">
          <Link
            href={href}
            className="inline-flex flex-1 min-w-[120px] items-center justify-center rounded-full border border-black/10 py-2 text-center text-xs font-semibold text-[var(--foreground)] transition hover:border-[var(--brand)] hover:text-[var(--brand)]"
          >
            Подробнее
          </Link>
          <button
            type="button"
            onClick={() => onOrder(product)}
            className="inline-flex flex-1 min-w-[120px] items-center justify-center rounded-full bg-[var(--brand)] py-2 text-xs font-semibold text-white"
          >
            Заказать
          </button>
        </div>
      </div>
    </article>
  );
}
