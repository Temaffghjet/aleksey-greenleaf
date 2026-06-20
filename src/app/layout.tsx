import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { LINK_DESCRIPTION } from "@/lib/link-description";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrlRaw =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

function withProtocol(url: string) {
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

/**
 * Базовый адрес для метатегов — ТОЛЬКО домен (origin), без пути.
 * Если в NEXT_PUBLIC_SITE_URL случайно указан путь (например …/partner/slug),
 * иначе og:image/og:url задваивают путь и превью ссылки в мессенджерах ломается.
 */
function toOrigin(url: string): string {
  try {
    return new URL(url).origin;
  } catch {
    return url;
  }
}

const siteUrl = toOrigin(withProtocol(siteUrlRaw.trim()));

const defaultTitle = "Алексей Матвиенко — каталог Greenleaf";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: defaultTitle,
  description: LINK_DESCRIPTION,
  openGraph: {
    title: defaultTitle,
    description: LINK_DESCRIPTION,
    type: "website",
    siteName: "Алексей Матвиенко · Greenleaf",
    locale: "ru_RU",
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: LINK_DESCRIPTION,
  },
  /** Иконка вкладки: `app/icon.svg` (конвенция Next.js) */
};

/** safe-area для нижней панели и модалок на iPhone / в браузере */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ru"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
