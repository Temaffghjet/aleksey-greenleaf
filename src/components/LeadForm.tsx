"use client";

import Image from "next/image";
import { useState } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  partnerId: string;
  productId?: string | null;
  productName?: string | null;
  refCode?: string | null;
  partnerName?: string | null;
  partnerAvatarUrl?: string | null;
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
}: Props) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [telegram, setTelegram] = useState("");
  const [comment, setComment] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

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
          source: "lead_form",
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

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-4">
      <button
        type="button"
        className="absolute inset-0 bg-black/40"
        aria-label="Закрыть"
        onClick={onClose}
      />
      <div
        className="relative flex max-h-[min(92vh,100%)] w-full max-w-md flex-col rounded-t-2xl bg-white shadow-xl sm:max-h-[90vh] sm:rounded-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lead-form-title"
      >
        <div className="max-h-[min(92vh,100%)] overflow-y-auto overscroll-contain p-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-5 sm:p-6 sm:pb-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="flex min-w-0 flex-1 gap-3">
            {partnerAvatarUrl ? (
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-black/8 bg-[var(--brand-light)] shadow-sm">
                <Image
                  src={partnerAvatarUrl}
                  alt={partnerName ? partnerName : "Партнёр"}
                  fill
                  className="object-cover"
                  sizes="56px"
                />
              </div>
            ) : null}
            <div className="min-w-0">
              <h2
                id="lead-form-title"
                className="text-lg font-semibold text-[var(--foreground)]"
              >
                Заявка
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
                  Оставьте контакты — перезвоню или напишу в мессенджер.
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-black/40 hover:bg-black/5 hover:text-black/70"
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
                placeholder="Количество, удобное время звонка…"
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
    </div>
  );
}
