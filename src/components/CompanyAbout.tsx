import type { CompanyBlock } from "@/lib/types";

type Props = {
  blocks: CompanyBlock[];
};

export function CompanyAbout({ blocks }: Props) {
  if (!blocks?.length) return null;
  return (
    <section className="border-b border-black/5 bg-white py-12">
      <div className="mx-auto max-w-6xl px-4">
        <div className="rounded-2xl border border-[var(--brand)]/20 bg-gradient-to-r from-[var(--brand-light)] to-white px-6 py-4 text-center shadow-sm">
          <h2 className="font-serif text-lg font-semibold tracking-wide text-[var(--brand)] md:text-xl">
            О компании Greenleaf
          </h2>
        </div>
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {blocks.map((b) => (
            <div key={b.id} className="text-center">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-[#b91c1c]">
                {b.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-black/75">{b.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
