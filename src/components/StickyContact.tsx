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
    <div className="fixed bottom-0 left-0 right-0 z-30 flex justify-center px-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-1 pointer-events-none sm:px-4 sm:pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="pointer-events-auto w-full max-w-[min(100%,24rem)] rounded-2xl border border-black/10 bg-white/95 p-2 shadow-lg backdrop-blur-md sm:flex sm:max-w-lg sm:items-center sm:rounded-full sm:py-2 sm:pl-2 sm:pr-2">
        {/* Ряд 1: фото + заказ + звонок */}
        <div className="flex items-center justify-center gap-1.5 sm:contents sm:gap-2">
          {avatarUrl ? (
            <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border-2 border-[var(--brand)]/25 ring-1 ring-black/5 sm:h-11 sm:w-11">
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
            className="min-h-[40px] flex-1 rounded-full bg-[var(--brand)] px-3 py-2 text-xs font-semibold text-white shadow-sm sm:min-h-0 sm:flex-none sm:px-5 sm:py-2.5 sm:text-sm"
          >
            Заказать
          </button>
          {phone ? (
            <a
              href={telHref(phone)}
              className="min-h-[40px] shrink-0 rounded-full border border-black/15 px-2.5 py-2 text-center text-[11px] font-medium leading-tight text-[var(--foreground)] sm:min-h-0 sm:px-4 sm:py-2.5 sm:text-sm"
            >
              Позвонить
            </a>
          ) : null}
        </div>
        {/* Ряд 2: мессенджеры (на мобиле отдельная строка) */}
        <div className="mt-2 flex justify-center gap-1.5 border-t border-black/5 pt-2 sm:mt-0 sm:ml-1 sm:flex-1 sm:justify-end sm:border-t-0 sm:pt-0 sm:pl-2">
          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[38px] flex-1 rounded-full border border-[var(--brand)]/40 px-2 py-2 text-center text-[11px] font-medium leading-tight text-[var(--brand)] sm:min-h-0 sm:flex-none sm:px-4 sm:py-2.5 sm:text-sm"
          >
            Telegram
          </a>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[38px] flex-1 rounded-full border border-black/10 px-2 py-2 text-center text-[11px] font-medium leading-tight text-black/70 sm:min-h-0 sm:flex-none sm:px-4 sm:py-2.5 sm:text-sm"
          >
            WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
