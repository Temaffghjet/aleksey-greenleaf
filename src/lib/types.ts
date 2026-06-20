export type Category = {
  id: string;
  slug: string;
  title: string;
  sortOrder: number;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  sku: string;
  brand: string;
  shortDescription: string;
  fullDescription: string;
  composition: string;
  howToUse: string;
  volume: string;
  retailPrice: number;
  partnerPrice: number;
  pv: number;
  categoryId: string;
  tags: string[];
  images: string[];
  videoUrl: string | null;
  active: boolean;
  sortOrder: number;
};

export type HeroVideo = {
  title: string;
  src: string;
  poster?: string | null;
};

export type CompanyBlock = {
  id: string;
  title: string;
  body: string;
};

export type BrandInfo = {
  id: string;
  name: string;
  description: string;
  imageUrl?: string | null;
};

export type Partner = {
  id: string;
  slug: string;
  name: string;
  city: string;
  avatar: string;
  tagline: string;
  about: string;
  whyMe: string;
  /** E.164, например +79089286912 — для звонка и подстановки в мессенджеры */
  phone?: string;
  telegramUrl: string;
  /** Необязательно — если не задано, кнопка WhatsApp не показывается */
  whatsappUrl?: string | null;
  /** Ссылка на профиль / чат в мессенджере MAX (например https://max.ru/username) */
  maxUrl?: string | null;
  /** Ссылка «Стать партнёром»; если не задана — открывается WhatsApp с текстом заявки */
  becomePartnerUrl?: string | null;
  /** Публичная витрина с актуальным наличием (например МойСклад) */
  stockCatalogUrl?: string | null;
  refCode: string;
  /** @deprecated используйте heroVideos */
  videoEmbedUrl: string | null;
  /** Видео о компании (файлы с оригинального каталога) */
  heroVideos?: HeroVideo[];
  /** Стратегия, миссия, ценности, программа */
  companyBlocks?: CompanyBlock[];
  /** Бренды сети Greenleaf */
  brands?: BrandInfo[];
  /** Слайды презентации «о компании» */
  presentationSlides?: string[];
  /** Навигация как на оригинальном сайте — ведёт к #catalog */
  catalogNavLabels?: string[];
};

export type CatalogData = {
  partner: Partner;
  categories: Category[];
  products: Product[];
};
