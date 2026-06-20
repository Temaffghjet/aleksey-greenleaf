import Link from "next/link";
import { PartnerAvatar } from "@/components/PartnerAvatar";
import { StockCatalogLink } from "@/components/StockCatalogLink";
import { formatRuPhoneDisplay, telHref } from "@/lib/contact";
import { withRef } from "@/lib/links";
import type { Partner } from "@/lib/types";

type Props = {
  partner: Partner;
  refParam?: string | null;
};

export function Header({ partner, refParam }: Props) {
  const base = `/partner/${partner.slug}`;
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--brand)]/10 bg-[#fbfefc]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5">
        <Link
          href={withRef(base, refParam)}
          className="flex items-center gap-3 min-w-0"
        >
          <PartnerAvatar partner={partner} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[var(--foreground)]">
              {partner.name}
            </p>
            <p className="truncate text-xs text-black/50">{partner.city}</p>
          </div>
        </Link>
        <nav className="hidden items-center gap-6 text-sm md:flex">
          <a
            href="#catalog"
            className="text-black/70 transition hover:text-[var(--brand)]"
          >
            Каталог
          </a>
          {partner.stockCatalogUrl?.trim() ? (
            <StockCatalogLink
              partner={partner}
              className="inline cursor-pointer border-0 bg-transparent p-0 text-sm font-inherit text-black/70 transition hover:text-[#2563eb]"
            >
              В наличии
            </StockCatalogLink>
          ) : null}
          <Link
            href={withRef(`${base}/contacts`, refParam)}
            className="text-black/70 transition hover:text-[var(--brand)]"
          >
            Контакты
          </Link>
          {partner.phone ? (
            <a
              href={telHref(partner.phone)}
              className="text-black/70 transition hover:text-[var(--brand)]"
            >
              {formatRuPhoneDisplay(partner.phone)}
            </a>
          ) : null}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <a
            href={partner.telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-[var(--brand)]/30 px-3 py-1.5 text-xs font-medium text-[var(--brand)] transition hover:bg-[var(--brand-light)]"
          >
            Telegram
          </a>
          {partner.whatsappUrl?.trim() ? (
            <a
              href={partner.whatsappUrl.trim()}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[var(--brand)] px-3 py-1.5 text-xs font-medium text-white transition hover:opacity-90"
            >
              WhatsApp
            </a>
          ) : null}
          {partner.maxUrl?.trim() ? (
            <a
              href={partner.maxUrl.trim()}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-[#7c3aed]/35 bg-[#f5f3ff] px-3 py-1.5 text-xs font-medium text-[#5b21b6] transition hover:bg-[#ede9fe]"
            >
              MAX
            </a>
          ) : null}
        </div>
      </div>
    </header>
  );
}
