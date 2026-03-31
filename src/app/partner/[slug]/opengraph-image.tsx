import { readFile } from "fs/promises";
import { join } from "path";
import { ImageResponse } from "next/og";
import { getPartnerBySlug } from "@/lib/catalog";

export const alt = "Оксана Худякова — партнёр Greenleaf";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

async function avatarToDataUrl(avatarPath: string): Promise<string | null> {
  try {
    const rel = avatarPath.replace(/^\//, "");
    const buf = await readFile(join(process.cwd(), "public", rel));
    const mime = rel.endsWith(".png")
      ? "image/png"
      : rel.endsWith(".webp")
        ? "image/webp"
        : "image/jpeg";
    return `data:${mime};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

/** Превью ссылки в Telegram / WhatsApp — то же фото, что и на сайте. */
export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const partner = getPartnerBySlug(slug);
  const name = partner?.name ?? "Greenleaf";
  const city = partner?.city ?? "";

  const avatarDataUrl = partner?.avatar
    ? await avatarToDataUrl(partner.avatar)
    : null;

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
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "flex-start",
          gap: 48,
          background: "linear-gradient(145deg, #14532d 0%, #15803d 45%, #4ade80 100%)",
          color: "#f0fdf4",
          padding: 56,
        }}
      >
        {avatarDataUrl ? (
          <img
            src={avatarDataUrl}
            width={300}
            height={300}
            alt=""
            style={{
              borderRadius: 150,
              objectFit: "cover",
              objectPosition: "76% 22%",
              flexShrink: 0,
            }}
          />
        ) : null}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            flex: 1,
            minWidth: 0,
          }}
        >
          <div
            style={{
              fontSize: 52,
              fontWeight: 700,
              lineHeight: 1.2,
              maxWidth: 720,
            }}
          >
            {name}
          </div>
          {city ? (
            <div style={{ fontSize: 34, marginTop: 16, opacity: 0.95 }}>
              {city}
            </div>
          ) : null}
          <div style={{ fontSize: 26, marginTop: 28, opacity: 0.9 }}>
            Официальный партнёр Greenleaf
          </div>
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
