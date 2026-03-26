"use client";

import { useEffect, useMemo, useState } from "react";
import { getProductsForCategory, searchProducts } from "@/lib/catalog";
import type { Category, Partner, Product } from "@/lib/types";
import { BrandsSection } from "./BrandsSection";
import { CatalogNavStrip } from "./CatalogNavStrip";
import { CompanyAbout } from "./CompanyAbout";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { HeroPartner } from "./HeroPartner";
import { LeadForm } from "./LeadForm";
import { PresentationGallery } from "./PresentationGallery";
import { ProductCard } from "./ProductCard";
import { StickyContact } from "./StickyContact";
import { VideoSection } from "./VideoSection";

type Props = {
  partner: Partner;
  categories: Category[];
  refParam: string | null;
};

export function PartnerShell({
  partner,
  categories,
  refParam,
}: Props) {
  useEffect(() => {
    const onVideoPlay = (event: Event) => {
      const current = event.target;
      if (!(current instanceof HTMLVideoElement)) return;

      document.querySelectorAll("video").forEach((video) => {
        if (video !== current && !video.paused) {
          video.pause();
        }
      });
    };

    document.addEventListener("play", onVideoPlay, true);
    return () => document.removeEventListener("play", onVideoPlay, true);
  }, []);

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => a.sortOrder - b.sortOrder),
    [categories],
  );

  const [cat, setCat] = useState<string>("all");
  const [q, setQ] = useState("");
  const [leadOpen, setLeadOpen] = useState(false);
  const [leadProduct, setLeadProduct] = useState<Product | null>(null);
  const [leadSource, setLeadSource] = useState<"lead_form" | "become_partner">(
    "lead_form",
  );

  const filtered = useMemo(() => {
    const bySearch = q.trim() ? searchProducts(q) : null;
    const base = bySearch ?? getProductsForCategory(cat === "all" ? "all" : cat);
    if (bySearch && cat !== "all") {
      const catIds = new Set(
        getProductsForCategory(cat).map((p) => p.id),
      );
      return base.filter((p) => catIds.has(p.id));
    }
    return base;
  }, [cat, q]);

  function openLead(p?: Product) {
    setLeadSource("lead_form");
    setLeadProduct(p ?? null);
    setLeadOpen(true);
  }

  function openBecomePartner() {
    setLeadSource("become_partner");
    setLeadProduct(null);
    setLeadOpen(true);
  }

  const refEffective = refParam ?? partner.refCode;

  return (
    <>
      <Header partner={partner} refParam={refEffective} />
      <HeroPartner partner={partner} onBecomePartner={openBecomePartner} />

      <VideoSection
        videos={partner.heroVideos?.slice(1) ?? []}
        title="Ещё видео: презентации и бренды"
      />

      {partner.companyBlocks?.length ? (
        <CompanyAbout blocks={partner.companyBlocks} />
      ) : null}

      {partner.brands?.length ? <BrandsSection brands={partner.brands} /> : null}

      {partner.presentationSlides?.length ? (
        <PresentationGallery slides={partner.presentationSlides} />
      ) : null}

      {partner.catalogNavLabels?.length ? (
        <CatalogNavStrip labels={partner.catalogNavLabels} />
      ) : null}

      <section id="about" className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-xl font-bold text-[var(--foreground)]">
          Почему через меня
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-black/70">
          {partner.whyMe}
        </p>
      </section>

      <section id="catalog" className="scroll-mt-24 border-t border-black/5 bg-white py-10">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-[var(--foreground)]">
                Каталог
              </h2>
              <p className="mt-1 text-sm text-black/55">
                Фильтр по категориям и поиск по названию или бренду.
              </p>
            </div>
            <label className="w-full md:max-w-xs">
              <span className="sr-only">Поиск</span>
              <input
                type="search"
                placeholder="Поиск…"
                className="w-full rounded-full border border-black/10 bg-[var(--background)] px-4 py-2.5 text-sm outline-none focus:border-[var(--brand)]"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </label>
          </div>

          <div className="mt-6 flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
            <button
              type="button"
              onClick={() => setCat("all")}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
                cat === "all"
                  ? "bg-[var(--brand)] text-white"
                  : "bg-black/5 text-black/70 hover:bg-black/10"
              }`}
            >
              Все
            </button>
            {sortedCategories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCat(c.id)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
                  cat === c.id
                    ? "bg-[var(--brand)] text-white"
                    : "bg-black/5 text-black/70 hover:bg-black/10"
                }`}
              >
                {c.title}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <p className="mt-10 text-center text-sm text-black/50">
              Ничего не найдено. Измените запрос или категорию.
            </p>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onOrder={(prod) => openLead(prod)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer partner={partner} refParam={refEffective} />

      <StickyContact
        telegramUrl={partner.telegramUrl}
        whatsappUrl={partner.whatsappUrl}
        maxUrl={partner.maxUrl}
        onOrderClick={() => openLead()}
        avatarUrl={partner.avatar}
        partnerName={partner.name}
        phone={partner.phone}
      />

      <LeadForm
        open={leadOpen}
        onClose={() => {
          setLeadOpen(false);
          setLeadProduct(null);
          setLeadSource("lead_form");
        }}
        partnerId={partner.id}
        productId={leadProduct?.id}
        productName={leadProduct?.name}
        refCode={refEffective}
        partnerName={partner.name}
        partnerAvatarUrl={partner.avatar}
        source={leadSource}
      />

      {/* запас под нижнюю панель (поднята от края ~1rem) */}
      <div className="h-36 sm:h-32" aria-hidden />
    </>
  );
}
