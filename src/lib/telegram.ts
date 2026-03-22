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

/** Убираем кавычки из .env, zero-width и лишние пробелы */
function sanitizeEnvValue(raw: string): string {
  let s = raw.replace(/\u200b/g, "").trim();
  if (
    (s.startsWith('"') && s.endsWith('"')) ||
    (s.startsWith("'") && s.endsWith("'"))
  ) {
    s = s.slice(1, -1).trim();
  }
  return s;
}

/** Для API: числовой chat_id передаём числом (как в примерах Telegram), иначе строка (@username) */
function chatIdForApi(id: string): string | number {
  if (/^-?\d+$/.test(id)) {
    const n = Number(id);
    if (Number.isSafeInteger(n)) return n;
  }
  return id;
}

/**
 * Все чаты для уведомлений. Объединяем переменные, чтобы второй ID не терялся,
 * если на Vercel задан только TELEGRAM_CHAT_ID + TELEGRAM_CHAT_ID_EXTRA.
 */
export function getTelegramChatIds(): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  const sources = [
    process.env.TELEGRAM_CHAT_IDS,
    process.env.TELEGRAM_CHAT_ID,
    process.env.TELEGRAM_CHAT_ID_EXTRA,
  ];
  for (const raw of sources) {
    if (!raw?.trim()) continue;
    const cleaned = sanitizeEnvValue(raw);
    for (const part of cleaned.split(/[\s,;\uFF0C]+/)) {
      const id = part.replace(/\u200b/g, "").trim();
      if (id && !seen.has(id)) {
        seen.add(id);
        out.push(id);
      }
    }
  }
  return out;
}

async function parseTelegramError(res: Response, bodyText: string): Promise<string> {
  try {
    const j = JSON.parse(bodyText) as {
      description?: string;
      error_code?: number;
    };
    if (j.description) {
      return `${j.error_code ?? res.status}: ${j.description}`;
    }
  } catch {
    /* ignore */
  }
  return `${res.status}: ${bodyText.slice(0, 300)}`;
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

  console.log(
    "[telegram] рассылка в чаты:",
    chatIds.join(", "),
    "(если второй не получает — смотрите ошибку ниже; часто 403: этот пользователь не нажал /start у бота)",
  );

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
    const chatParam = chatIdForApi(chatId);
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatParam,
        text,
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
    });

    const rawBody = await res.text();
    if (res.ok) {
      sent += 1;
      console.log("[telegram] ok chat_id=", chatId);
    } else {
      const msg = await parseTelegramError(res, rawBody);
      errors.push(`chat_id=${chatId}: ${msg}`);
      console.error("[telegram] ошибка для chat_id=", chatId, msg);
    }
  }

  if (sent === 0) {
    return { ok: false, error: errors.join(" | ") || "Не удалось отправить" };
  }
  if (errors.length > 0) {
    console.error(
      "[telegram] не во все чаты дошло. Частые причины: пользователь с этим id не открыл диалог с ботом и не нажал /start; неверный chat_id; бот заблокирован. Детали:",
      errors.join(" | "),
    );
  }
  return { ok: true };
}
