import Link from "next/link";
import { notFound } from "next/navigation";
import { getPartnerBySlug, getProductBySlug } from "@/lib/catalog";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { withRef } from "@/lib/links";
import type { Metadata } from "next";

type Props = {
  params: Promise<{ slug: string; productSlug: string }>;
  searchParams: Promise<{ from?: string }>;
};

/** Next 16 отдаёт динамические сегменты percent-кодированными — декодируем для поиска по slug. */
function decodeSlug(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { productSlug } = await params;
  const product = getProductBySlug(decodeSlug(productSlug));
  if (!product) return { title: "Товар" };
  return {
    title: `${product.name} | Greenleaf`,
    description: product.shortDescription,
  };
}

export default async function ProductPage({ params, searchParams }: Props) {
  const { slug, productSlug } = await params;
  const { from: fromParam } = await searchParams;
  const partner = getPartnerBySlug(slug);
  const product = getProductBySlug(decodeSlug(productSlug));
  if (!partner || !product) notFound();

  const refEffective = fromParam ?? partner.refCode;
  const back = withRef(`/partner/${partner.slug}`, refEffective);

  return (
    <>
      <Header partner={partner} refParam={refEffective} />
      <main className="mx-auto max-w-6xl flex-1 px-4 py-8">
        <Link
          href={back}
          className="text-sm text-[var(--brand)] hover:underline"
        >
          ← К каталогу
        </Link>
        <article className="mt-6">
          <ProductDetailClient
            product={product}
            partner={partner}
            refParam={fromParam ?? null}
          />
        </article>
      </main>
      <Footer partner={partner} refParam={refEffective} />
      <div className="h-12" />
    </>
  );
}
