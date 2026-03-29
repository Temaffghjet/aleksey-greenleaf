"use client";

import Image from "next/image";
import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import type { Product } from "@/lib/types";
import { PriceBlock } from "./PriceBlock";

type Props = {
  product: Product;
  onOrder: (product: Product) => void;
};

function ProductDetailContent({ product }: { product: Product }) {
  return (
    <>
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
    </>
  );
}

export function ProductCard({ product, onOrder }: Props) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const cover = product.images[0] ?? "";
  const detailsRegionId = useId();
  const dialogTitleId = useId();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!detailsOpen) return;
    const mq = window.matchMedia("(min-width: 1024px)");
    if (!mq.matches) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [detailsOpen]);

  useEffect(() => {
    if (!detailsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDetailsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detailsOpen]);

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
            className="inline-flex min-h-[40px] min-w-[120px] flex-1 items-center justify-center rounded-full border border-black/10 py-2 text-center text-xs font-semibold text-[var(--foreground)] transition hover:border-[var(--brand)] hover:text-[var(--brand)]"
            aria-expanded={detailsOpen}
            aria-controls={detailsRegionId}
          >
            {detailsOpen ? "Свернуть" : "Подробнее"}
          </button>
          <button
            type="button"
            onClick={() => {
              setDetailsOpen(false);
              onOrder(product);
            }}
            className="inline-flex min-h-[40px] min-w-[120px] flex-1 items-center justify-center rounded-full bg-[var(--brand)] py-2 text-xs font-semibold text-white"
          >
            Заказать
          </button>
        </div>

        {detailsOpen ? (
          <>
            {/* Телефон / узкая сетка: описание под карточкой */}
            <div
              id={detailsRegionId}
              className="mt-4 space-y-4 border-t border-black/8 pt-4 text-left text-sm lg:hidden"
            >
              <ProductDetailContent product={product} />
              <button
                type="button"
                onClick={() => setDetailsOpen(false)}
                className="w-full rounded-full border border-black/10 py-2.5 text-xs font-semibold text-black/70 transition hover:border-[var(--brand)] hover:text-[var(--brand)]"
              >
                Свернуть описание
              </button>
            </div>

            {/* Десктоп: портал в body — иначе overflow-hidden у карточки обрезает fixed */}
            {mounted
              ? createPortal(
                  <div
                    className="fixed inset-0 z-[70] hidden items-center justify-center p-3 sm:p-5 lg:flex"
                    style={{
                      paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))",
                      paddingTop: "max(0.75rem, env(safe-area-inset-top))",
                    }}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby={dialogTitleId}
                  >
                    <button
                      type="button"
                      className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
                      aria-label="Закрыть окно"
                      onClick={() => setDetailsOpen(false)}
                    />
                    <div className="relative flex w-full max-w-4xl min-h-0 max-h-[min(90vh,calc(100dvh-2rem))] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl lg:flex-row">
                      <div className="relative flex w-full shrink-0 items-center justify-center border-b border-black/[0.06] bg-gradient-to-b from-black/[0.02] to-black/[0.04] p-4 sm:p-5 lg:max-h-[min(90vh,calc(100dvh-2rem))] lg:w-[min(36%,280px)] lg:min-w-[200px] lg:max-w-[300px] lg:self-stretch lg:border-b-0 lg:border-r">
                        <div className="relative aspect-square w-full max-w-[280px] shrink-0">
                          {cover ? (
                            <Image
                              src={cover}
                              alt=""
                              fill
                              className="object-contain p-2 sm:p-4"
                              sizes="280px"
                              priority
                            />
                          ) : (
                            <div className="flex aspect-square items-center justify-center text-sm text-black/35">
                              Нет фото
                            </div>
                          )}
                        </div>
                      </div>
                        <div className="flex min-h-0 min-w-0 flex-1 flex-col border-t border-black/[0.06] lg:border-t-0">
                          <div className="flex shrink-0 items-start justify-between gap-3 border-b border-black/[0.06] px-4 py-3 sm:px-5 sm:py-4">
                            <div className="min-w-0 pr-2">
                              <p className="text-[11px] font-medium uppercase tracking-wide text-black/40">
                                {product.brand}
                              </p>
                              <h2
                                id={dialogTitleId}
                                className="mt-1 text-base font-semibold leading-snug text-[var(--foreground)] sm:text-lg"
                              >
                                {product.name}
                              </h2>
                            </div>
                            <button
                              type="button"
                              onClick={() => setDetailsOpen(false)}
                              className="shrink-0 rounded-full p-2 text-black/45 transition hover:bg-black/[0.06] hover:text-black/80"
                              aria-label="Закрыть"
                            >
                              <span className="text-2xl leading-none" aria-hidden>
                                ×
                              </span>
                            </button>
                          </div>
                          <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain px-4 py-3 sm:px-5 sm:py-4">
                            <div className="space-y-4 text-sm">
                              <ProductDetailContent product={product} />
                            </div>
                          </div>
                          <div className="flex shrink-0 flex-wrap gap-2 border-t border-black/[0.06] bg-black/[0.02] px-4 py-3 sm:px-5 sm:py-4">
                            <button
                              type="button"
                              onClick={() => {
                                setDetailsOpen(false);
                                onOrder(product);
                              }}
                              className="inline-flex min-h-[44px] min-w-[140px] flex-1 items-center justify-center rounded-full bg-[var(--brand)] px-4 text-sm font-semibold text-white"
                            >
                              Заказать
                            </button>
                            <button
                              type="button"
                              onClick={() => setDetailsOpen(false)}
                              className="inline-flex min-h-[44px] min-w-[120px] flex-1 items-center justify-center rounded-full border border-black/12 bg-white px-4 text-sm font-semibold text-black/75 transition hover:border-black/20"
                            >
                              Закрыть
                            </button>
                          </div>
                        </div>
                      </div>
                  </div>,
                  document.body,
                )
              : null}
          </>
        ) : null}
      </div>
    </article>
  );
}
