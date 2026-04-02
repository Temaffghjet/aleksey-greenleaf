"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { formatRuPhoneDisplay } from "@/lib/contact";
import type { Partner } from "@/lib/types";

type Props = {
  partner: Partner;
  className?: string;
  children: React.ReactNode;
};

/**
 * Перед витриной МойСклад: ФИО и телефон партнёра, в комментарии — код ru… и данные заказчика, номер заказа Оксане.
 */
export function StockCatalogLink({ partner, className, children }: Props) {
  const url = partner.stockCatalogUrl?.trim();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!url) return null;

  const phoneDisplay = partner.phone
    ? formatRuPhoneDisplay(partner.phone)
    : null;

  const modal = open ? (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div
        className="max-h-[min(90vh,32rem)] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="stock-catalog-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          id="stock-catalog-title"
          className="text-lg font-bold text-[var(--foreground)]"
        >
          Как оформить заказ на витрине
        </h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-relaxed text-black/80">
          <li>
            <strong>При оформлении заказа</strong> укажите данные партнёра:{" "}
            <strong>ФИО — {partner.name}</strong>
            {phoneDisplay ? (
              <>
                , <strong>телефон партнёра — {phoneDisplay}</strong>
              </>
            ) : null}
            . Так сервис поймёт, что заказ идёт через меня.
          </li>
          <li>
            <strong>В комментарии к заказу</strong> напишите:{" "}
            <strong>код партнёра {partner.refCode}</strong>,{" "}
            <strong>фамилию и имя заказчика</strong>,{" "}
            <strong>контактный телефон заказчика</strong> — чтобы не перепутали,
            кому звонить.
          </li>
          <li>
            <strong>После оформления</strong> в системе появится{" "}
            <strong>номер заказа</strong> — обязательно{" "}
            <strong>сообщите его мне</strong> в Telegram или WhatsApp, чтобы я
            могла отследить и сопроводить заказ.
          </li>
          <li>
            Цены на витрине — <strong>партнёрские</strong>. Если вы не партнёр
            сети Greenleaf, розничная цена обычно{" "}
            <strong>примерно в 2 раза выше</strong> — итог уточняйте у меня{" "}
            <strong>до оплаты</strong>.
          </li>
        </ol>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            className="rounded-full border border-black/15 px-5 py-2.5 text-sm font-medium text-black/70 transition hover:bg-black/[0.04]"
            onClick={() => setOpen(false)}
          >
            Закрыть
          </button>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-full bg-[#2563eb] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1d4ed8]"
            onClick={() => setOpen(false)}
          >
            Перейти к витрине
          </a>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {children}
      </button>
      {mounted && typeof document !== "undefined"
        ? createPortal(modal, document.body)
        : null}
    </>
  );
}
