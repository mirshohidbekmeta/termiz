/* Vercel Serverless Function: POST /api/order
 * Buyurtma, xabar va obunani Telegram botga yuboradi.
 * Muhit o'zgaruvchilari (Vercel > Settings > Environment Variables):
 *   TELEGRAM_BOT_TOKEN  — @BotFather bergan token
 *   TELEGRAM_CHAT_ID    — buyurtmalar keladigan chat/guruh/kanal ID
 */
const products = require("../data/products.json");

const esc = s => String(s ?? "").replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
const clip = (s, n) => String(s ?? "").trim().slice(0, n);
const money = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " so'm";
const PHONE = /^(\+?998)?\d{9}$/;

const rate = new Map(); // oddiy IP cheklovi (har bir serverless nusxa uchun)
function limited(ip) {
  const now = Date.now(), arr = (rate.get(ip) || []).filter(t => now - t < 60000);
  arr.push(now); rate.set(ip, arr); return arr.length > 8;
}

async function telegram(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return { ok: false, code: "not_configured" };
  const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chat, text, parse_mode: "HTML", disable_web_page_preview: true })
  });
  return r.ok ? { ok: true } : { ok: false, code: "telegram_error" };
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ ok: false, code: "method_not_allowed" });
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
  if (limited(ip)) return res.status(429).json({ ok: false, code: "too_many_requests" });

  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = null; } }
  if (!b || typeof b !== "object") return res.status(400).json({ ok: false, code: "bad_request" });

  try {
    let text, orderNo;
    if (b.type === "order") {
      const c = b.customer || {};
      const cust = { firstName: clip(c.firstName, 60), lastName: clip(c.lastName, 60), phone: clip(c.phone, 20).replace(/[\s\-()]/g, ""), region: clip(c.region, 60), city: clip(c.city, 80), address: clip(c.address, 200), comment: clip(c.comment, 500) };
      if (!cust.firstName || !cust.lastName || !cust.region || !cust.city || !cust.address || !PHONE.test(cust.phone))
        return res.status(400).json({ ok: false, code: "invalid_customer" });
      if (!Array.isArray(b.items) || !b.items.length || b.items.length > 40) return res.status(400).json({ ok: false, code: "invalid_items" });
      let total = 0; const lines = [];
      for (const it of b.items) {
        const p = products.find(x => x.id === Number(it.id)), qty = Math.floor(Number(it.qty));
        if (!p || !(qty >= 1 && qty <= 99)) return res.status(400).json({ ok: false, code: "invalid_items" });
        total += p.price * qty; lines.push(`• ${esc(p.name.uz)} — ${qty} × ${money(p.price)} = ${money(p.price * qty)}`);
      }
      orderNo = "TH-" + new Date().toISOString().slice(2, 10).replace(/-/g, "") + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
      text = `🛒 <b>Yangi buyurtma ${orderNo}</b>\n\n👤 ${esc(cust.firstName)} ${esc(cust.lastName)}\n📞 ${esc(cust.phone)}\n📍 ${esc(cust.region)}, ${esc(cust.city)}, ${esc(cust.address)}\n\n${lines.join("\n")}\n\n💰 <b>Jami: ${money(total)}</b>` + (cust.comment ? `\n\n💬 ${esc(cust.comment)}` : "");
    } else if (b.type === "message") {
      const name = clip(b.name, 80), phone = clip(b.phone, 20).replace(/[\s\-()]/g, ""), msg = clip(b.text, 800);
      if (!name || !msg || !PHONE.test(phone)) return res.status(400).json({ ok: false, code: "invalid_message" });
      text = `✉️ <b>Yangi xabar</b>\n\n👤 ${esc(name)}\n📞 ${esc(phone)}\n\n${esc(msg)}`;
    } else if (b.type === "subscribe") {
      const em = clip(b.email, 120);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) return res.status(400).json({ ok: false, code: "invalid_email" });
      text = `📰 <b>Yangi obunachi</b>\n${esc(em)}`;
    } else return res.status(400).json({ ok: false, code: "bad_request" });

    const r = await telegram(text);
    if (!r.ok) return res.status(r.code === "not_configured" ? 503 : 502).json({ ok: false, code: r.code });
    return res.status(200).json({ ok: true, orderNo });
  } catch (e) {
    return res.status(500).json({ ok: false, code: "server_error" });
  }
};
