import { ImageResponse } from "next/og";
import { getPartnerBySlug } from "@/lib/catalog";

export const alt = "Greenleaf — партнёр";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Новый og:image заставляет Telegram/WhatsApp пересобрать превью после деплоя. */
export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const partner = getPartnerBySlug(slug);
  const name = partner?.name ?? "Greenleaf";
  const city = partner?.city ?? "";

  /** Noto Sans 700 — кириллица (URL из fonts.googleapis.com/css2?family=Noto+Sans:wght@700) */
  const font = await fetch(
    "https://fonts.gstatic.com/s/notosans/v42/o-0mIpQlx3QUlC5A4PNB6Ryti20_6n1iPHjcz6L1SoM-jCpoiyAaBN9d.ttf",
  ).then((res) => res.arrayBuffer());

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(145deg, #14532d 0%, #15803d 45%, #4ade80 100%)",
          color: "#f0fdf4",
          padding: 48,
        }}
      >
        <div
          style={{
            fontSize: 52,
            fontWeight: 700,
            textAlign: "center",
            lineHeight: 1.2,
            maxWidth: 1000,
          }}
        >
          {name}
        </div>
        {city ? (
          <div style={{ fontSize: 36, marginTop: 20, opacity: 0.95 }}>{city}</div>
        ) : null}
        <div style={{ fontSize: 28, marginTop: 36, opacity: 0.9 }}>
          Официальный партнёр Greenleaf
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "Noto Sans",
          data: font,
          style: "normal",
          weight: 700,
        },
      ],
    },
  );
}
