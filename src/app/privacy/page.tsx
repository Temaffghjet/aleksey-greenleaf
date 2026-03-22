import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Политика конфиденциальности",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl flex-1 px-4 py-12">
      <Link href="/" className="text-sm text-[var(--brand)] hover:underline">
        ← На главную
      </Link>
      <h1 className="mt-6 text-2xl font-bold">
        Политика конфиденциальности
      </h1>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-black/75">
        <p>
          Настоящая политика описывает порядок обработки персональных данных при
          использовании витрины партнёра и отправке заявок через форму на сайте.
        </p>
        <p>
          При отправке формы вы передаёте имя, телефон и при желании контакт в
          Telegram и комментарий к заказу. Эти данные используются исключительно
          для связи с вами по заявке и не передаются третьим лицам, за
          исключением случаев, предусмотренных законом.
        </p>
        <p>
          Вы можете запросить удаление или уточнение данных, написав партнёру в
          мессенджер, указанный на сайте.
        </p>
      </div>
    </main>
  );
}
