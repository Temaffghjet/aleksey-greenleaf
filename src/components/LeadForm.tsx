"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";

type Props = {
  open: boolean;
  onClose: () => void;
  partnerId: string;
  productId?: string | null;
  productName?: string | null;
  refCode?: string | null;
  partnerName?: string | null;
  partnerAvatarUrl?: string | null;
  /** В API/telegram: become_partner | lead_form */
  source?: "lead_form" | "become_partner";
};

export function LeadForm({
  open,
  onClose,
  partnerId,
  productId,
  productName,
  refCode,
  partnerName,
  partnerAvatarUrl,
  source = "lead_form",
}: Props) {
  const [mounted, setMounted] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [telegram, setTelegram] = useState("");
  const [comment, setComment] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  /** После успешной отправки `done` остаётся true — при следующем открытии снова показываем форму */
  useLayoutEffect(() => {
    if (!open) return;
    setDone(false);
    setError(null);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSending(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          partnerId,
          productId: productId ?? undefined,
          productName: productName ?? undefined,
          name,
          phone,
          telegram,
          comment,
          ref: refCode ?? undefined,
          source,
        }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string; detail?: string };
        const msg = [data.error, data.detail].filter(Boolean).join(" — ");
        throw new Error(msg || "Ошибка отправки");
      }
      setDone(true);
      setName("");
      setPhone("");
      setTelegram("");
      setComment("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка");
    } finally {
      setSending(false);
    }
  }

  if (!open || !mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-end justify-center sm:items-center sm:p-4"
      style={{
        paddingTop: "max(0.75rem, env(safe-area-inset-top))",
        paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))",
        paddingLeft: "max(0.75rem, env(safe-area-inset-left))",
        paddingRight: "max(0.75rem, env(safe-area-inset-right))",
      }}
      role="presentation"
    >
      <button
        type="button"
        className="absolute inset-0 z-0 bg-black/45 backdrop-blur-[2px]"
        aria-label="Закрыть"
        onClick={onClose}
      />
      <div
        className="relative z-10 flex w-full max-w-md min-h-0 max-h-[min(92vh,calc(100dvh-1.5rem))] flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lead-form-title"
      >
        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain p-4 pt-5 sm:p-6">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div className="flex min-w-0 flex-1 gap-3">
              {partnerAvatarUrl ? (
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-black/8 bg-[var(--brand-light)] shadow-sm">
                  <Image
                    src={partnerAvatarUrl}
                    alt={partnerName ? partnerName : "Партнёр"}
                    fill
                    unoptimized
                    className="partner-avatar-fit"
                    sizes="56px"
                  />
                </div>
              ) : null}
              <div className="min-w-0">
                <h2
                  id="lead-form-title"
                  className="text-lg font-semibold text-[var(--foreground)]"
                >
                  {source === "become_partner"
                    ? "Заявка на партнёрство"
                    : "Заявка"}
                </h2>
                {partnerName ? (
                  <p className="mt-0.5 text-sm font-medium text-[var(--brand)]">
                    {partnerName}
                  </p>
                ) : null}
                {productName ? (
                  <p className="mt-1 text-sm text-black/60">{productName}</p>
                ) : (
                  <p className="mt-1 text-sm text-black/60">
                    {source === "become_partner"
                      ? "Оставьте контакты — расскажу варианты сотрудничества и отвечу в Telegram."
                      : "Оставьте контакты — перезвоню или напишу в мессенджер."}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="shrink-0 rounded-full p-1.5 text-black/40 transition hover:bg-black/5 hover:text-black/70"
              aria-label="Закрыть форму"
            >
              ✕
            </button>
          </div>
          {done ? (
            <p className="py-6 text-center text-sm text-[var(--brand)]">
              Спасибо! Заявка отправлена. Скоро свяжусь с вами.
            </p>
          ) : (
            <form onSubmit={submit} className="space-y-3">
              <div>
                <label className="text-xs font-medium text-black/60">Имя *</label>
                <input
                  required
                  className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2 text-sm outline-none focus:border-[var(--brand)]"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Как к вам обращаться"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-black/60">
                  Телефон *
                </label>
                <input
                  required
                  className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2 text-sm outline-none focus:border-[var(--brand)]"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+7 …"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-black/60">
                  Telegram
                </label>
                <input
                  className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2 text-sm outline-none focus:border-[var(--brand)]"
                  value={telegram}
                  onChange={(e) => setTelegram(e.target.value)}
                  placeholder="@username или ссылка"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-black/60">
                  Комментарий
                </label>
                <textarea
                  className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2 text-sm outline-none focus:border-[var(--brand)]"
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder={
                    source === "become_partner"
                      ? "Опыт, город, удобные каналы связи…"
                      : "Количество, удобное время звонка…"
                  }
                />
              </div>
              {error ? (
                <p className="text-sm text-red-600">{error}</p>
              ) : null}
              <button
                type="submit"
                disabled={sending}
                className="w-full rounded-full bg-[var(--brand)] py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
              >
                {sending ? "Отправка…" : "Отправить"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
