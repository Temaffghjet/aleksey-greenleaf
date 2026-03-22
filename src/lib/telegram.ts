type LeadPayload = {
  name: string;
  phone: string;
  telegram?: string | null;
  comment?: string | null;
  partnerId?: string | null;
  productId?: string | null;
  productName?: string | null;
  ref?: string | null;
  source?: string | null;
};

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export async function sendLeadToTelegram(payload: LeadPayload): Promise<{
  ok: boolean;
  error?: string;
}> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    return { ok: false, error: "Telegram не настроен" };
  }

  const lines = [
    "<b>Новая заявка с сайта</b>",
    "",
    `<b>Имя:</b> ${escapeHtml(payload.name)}`,
    `<b>Телефон:</b> ${escapeHtml(payload.phone)}`,
  ];
  if (payload.telegram?.trim()) {
    lines.push(`<b>Telegram:</b> ${escapeHtml(payload.telegram.trim())}`);
  }
  if (payload.productName?.trim()) {
    lines.push(`<b>Товар:</b> ${escapeHtml(payload.productName.trim())}`);
  } else if (payload.productId) {
    lines.push(`<b>ID товара:</b> ${escapeHtml(payload.productId)}`);
  }
  if (payload.comment?.trim()) {
    lines.push(`<b>Комментарий:</b> ${escapeHtml(payload.comment.trim())}`);
  }
  if (payload.partnerId) {
    lines.push(`<b>Партнёр:</b> ${escapeHtml(payload.partnerId)}`);
  }
  if (payload.ref?.trim()) {
    lines.push(`<b>Ref:</b> ${escapeHtml(payload.ref.trim())}`);
  }
  if (payload.source) {
    lines.push(`<b>Источник:</b> ${escapeHtml(payload.source)}`);
  }

  const text = lines.join("\n");
  const url = `https://api.telegram.org/bot${token}/sendMessage`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      disable_web_page_preview: true,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    return { ok: false, error: errText.slice(0, 200) };
  }
  return { ok: true };
}
