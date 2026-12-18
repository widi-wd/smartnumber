import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { supabaseAdmin } from "@/lib/supabase";
import { fetchFreshCandidates, getLastFetch, refreshPool } from "@/lib/pool";

export async function POST(req: Request) {
  const cookieStore = await cookies();
  const visitorId = cookieStore.get("tn_session")?.value;
  if (!visitorId) return NextResponse.json({ error: "Sesi tidak valid." }, { status: 401 });

  try {
    const { country, service } = await req.json();
    if (!country || !service) {
      return NextResponse.json({ error: "Negara dan layanan wajib dipilih." }, { status: 400 });
    }

    if (getLastFetch() === 0) await refreshPool();

    const candidates = await fetchFreshCandidates(country, service);
    if (candidates.length === 0) {
      return NextResponse.json({ error: "Stok sedang habis atau server sibuk. Silakan coba lagi." }, { status: 400 });
    }

    const expiresAt = new Date(Date.now() + 20 * 60 * 1000).toISOString();

    for (const c of candidates.slice(0, 5)) {
      const { data, error } = await supabaseAdmin.rpc("allocate_number", {
        p_visitor_id: visitorId,
        p_phone_number: c.number,
        p_country: country,
        p_service: service,
        p_range: c.range,
        p_expires_at: expiresAt,
      });
      if (!error && data) {
        return NextResponse.json({ allocation: data });
      }
    }

    return NextResponse.json({ error: "Nomor sedang digunakan pengguna lain. Silakan coba lagi." }, { status: 409 });
  } catch {
    return NextResponse.json({ error: "Terjadi kendala saat memproses permintaan." }, { status: 400 });
  }
}
