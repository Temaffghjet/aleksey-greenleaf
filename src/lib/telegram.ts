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

function sourceLabelRu(source: string): string {
  if (source === "become_partner") return "Стать партнёром";
  if (source === "lead_form") return "Заказ / консультация";
  return source;
}

/** Список чатов: TELEGRAM_CHAT_IDS=id1,id2 или один TELEGRAM_CHAT_ID */
export function getTelegramChatIds(): string[] {
  const multi = process.env.TELEGRAM_CHAT_IDS?.split(/[,;\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (multi?.length) return multi;
  const single = process.env.TELEGRAM_CHAT_ID?.trim();
  return single ? [single] : [];
}

export async function sendLeadToTelegram(payload: LeadPayload): Promise<{
  ok: boolean;
  error?: string;
}> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatIds = getTelegramChatIds();
  if (!token || !chatIds.length) {
    return { ok: false, error: "Telegram не настроен" };
  }

  const headline =
    payload.source === "become_partner"
      ? "<b>Заявка: стать партнёром</b>"
      : "<b>Новая заявка с сайта</b>";

  const lines = [
    headline,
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
    lines.push(
      `<b>Источник:</b> ${escapeHtml(sourceLabelRu(payload.source))}`,
    );
  }

  const text = lines.join("\n");
  const url = `https://api.telegram.org/bot${token}/sendMessage`;

  const errors: string[] = [];
  let sent = 0;
  for (const chatId of chatIds) {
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

    if (res.ok) {
      sent += 1;
    } else {
      const errText = await res.text();
      errors.push(`${chatId}: ${errText.slice(0, 120)}`);
    }
  }

  if (sent === 0) {
    return { ok: false, error: errors.join(" | ") || "Не удалось отправить" };
  }
  if (errors.length > 0) {
    console.warn("[telegram] Часть чатов не получила сообщение:", errors);
  }
  return { ok: true };
}
