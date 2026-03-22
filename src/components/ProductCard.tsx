"use client";

import Image from "next/image";
import { useState } from "react";
import type { Product } from "@/lib/types";
import { PriceBlock } from "./PriceBlock";

type Props = {
  product: Product;
  onOrder: (product: Product) => void;
};

export function ProductCard({ product, onOrder }: Props) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const cover = product.images[0] ?? "";

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-black/5 bg-white shadow-sm transition hover:shadow-md">
      <div className="relative aspect-square bg-black/[0.03]">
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
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-medium uppercase tracking-wide text-black/40">
          {product.brand}
        </p>
        <h3 className="mt-1 text-sm font-semibold leading-snug text-[var(--foreground)]">
          {product.name}
        </h3>
        <p className="mt-2 line-clamp-2 text-xs text-black/55">
          {product.shortDescription}
        </p>
        <div className="mt-3">
          <PriceBlock product={product} compact />
        </div>
        <div className="mt-4 flex flex-1 flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setDetailsOpen((v) => !v)}
            className="inline-flex flex-1 min-w-[120px] items-center justify-center rounded-full border border-black/10 py-2 text-center text-xs font-semibold text-[var(--foreground)] transition hover:border-[var(--brand)] hover:text-[var(--brand)]"
            aria-expanded={detailsOpen}
          >
            {detailsOpen ? "Свернуть" : "Подробнее"}
          </button>
          <button
            type="button"
            onClick={() => onOrder(product)}
            className="inline-flex flex-1 min-w-[120px] items-center justify-center rounded-full bg-[var(--brand)] py-2 text-xs font-semibold text-white"
          >
            Заказать
          </button>
        </div>

        {detailsOpen ? (
          <div className="mt-4 space-y-4 border-t border-black/8 pt-4 text-left text-sm">
            <p className="text-xs text-black/45">Объём: {product.volume}</p>
            <section>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--brand)]">
                Описание
              </h4>
              <p className="mt-2 whitespace-pre-line leading-relaxed text-black/75">
                {product.fullDescription}
              </p>
            </section>
            <section>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--brand)]">
                Состав
              </h4>
              <p className="mt-2 whitespace-pre-line leading-relaxed text-black/75">
                {product.composition}
              </p>
            </section>
            <section>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--brand)]">
                Способ применения
              </h4>
              <p className="mt-2 whitespace-pre-line leading-relaxed text-black/75">
                {product.howToUse}
              </p>
            </section>
            <div className="rounded-xl bg-[var(--brand-light)]/60 p-3">
              <PriceBlock product={product} />
            </div>
            <button
              type="button"
              onClick={() => setDetailsOpen(false)}
              className="w-full rounded-full border border-black/10 py-2.5 text-xs font-semibold text-black/70 transition hover:border-[var(--brand)] hover:text-[var(--brand)]"
            >
              Свернуть описание
            </button>
          </div>
        ) : null}
      </div>
    </article>
  );
}
