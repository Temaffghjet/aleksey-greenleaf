/** Форматирование российского номера для отображения (+7 XXX XXX-XX-XX) */
export function formatRuPhoneDisplay(phone: string): string {
  const d = phone.replace(/\D/g, "");
  if (d.length === 11 && d.startsWith("7")) {
    return `+7 (${d.slice(1, 4)}) ${d.slice(4, 7)}-${d.slice(7, 9)}-${d.slice(9, 11)}`;
  }
  return phone;
}

export function telHref(phone: string): string {
  const normalized = phone.trim().startsWith("+")
    ? phone.trim()
    : `+${phone.replace(/\D/g, "")}`;
  return `tel:${normalized}`;
}

/** Добавляет предзаполненный текст к ссылке wa.me / api.whatsapp.com */
export function whatsappUrlWithPrefilledText(
  whatsappUrl: string,
  text: string,
): string {
  try {
    const u = new URL(whatsappUrl);
    u.searchParams.set("text", text);
    return u.toString();
  } catch {
    return whatsappUrl;
  }
}
