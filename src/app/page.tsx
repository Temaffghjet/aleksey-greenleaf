import Link from "next/link";

/** Редирект с `/` задан в `next.config.ts` (надёжнее на Vercel). Здесь — запасная ссылка. */
export default function Home() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4">
      <p className="text-sm text-black/60">Перенаправление на витрину…</p>
      <Link
        href="/partner/marina-sokolnikova"
        className="rounded-full bg-[var(--brand)] px-6 py-3 text-sm font-semibold text-white"
      >
        Открыть каталог партнёра
      </Link>
    </div>
  );
}
