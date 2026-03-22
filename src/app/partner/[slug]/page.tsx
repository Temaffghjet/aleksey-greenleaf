import { notFound } from "next/navigation";
import { getCatalog, getPartnerBySlug } from "@/lib/catalog";
import { PartnerShell } from "@/components/PartnerShell";
import type { Metadata } from "next";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ from?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const partner = getPartnerBySlug(slug);
  if (!partner) return { title: "Партнёр не найден" };
  const title = `${partner.name} — ${partner.city} | Greenleaf`;
  const description = partner.tagline;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function PartnerPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { from: fromParam } = await searchParams;
  const partner = getPartnerBySlug(slug);
  if (!partner) notFound();

  const { categories } = getCatalog();

  return (
    <PartnerShell
      partner={partner}
      categories={categories}
      refParam={fromParam ?? null}
    />
  );
}
