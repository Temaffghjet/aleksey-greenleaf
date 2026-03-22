"use client";

import Image from "next/image";
import { useState } from "react";
import type { BrandInfo } from "@/lib/types";

type Props = {
  brands: BrandInfo[];
};

export function BrandsSection({ brands }: Props) {
  const [activeId, setActiveId] = useState(brands[0]?.id ?? "");
  const active = brands.find((b) => b.id === activeId) ?? brands[0];
  if (!brands.length) return null;

  return (
    <section className="border-b border-black/5 bg-[#faf9f6] py-12">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="text-center font-serif text-2xl font-semibold text-[var(--foreground)]">
          Бренды компании
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-center text-sm text-black/60">
          Нажмите на бренд, чтобы прочитать описание — как на оригинальной
          витрине.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-2 md:gap-3">
          {brands.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setActiveId(b.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-wide transition md:text-sm ${
                activeId === b.id
                  ? "bg-[var(--brand)] text-white shadow-md"
                  : "bg-white text-[var(--brand)] ring-1 ring-[var(--brand)]/30 hover:bg-[var(--brand-light)]"
              }`}
            >
              {b.name}
            </button>
          ))}
        </div>
        {active ? (
          <div className="mx-auto mt-10 max-w-3xl rounded-2xl border border-black/5 bg-white p-6 shadow-sm md:flex md:gap-8 md:p-8">
            {active.imageUrl ? (
              <div className="relative mx-auto mb-4 h-40 w-40 shrink-0 md:mb-0 md:h-48 md:w-48">
                <Image
                  src={active.imageUrl}
                  alt={active.name}
                  fill
                  className="object-contain"
                  sizes="192px"
                />
              </div>
            ) : null}
            <div>
              <h3 className="text-lg font-bold text-[var(--brand)]">
                {active.name}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-black/75">
                {active.description}
              </p>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
