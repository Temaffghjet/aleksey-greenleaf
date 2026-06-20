"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { formatRuPhoneDisplay, telHref } from "@/lib/contact";

type Props = {
  telegramUrl: string;
  whatsappUrl?: string | null;
  maxUrl?: string | null;
  onOrderClick: () => void;
  /** Фото партнёра рядом с кнопками заявки */
  avatarUrl?: string;
  partnerName?: string;
  phone?: string;
};

export function StickyContact({
  telegramUrl,
  whatsappUrl,
  maxUrl,
  onOrderClick,
  avatarUrl,
  partnerName,
  phone,
}: Props) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const bar = (
    <div
      className="pointer-events-none fixed inset-x-0 z-[50] flex justify-center px-3 pt-1 sm:px-4"
      style={{
        /* отступ от нижнего края вьюпорта — иначе панель визуально обрезается */
        bottom: "max(1rem, env(safe-area-inset-bottom, 0px))",
      }}
    >
      <div className="pointer-events-auto mx-auto w-full max-w-[min(100%,24rem)] rounded-t-[1.35rem] rounded-b-2xl border border-black/[0.08] bg-white/97 shadow-[0_-8px_32px_rgba(0,0,0,0.08)] backdrop-blur-md sm:flex sm:max-w-[min(100vw-2rem,56rem)] sm:items-center sm:rounded-full sm:border sm:py-2.5 sm:pl-3 sm:pr-2">
        <div
          className="mx-auto mt-1.5 h-1 w-10 shrink-0 rounded-full bg-black/10 sm:hidden"
          aria-hidden
        />
        <div className="flex items-center gap-2 px-2 pb-1 pt-2 sm:contents sm:gap-2 sm:px-0 sm:py-0">
          {avatarUrl ? (
            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border-2 border-[var(--brand)]/20 ring-1 ring-black/[0.06] sm:h-11 sm:w-11">
              <Image
                src={avatarUrl}
                alt={partnerName ? `Фото: ${partnerName}` : "Партнёр"}
                fill
                unoptimized
                className="partner-avatar-fit-small"
                sizes="44px"
              />
            </div>
          ) : null}
          <button
            type="button"
            onClick={onOrderClick}
            className="min-h-[44px] flex-1 rounded-full bg-[var(--brand)] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_2px_12px_rgba(34,139,84,0.35)] sm:min-h-0 sm:flex-none sm:px-6 sm:py-2.5 sm:text-sm"
          >
            Заказать
          </button>
          {phone ? (
            <a
              href={telHref(phone)}
              className="min-h-[44px] shrink-0 rounded-full border border-black/12 bg-white px-3 py-2.5 text-center text-[11px] font-semibold leading-tight text-[var(--foreground)] transition hover:border-black/20 hover:bg-black/[0.02] sm:min-h-0 sm:px-5 sm:py-2.5 sm:text-sm"
            >
              {formatRuPhoneDisplay(phone)}
            </a>
          ) : null}
        </div>
        <div className="mt-1 flex min-w-0 shrink flex-wrap gap-2 border-t border-black/[0.06] px-2 pb-2.5 pt-2.5 sm:mt-0 sm:ml-2 sm:flex-1 sm:items-center sm:justify-end sm:border-t-0 sm:px-0 sm:pb-2 sm:pt-0 sm:pl-2">
          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[40px] flex-1 rounded-full border-2 border-[#229ED9] bg-[#229ED9]/[0.06] px-3 py-2 text-center text-[11px] font-semibold leading-tight text-[#0088cc] transition hover:bg-[#229ED9]/10 sm:min-h-0 sm:min-w-[7rem] sm:flex-none sm:px-4 sm:py-2.5 sm:text-sm"
          >
            Telegram
          </a>
          {whatsappUrl?.trim() ? (
            <a
              href={whatsappUrl.trim()}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] flex-1 rounded-full border-2 border-[#25D366] bg-[#25D366]/[0.06] px-3 py-2 text-center text-[11px] font-semibold leading-tight text-[#128C7E] transition hover:bg-[#25D366]/10 sm:min-h-0 sm:min-w-[7rem] sm:flex-none sm:px-4 sm:py-2.5 sm:text-sm"
            >
              WhatsApp
            </a>
          ) : null}
          {maxUrl?.trim() ? (
            <a
              href={maxUrl.trim()}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] flex-1 rounded-full border-2 border-[#7c3aed] bg-[#7c3aed]/[0.08] px-3 py-2 text-center text-[11px] font-semibold leading-tight text-[#5b21b6] transition hover:bg-[#7c3aed]/12 sm:min-h-0 sm:min-w-[7rem] sm:flex-none sm:px-4 sm:py-2.5 sm:text-sm"
            >
              MAX
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );

  if (!mounted) return null;
  return createPortal(bar, document.body);
}
