import type { Product } from "@/lib/types";

type Props = {
  product: Product;
  compact?: boolean;
};

function moneyRub(n: number) {
  if (n <= 0) return "—";
  return `${n} ₽`;
}

function pvText(n: number) {
  if (n <= 0) return "—";
  return String(n).replace(".", ",");
}

export function PriceBlock({ product, compact }: Props) {
  const missing =
    product.retailPrice <= 0 &&
    product.partnerPrice <= 0 &&
    product.pv <= 0;

  return (
    <div
      className={
        compact
          ? "flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm"
          : "space-y-1 rounded-xl bg-black/[0.03] p-4"
      }
    >
      <div className={compact ? "" : "flex flex-wrap gap-4"}>
        <p>
          <span className="text-black/50">Розница:</span>{" "}
          <span className="font-semibold tabular-nums">
            {moneyRub(product.retailPrice)}
          </span>
        </p>
        <p>
          <span className="text-black/50">Партнёр:</span>{" "}
          <span className="font-semibold text-[var(--brand)] tabular-nums">
            {moneyRub(product.partnerPrice)}
          </span>
        </p>
        <p>
          <span className="text-black/50">PV:</span>{" "}
          <span className="font-medium tabular-nums">{pvText(product.pv)}</span>
        </p>
      </div>
      {!compact && missing ? (
        <p className="text-xs text-black/45">
          В выгрузке каталога для этой позиции нет цены (на исходном сайте цена
          была только у первого товара на странице категории). Уточните стоимость
          у партнёра при заказе.
        </p>
      ) : null}
      {!compact ? (
        <p className="text-xs text-black/45">Артикул: {product.sku}</p>
      ) : null}
    </div>
  );
}
