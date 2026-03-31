import Image from "next/image";
import type { Partner } from "@/lib/types";

type Props = {
  /** Один путь `partner.avatar` из catalog.json — то же фото в шапке и в подвале */
  partner: Pick<Partner, "avatar" | "name">;
  /** По умолчанию как в хедере/футере: 80px */
  sizePx?: 60 | 80;
};

export function PartnerAvatar({ partner, sizePx = 80 }: Props) {
  const box =
    sizePx === 60 ? "h-[60px] w-[60px]" : "h-20 w-20";
  const sizes = `${sizePx}px`;

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full border-2 border-[var(--brand)]/25 ring-1 ring-black/[0.06] ${box}`}
    >
      <Image
        src={partner.avatar}
        alt={partner.name}
        fill
        unoptimized
        className="partner-avatar-fit-small"
        sizes={sizes}
      />
    </div>
  );
}
