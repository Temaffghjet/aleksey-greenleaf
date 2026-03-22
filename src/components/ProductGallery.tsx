"use client";

import Image from "next/image";
import { useState } from "react";

type Props = {
  images: string[];
  alt: string;
};

export function ProductGallery({ images, alt }: Props) {
  const list = images.filter(Boolean);
  const [i, setI] = useState(0);
  if (list.length === 0) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-2xl bg-black/5 text-sm text-black/40">
        Нет фото
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-white shadow-sm">
        <Image
          src={list[i]!}
          alt={alt}
          fill
          className="object-contain p-6"
          sizes="(max-width:768px) 100vw, 480px"
          priority
        />
      </div>
      {list.length > 1 ? (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {list.map((src, idx) => (
            <button
              key={src + idx}
              type="button"
              onClick={() => setI(idx)}
              className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 bg-white ${
                idx === i ? "border-[var(--brand)]" : "border-transparent"
              }`}
            >
              <Image
                src={src}
                alt=""
                fill
                className="object-contain p-1"
                sizes="64px"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
