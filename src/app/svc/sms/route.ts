import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { supabaseAdmin } from '@/lib/supabase';

const BASE = (process.env.PROVIDER_BASE || "").replace(/\/+$/, "");

export async function GET(req: Request) {
  const cookieStore = await cookies();
  const visitorId = cookieStore.get('tn_session')?.value;
  if (!visitorId) return NextResponse.json({ error: "Sesi tidak valid." }, { status: 401 });

  try {
    const { searchParams } = new URL(req.url);
    const allocationId = searchParams.get('allocation_id');
    const sinceId = searchParams.get('since_id');
    if (!allocationId) return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 });

    const { data: allocation } = await supabaseAdmin.from("allocations")
      .select("*").eq("id", allocationId).eq("visitor_id", visitorId).maybeSingle();
    if (!allocation) return NextResponse.json({ error: "Nomor tidak ditemukan untuk sesi ini." }, { status: 404 });

    const apiUrl = new URL(`${BASE}/api/sms`);
    apiUrl.searchParams.set("number", allocation.phone_number);
    if (sinceId) apiUrl.searchParams.set("since_id", sinceId);

    const apiData = await (await fetch(apiUrl, { cache: 'no-store' })).json();
    const fresh = (apiData.data ?? []).filter((m: any) => m.number === allocation.phone_number);

    if (fresh.length) {
      const rows = fresh.map((m: any) => ({
        id: m.id,
        allocation_id: allocation.id,
        phone_number: m.number,
        otp: m.otp ?? null,
        message: m.sms ?? null,
        received_at: new Date(m.ts * 1000).toISOString()
      }));
      await supabaseAdmin.from("otps").upsert(rows, { onConflict: "id", ignoreDuplicates: true });
    }

    await supabaseAdmin.from("allocations")
      .update({ last_polled_at: new Date().toISOString() }).eq("id", allocation.id);

    const { data: messages } = await supabaseAdmin.from("otps")
      .select("*").eq("allocation_id", allocation.id).order("received_at", { ascending: false });

    return NextResponse.json({ messages: messages ?? [] });
  } catch {
    return NextResponse.json({ error: "Gagal memuat pesan." }, { status: 400 });
  }
}
