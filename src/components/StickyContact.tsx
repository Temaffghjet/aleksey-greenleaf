"use client";

import Image from "next/image";
import { telHref } from "@/lib/contact";

type Props = {
  telegramUrl: string;
  whatsappUrl: string;
  onOrderClick: () => void;
  /** Фото партнёра рядом с кнопками заявки */
  avatarUrl?: string;
  partnerName?: string;
  phone?: string;
};

export function StickyContact({
  telegramUrl,
  whatsappUrl,
  onOrderClick,
  avatarUrl,
  partnerName,
  phone,
}: Props) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 flex justify-center p-4 pb-[max(1rem,env(safe-area-inset-bottom))] pointer-events-none">
      <div className="pointer-events-auto flex max-w-lg items-center gap-2 rounded-full border border-black/10 bg-white/95 py-2 pl-2 pr-2 shadow-lg backdrop-blur-md sm:gap-3">
        {avatarUrl ? (
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border-2 border-[var(--brand)]/25 ring-1 ring-black/5">
            <Image
              src={avatarUrl}
              alt={partnerName ? `Фото: ${partnerName}` : "Партнёр"}
              fill
              className="object-cover"
              sizes="44px"
            />
          </div>
        ) : null}
        <button
          type="button"
          onClick={onOrderClick}
          className="rounded-full bg-[var(--brand)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm"
        >
          Заказать
        </button>
        {phone ? (
          <a
            href={telHref(phone)}
            className="rounded-full border border-black/15 px-4 py-2.5 text-sm font-medium text-[var(--foreground)]"
          >
            Позвонить
          </a>
        ) : null}
        <a
          href={telegramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-[var(--brand)]/40 px-4 py-2.5 text-sm font-medium text-[var(--brand)]"
        >
          Telegram
        </a>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-black/10 px-4 py-2.5 text-sm font-medium text-black/70"
        >
          WhatsApp
        </a>
      </div>
    </div>
  );
}
