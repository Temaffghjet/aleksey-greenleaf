import Link from "next/link";
import { formatRuPhoneDisplay, telHref } from "@/lib/contact";
import { withRef } from "@/lib/links";
import type { Partner } from "@/lib/types";

type Props = {
  partner: Partner;
  refParam?: string | null;
};

export function Footer({ partner, refParam }: Props) {
  const base = `/partner/${partner.slug}`;
  return (
    <footer className="mt-auto border-t border-black/5 bg-white py-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 md:flex-row md:justify-between">
        <div>
          <p className="font-semibold text-[var(--foreground)]">
            {partner.name}
          </p>
          <p className="text-sm text-black/60">{partner.city}</p>
          <p className="mt-3 max-w-sm text-sm text-black/55">{partner.about}</p>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <span className="font-medium text-black/80">Связь</span>
          {partner.phone ? (
            <a
              href={telHref(partner.phone)}
              className="text-[var(--foreground)] hover:text-[var(--brand)]"
            >
              {formatRuPhoneDisplay(partner.phone)} — позвонить
            </a>
          ) : null}
          <a
            href={partner.telegramUrl}
            className="text-[var(--brand)] hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Telegram — написать
          </a>
          <a
            href={partner.whatsappUrl}
            className="text-[var(--brand)] hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp — написать
          </a>
          {partner.maxUrl?.trim() ? (
            <a
              href={partner.maxUrl.trim()}
              className="text-[#5b21b6] hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              Gem Space — написать
            </a>
          ) : null}
          <Link
            href={withRef(`${base}/contacts`, refParam)}
            className="text-black/60 hover:text-[var(--brand)]"
          >
            Страница контактов
          </Link>
          <Link href="/privacy" className="text-black/60 hover:text-[var(--brand)]">
            Политика конфиденциальности
          </Link>
        </div>
      </div>
      <p className="mx-auto mt-8 max-w-6xl px-4 text-center text-xs text-black/40">
        Продукция Greenleaf. Информация на сайте не является публичной офертой.
      </p>
    </footer>
  );
}
