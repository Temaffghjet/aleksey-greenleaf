import { promises as fs } from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { sendLeadToTelegram } from "@/lib/telegram";
import { getSupabaseAdmin } from "@/lib/supabase-server";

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
        console.error("[leads] Supabase:", error);
        return NextResponse.json(
          { error: "Не удалось сохранить заявку" },
          { status: 500 },
        );
      }
    } else {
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
    if (!tg.ok && process.env.TELEGRAM_BOT_TOKEN) {
      console.error("[leads] Telegram:", tg.error);
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[leads]", e);
    return NextResponse.json({ error: "Не удалось сохранить" }, { status: 500 });
  }
}
