import Image from "next/image";

type Props = {
  slides: string[];
  title?: string;
};

export function PresentationGallery({
  slides,
  title = "Презентация о компании (слайды)",
}: Props) {
  if (!slides?.length) return null;
  return (
    <section className="border-b border-black/5 bg-white py-10">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="text-center font-serif text-xl font-semibold text-[var(--foreground)] md:text-2xl">
          {title}
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-center text-sm text-black/55">
          Фрагмент слайдов с официального каталога — полный набор в исходном
          прайсе на сайте Greenleaf.
        </p>
        <div className="mt-8 flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory">
          {slides.map((src, i) => (
            <div
              key={src}
              className="relative aspect-video w-[min(85vw,480px)] shrink-0 snap-center overflow-hidden rounded-xl bg-black/5 shadow-md"
            >
              <Image
                src={src}
                alt={`Слайд ${i + 1}`}
                fill
                className="object-cover"
                sizes="480px"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
