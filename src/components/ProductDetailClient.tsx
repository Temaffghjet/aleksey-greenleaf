"use client";

import { useState } from "react";
import { LeadForm } from "@/components/LeadForm";
import type { Partner, Product } from "@/lib/types";
import { PriceBlock } from "./PriceBlock";
import { ProductGallery } from "./ProductGallery";

type Props = {
  product: Product;
  partner: Partner;
  refParam: string | null;
};

export function ProductDetailClient({ product, partner, refParam }: Props) {
  const [leadOpen, setLeadOpen] = useState(false);
  const refEffective = refParam ?? partner.refCode;

  const tgMsg = encodeURIComponent(
    `Здравствуйте! Интересует: ${product.name} (арт. ${product.sku})`,
  );
  const telegramWithText = partner.telegramUrl.includes("?")
    ? `${partner.telegramUrl}&text=${tgMsg}`
    : `${partner.telegramUrl}?text=${tgMsg}`;

  return (
    <>
      <div className="grid gap-10 lg:grid-cols-2">
        <ProductGallery images={product.images} alt={product.name} />
        <div>
          <p className="text-sm font-medium text-[var(--brand)]">{product.brand}</p>
          <h1 className="mt-2 text-2xl font-bold leading-tight text-[var(--foreground)] md:text-3xl">
            {product.name}
          </h1>
          <p className="mt-1 text-sm text-black/50">Объём: {product.volume}</p>
          <div className="mt-6">
            <PriceBlock product={product} />
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setLeadOpen(true)}
              className="rounded-full bg-[var(--brand)] px-6 py-3 text-sm font-semibold text-white shadow-sm"
            >
              Заказать
            </button>
            <a
              href={telegramWithText}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-[var(--brand)] px-6 py-3 text-sm font-semibold text-[var(--brand)]"
            >
              Написать менеджеру
            </a>
            {partner.whatsappUrl?.trim() ? (
              <a
                href={partner.whatsappUrl.trim()}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-black/10 px-6 py-3 text-sm font-medium text-black/70"
              >
                WhatsApp
              </a>
            ) : null}
            {partner.maxUrl?.trim() ? (
              <a
                href={partner.maxUrl.trim()}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-[#7c3aed]/35 px-6 py-3 text-sm font-semibold text-[#5b21b6]"
              >
                MAX
              </a>
            ) : null}
          </div>
          {product.videoUrl ? (
            <div className="mt-8">
              <h2 className="text-sm font-semibold text-[var(--foreground)]">
                Видео о товаре
              </h2>
              <video
                className="mt-3 w-full max-w-lg overflow-hidden rounded-xl bg-black"
                controls
                playsInline
                preload="metadata"
              >
                <source src={product.videoUrl} />
              </video>
              <a
                href={product.videoUrl}
                className="mt-2 inline-block text-xs text-[var(--brand)] hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Открыть файл в новой вкладке
              </a>
            </div>
          ) : null}
        </div>
      </div>

      <section className="mt-12 space-y-8 border-t border-black/5 pt-10">
        <div>
          <h2 className="text-lg font-semibold">Описание</h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-black/75">
            {product.fullDescription}
          </p>
        </div>
        <div>
          <h2 className="text-lg font-semibold">Состав</h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-black/75">
            {product.composition}
          </p>
        </div>
        <div>
          <h2 className="text-lg font-semibold">Способ применения</h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-black/75">
            {product.howToUse}
          </p>
        </div>
      </section>

      <section className="mt-10 rounded-2xl bg-[var(--brand-light)] p-6">
        <h2 className="text-lg font-semibold">Консультация</h2>
        <p className="mt-2 text-sm text-black/70">
          Помогу подобрать сопутствующие средства и ответить на вопросы по
          составу.
        </p>
        <button
          type="button"
          onClick={() => setLeadOpen(true)}
          className="mt-4 rounded-full bg-[var(--brand)] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Получить консультацию
        </button>
      </section>

      <LeadForm
        open={leadOpen}
        onClose={() => setLeadOpen(false)}
        partnerId={partner.id}
        productId={product.id}
        productName={product.name}
        refCode={refEffective}
        partnerName={partner.name}
        partnerAvatarUrl={partner.avatar}
      />
    </>
  );
}
