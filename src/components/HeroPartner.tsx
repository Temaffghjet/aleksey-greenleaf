import Image from "next/image";
import { StockCatalogLink } from "@/components/StockCatalogLink";
import { formatRuPhoneDisplay, telHref } from "@/lib/contact";
import type { Partner } from "@/lib/types";

type Props = {
  partner: Partner;
  onBecomePartner: () => void;
};

export function HeroPartner({ partner, onBecomePartner }: Props) {
  const primary = partner.heroVideos?.[0];

  return (
    <section className="relative overflow-hidden border-b border-[var(--brand)]/10 bg-gradient-to-b from-white via-[#f0faf4] to-[var(--brand-light)]">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(31,138,92,0.12),transparent_55%)]"
        aria-hidden
      />
      <div className="relative mx-auto max-w-6xl px-4 py-10 md:py-14">
        <p className="text-center text-xs font-medium uppercase tracking-[0.25em] text-[var(--brand)]/65">
          Презентационный электронный прайс · Greenleaf
        </p>
        <div className="mt-8 grid items-start gap-10 lg:grid-cols-2 lg:gap-12">
          <div className="order-2 lg:order-1">
            <p className="text-sm font-medium uppercase tracking-wider text-[var(--brand)]">
              Партнёр
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--foreground)] md:text-4xl">
              {partner.name}
            </h1>
            <p className="mt-1 text-lg text-black/55">{partner.city}</p>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-black/70">
              {partner.tagline}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {partner.stockCatalogUrl?.trim() ? (
                <StockCatalogLink
                  partner={partner}
                  className="inline-flex items-center justify-center rounded-full bg-[#2563eb] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/25 transition hover:brightness-105"
                >
                  Товары в наличии
                </StockCatalogLink>
              ) : null}
              <a
                href="#catalog"
                className="inline-flex items-center justify-center rounded-full bg-[var(--brand)] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[var(--brand)]/25 transition hover:brightness-105"
              >
                Смотреть каталог
              </a>
              <button
                type="button"
                onClick={onBecomePartner}
                className="inline-flex items-center justify-center rounded-full border-2 border-[var(--brand)] bg-white px-6 py-3 text-sm font-semibold text-[var(--brand)] shadow-sm transition hover:bg-[var(--brand-light)]"
              >
                Стать партнёром
              </button>
              <a
                href={partner.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-full border border-[var(--brand)]/25 bg-white px-6 py-3 text-sm font-semibold text-[var(--foreground)] shadow-sm transition hover:border-[var(--brand)]/50 hover:bg-[var(--brand-light)]"
              >
                Telegram
              </a>
              {partner.whatsappUrl?.trim() ? (
                <a
                  href={partner.whatsappUrl.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-full border border-[var(--brand)]/25 bg-white px-6 py-3 text-sm font-semibold text-[var(--foreground)] shadow-sm transition hover:border-[var(--brand)]/50 hover:bg-[var(--brand-light)]"
                >
                  WhatsApp
                </a>
              ) : null}
              {partner.maxUrl?.trim() ? (
                <a
                  href={partner.maxUrl.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-full border border-[#7c3aed]/35 bg-white px-6 py-3 text-sm font-semibold text-[#5b21b6] shadow-sm transition hover:border-[#7c3aed]/55 hover:bg-[#7c3aed]/[0.06]"
                >
                  MAX
                </a>
              ) : null}
              {partner.phone ? (
                <a
                  href={telHref(partner.phone)}
                  className="inline-flex items-center justify-center rounded-full border border-black/10 bg-white px-6 py-3 text-sm font-semibold text-[var(--foreground)] shadow-sm transition hover:border-[var(--brand)]/40"
                >
                  {formatRuPhoneDisplay(partner.phone)}
                </a>
              ) : null}
            </div>
            <div className="mt-8 flex items-center gap-4">
              <div className="relative h-[60px] w-[60px] shrink-0 overflow-hidden rounded-full border-4 border-white shadow-md ring-2 ring-[var(--brand)]/35">
                <Image
                  src={partner.avatar}
                  alt={partner.name}
                  fill
                  unoptimized
                  className="partner-avatar-fit-small"
                  sizes="60px"
                />
              </div>
              <p className="text-sm text-black/65">
                Фото и видео о компании — в блоках ниже; описания товаров
                открываются в карточке «Подробнее».
              </p>
            </div>
          </div>
          <div className="order-1 lg:order-2">
            {primary ? (
              <div className="overflow-hidden rounded-2xl border border-black/8 bg-white shadow-xl shadow-black/10">
                <p className="border-b border-[var(--brand)]/12 bg-[var(--brand-light)] px-4 py-2.5 text-center text-sm font-medium text-[var(--foreground)]">
                  {primary.title}
                </p>
                <video
                  className="aspect-video w-full"
                  controls
                  playsInline
                  preload="metadata"
                  poster={primary.poster ?? undefined}
                >
                  <source src={primary.src} />
                </video>
              </div>
            ) : (
              <div className="relative mx-auto aspect-[4/5] max-w-md overflow-hidden rounded-2xl bg-black/5 shadow-lg">
                <Image
                  src={partner.avatar}
                  alt={partner.name}
                  fill
                  unoptimized
                  className="partner-avatar-fit"
                  sizes="(max-width:1024px) 100vw, 400px"
                  priority
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
