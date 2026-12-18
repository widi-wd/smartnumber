import { NextResponse } from 'next/server';

const BASE = (process.env.PROVIDER_BASE || "").replace(/\/+$/, "");

export async function GET() {
  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(`${BASE}/api/stats`, { cache: 'no-store', signal: controller.signal });
    clearTimeout(t);
    const data = await res.json();
    return NextResponse.json({
      enabled_ranges: data.enabled_ranges ?? 0,
      total_stock: data.total_stock ?? 0,
      total_otps: data.total_otps ?? 0,
      recent_otps_24h: data.recent_otps_24h ?? 0,
    });
  } catch {
    return NextResponse.json({ error: "Data statistik tidak tersedia" }, { status: 502 });
  }
}
