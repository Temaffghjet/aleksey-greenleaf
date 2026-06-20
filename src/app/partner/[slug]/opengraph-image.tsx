import { readFile } from "fs/promises";
import { join } from "path";
import { ImageResponse } from "next/og";
import { getPartnerBySlug } from "@/lib/catalog";

export const alt = "Алексей Матвиенко — партнёр Greenleaf";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function mimeOf(path: string): string {
  return path.endsWith(".png")
    ? "image/png"
    : path.endsWith(".webp")
      ? "image/webp"
      : "image/jpeg";
}

/** Базовый домен сайта (origin), даже если в env указан путь. */
function siteOrigin(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");
  const withProto = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    return new URL(withProto).origin;
  } catch {
    return withProto;
  }
}

/**
 * Картинка из public/ в data-URL.
 * На Vercel функция не видит файлы public через fs — поэтому сначала берём по сети
 * (статика отдаётся с самого домена), а fs.readFile оставляем как запасной путь.
 */
async function imageToDataUrl(publicPath: string): Promise<string | null> {
  const mime = mimeOf(publicPath);

  try {
    const res = await fetch(new URL(publicPath, siteOrigin()));
    if (res.ok) {
      const buf = Buffer.from(await res.arrayBuffer());
      return `data:${mime};base64,${buf.toString("base64")}`;
    }
  } catch {
    /* ниже — запасной путь с диска */
  }

  try {
    const rel = publicPath.replace(/^\//, "");
    const buf = await readFile(join(process.cwd(), "public", rel));
    return `data:${mime};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

/** Превью ссылки в Telegram / мессенджерах — брендовый фон Greenleaf слева, фото и имя партнёра справа. */
export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const partner = getPartnerBySlug(slug);
  const name = partner?.name ?? "Greenleaf";
  const city = partner?.city ?? "";

  const [avatarDataUrl, brandDataUrl] = await Promise.all([
    partner?.avatar ? imageToDataUrl(partner.avatar) : Promise.resolve(null),
    imageToDataUrl("/partner/og-brand.jpg"),
  ]);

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
          background: "linear-gradient(145deg, #14532d 0%, #15803d 55%, #1f9d4d 100%)",
          color: "#f0fdf4",
        }}
      >
        {/* Левая часть — брендовая картинка GREENLEAF, правый текст обрезан кадрированием */}
        <div
          style={{
            width: 624,
            height: "100%",
            display: "flex",
            overflow: "hidden",
            flexShrink: 0,
          }}
        >
          {brandDataUrl ? (
            <img
              src={brandDataUrl}
              width={624}
              height={630}
              alt=""
              style={{
                width: 624,
                height: 630,
                objectFit: "cover",
                objectPosition: "0% 50%",
              }}
            />
          ) : null}
        </div>

        {/* Правая часть — фото партнёра, имя и подпись */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: 48,
            textAlign: "center",
          }}
        >
          {avatarDataUrl ? (
            <img
              src={avatarDataUrl}
              width={210}
              height={210}
              alt=""
              style={{
                borderRadius: 105,
                objectFit: "cover",
                objectPosition: "50% 35%",
                border: "6px solid rgba(240,253,244,0.9)",
              }}
            />
          ) : null}
          <div
            style={{
              fontSize: 46,
              fontWeight: 700,
              lineHeight: 1.15,
              marginTop: 28,
            }}
          >
            {name}
          </div>
          {city ? (
            <div style={{ fontSize: 28, marginTop: 12, opacity: 0.95 }}>
              {city}
            </div>
          ) : null}
          <div style={{ fontSize: 24, marginTop: 20, opacity: 0.9 }}>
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
