import { promises as fs } from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { getTelegramChatIds, sendLeadToTelegram } from "@/lib/telegram";
import { getSupabaseAdmin } from "@/lib/supabase-server";

const isVercel = () => Boolean(process.env.VERCEL);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      partnerId,
      productId,
      productName,
      name,
      phone,
      telegram,
      comment,
      ref,
      source,
    } = body as Record<string, string | undefined>;

    if (!name?.trim() || !phone?.trim()) {
      return NextResponse.json(
        { error: "Укажите имя и телефон" },
        { status: 400 },
      );
    }

    const entry = {
      partnerId: partnerId ?? null,
      productId: productId ?? null,
      name: name.trim(),
      phone: phone.trim(),
      telegram: telegram?.trim() ?? null,
      comment: comment?.trim() ?? null,
      ref: ref?.trim() ?? null,
      source: source ?? "site",
      status: "new",
      createdAt: new Date().toISOString(),
    };

    let savedToDb = false;
    let dbError: string | null = null;

    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { error } = await supabase.from("leads").insert({
        partner_id: entry.partnerId,
        product_id: entry.productId,
        name: entry.name,
        phone: entry.phone,
        telegram: entry.telegram,
        comment: entry.comment,
        ref: entry.ref,
        source: entry.source,
        status: entry.status,
      });
      if (error) {
        dbError = error.message;
        console.error("[leads] Supabase:", error);
      } else {
        savedToDb = true;
      }
    } else if (!isVercel()) {
      try {
        const file = path.join(process.cwd(), "data", "leads.json");
        let existing: unknown[] = [];
        try {
          const raw = await fs.readFile(file, "utf-8");
          existing = JSON.parse(raw) as unknown[];
        } catch {
          existing = [];
        }
        existing.push(entry);
        await fs.writeFile(file, JSON.stringify(existing, null, 2), "utf-8");
        savedToDb = true;
      } catch (e) {
        console.error("[leads] file:", e);
        dbError = "file_write_failed";
      }
    } else {
      /* Vercel без Supabase: файловая система только для чтения */
      dbError = "supabase_not_configured";
    }

    const tg = await sendLeadToTelegram({
      name: entry.name,
      phone: entry.phone,
      telegram: entry.telegram,
      comment: entry.comment,
      partnerId: entry.partnerId,
      productId: entry.productId,
      productName: productName?.trim() ?? null,
      ref: entry.ref,
      source: entry.source ?? undefined,
    });
    const telegramOk = tg.ok;
    if (!telegramOk && process.env.TELEGRAM_BOT_TOKEN) {
      console.error("[leads] Telegram:", tg.error);
    }

    const hasTelegram =
      Boolean(process.env.TELEGRAM_BOT_TOKEN) &&
      getTelegramChatIds().length > 0;
    const notified = telegramOk;

    if (savedToDb || notified) {
      return NextResponse.json({
        ok: true,
        saved: savedToDb,
        notified,
      });
    }

    /* На Vercel без Supabase и без Telegram — сохранять некуда */
    if (!supabase && isVercel() && !hasTelegram) {
      return NextResponse.json(
        {
          error:
            "Сервер не настроен: добавьте в Vercel переменные SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY и/или TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID (или TELEGRAM_CHAT_IDS).",
        },
        { status: 503 },
      );
    }

    if (isVercel()) {
      return NextResponse.json(
        {
          error:
            "Заявка не отправлена. Проверьте в Vercel переменные TELEGRAM_BOT_TOKEN и TELEGRAM_CHAT_ID (или TELEGRAM_CHAT_IDS), а также что пользователь с chat_id нажал /start у бота.",
          detail: tg.error ?? dbError ?? undefined,
        },
        { status: 503 },
      );
    }

    return NextResponse.json(
      {
        error: "Не удалось сохранить заявку",
        detail:
          process.env.NODE_ENV === "development" && dbError
            ? dbError
            : undefined,
      },
      { status: 500 },
    );
  } catch (e) {
    console.error("[leads]", e);
    return NextResponse.json({ error: "Не удалось сохранить" }, { status: 500 });
  }
}
