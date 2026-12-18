import { NextResponse } from "next/server";

const BASE = (process.env.PROVIDER_BASE || "").replace(/\/+$/, "");

export async function GET() {
  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(`${BASE}/api/sms?page=1&limit=3`, {
      cache: "no-store",
      signal: controller.signal,
    });
    clearTimeout(t);
    const data = await res.json();
    const messages = data.data || data.messages || [];
    return NextResponse.json({ messages: Array.isArray(messages) ? messages.slice(0, 3) : [] });
  } catch {
    return NextResponse.json({ messages: [] });
  }
}
