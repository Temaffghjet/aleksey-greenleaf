type Props = {
  labels: string[];
};

export function CatalogNavStrip({ labels }: Props) {
  if (!labels?.length) return null;
  return (
    <section className="border-b border-[var(--brand)]/10 bg-gradient-to-b from-[var(--brand-light)] to-white py-10 text-[var(--foreground)]">
      <div className="mx-auto max-w-4xl px-4 text-center">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-[var(--brand)]/60">
          Направления каталога
        </p>
        <h2 className="mt-2 font-serif text-lg font-semibold text-[var(--foreground)] md:text-xl">
          Продукция Greenleaf
        </h2>
        <ul className="mt-6 space-y-2 text-sm text-black/75">
          {labels.map((label) => (
            <li key={label}>
              <a
                href="#catalog"
                className="font-medium text-[var(--brand)] transition hover:text-[var(--foreground)] hover:underline"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-xs text-black/45">
          Ниже — демо-каталог с ценами и карточками товаров; полный ассортимент
          совпадает с разделами оригинального прайса.
        </p>
      </div>
    </section>
  );
}
