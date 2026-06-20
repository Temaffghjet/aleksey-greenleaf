import Link from "next/link";
import { notFound } from "next/navigation";
import { getPartnerBySlug } from "@/lib/catalog";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { StockCatalogLink } from "@/components/StockCatalogLink";
import { formatRuPhoneDisplay, telHref } from "@/lib/contact";
import { withRef } from "@/lib/links";
import type { Metadata } from "next";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ from?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const partner = getPartnerBySlug(slug);
  if (!partner) return { title: "Не найдено" };
  return {
    title: `Контакты — ${partner.name}`,
  };
}

export default async function ContactsPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { from: fromParam } = await searchParams;
  const partner = getPartnerBySlug(slug);
  if (!partner) notFound();

  const refEffective = fromParam ?? partner.refCode;
  const back = withRef(`/partner/${partner.slug}`, refEffective);

  return (
    <>
      <Header partner={partner} refParam={refEffective} />
      <main className="mx-auto max-w-2xl flex-1 px-4 py-12">
        <Link
          href={back}
          className="text-sm text-[var(--brand)] hover:underline"
        >
          ← На главную витрину
        </Link>
        <h1 className="mt-6 text-3xl font-bold text-[var(--foreground)]">
          Контакты
        </h1>
        <p className="mt-2 text-black/60">
          {partner.name}, {partner.city}
        </p>
        <ul className="mt-8 space-y-4 text-base">
          {partner.stockCatalogUrl?.trim() ? (
            <li className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="text-black/50">Наличие:</span>
              <StockCatalogLink
                partner={partner}
                className="inline cursor-pointer border-0 bg-transparent p-0 text-left text-base font-medium text-[#2563eb] underline-offset-2 hover:underline"
              >
                товары в наличии (онлайн-витрина)
              </StockCatalogLink>
            </li>
          ) : null}
          {partner.phone ? (
            <li className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-2">
              <span className="text-black/50">Телефон</span>
              <a
                href={telHref(partner.phone)}
                className="font-semibold text-[var(--foreground)] hover:text-[var(--brand)]"
              >
                {formatRuPhoneDisplay(partner.phone)}
              </a>
              <span className="text-sm text-black/45">— звонок</span>
            </li>
          ) : null}
          <li>
            <span className="text-black/50">Telegram: </span>
            <a
              href={partner.telegramUrl}
              className="font-medium text-[var(--brand)] hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              написать в Telegram
            </a>
          </li>
          {partner.whatsappUrl?.trim() ? (
            <li>
              <span className="text-black/50">WhatsApp: </span>
              <a
                href={partner.whatsappUrl.trim()}
                className="font-medium text-[var(--brand)] hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                написать в WhatsApp
              </a>
            </li>
          ) : null}
          {partner.maxUrl?.trim() ? (
            <li>
                <span className="text-black/50">MAX: </span>
              <a
                href={partner.maxUrl.trim()}
                className="font-medium text-[#5b21b6] hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                написать в MAX
              </a>
            </li>
          ) : null}
        </ul>
        <p className="mt-8 text-sm leading-relaxed text-black/65">
          Укажите в сообщении интересующие позиции и удобный способ связи —
          подскажу по наличию, составу и оформлению заказа.
        </p>
      </main>
      <Footer partner={partner} refParam={refEffective} />
    </>
  );
}
