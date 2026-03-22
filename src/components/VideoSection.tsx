"use client";

import type { HeroVideo } from "@/lib/types";

type Props = {
  videos: HeroVideo[];
  title?: string;
};

export function VideoSection({ videos, title = "Видео о компании" }: Props) {
  if (!videos.length) return null;
  return (
    <section className="border-b border-[var(--brand)]/10 bg-gradient-to-b from-white to-[var(--brand-light)]/80 py-10 text-[var(--foreground)]">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="text-center font-serif text-xl font-semibold tracking-wide text-[var(--foreground)] md:text-2xl">
          {title}
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-center text-sm text-black/55">
          Ролики с оригинального каталога: презентации, история бренда и линейки
          продуктов.
        </p>
        <div className="mt-8 grid gap-8 md:grid-cols-2">
          {videos.map((v) => (
            <div
              key={v.src}
              className="overflow-hidden rounded-2xl border border-black/8 bg-white shadow-lg shadow-black/5"
            >
              <p className="border-b border-[var(--brand)]/12 bg-[var(--brand-light)] px-4 py-2.5 text-center text-sm font-medium text-[var(--foreground)]">
                {v.title}
              </p>
              <video
                className="aspect-video w-full"
                controls
                playsInline
                preload="metadata"
                poster={v.poster ?? undefined}
              >
                <source src={v.src} />
                Ваш браузер не поддерживает воспроизведение видео.
              </video>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
