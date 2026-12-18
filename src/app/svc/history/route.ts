import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET() {
  const cookieStore = await cookies();
  const visitorId = cookieStore.get('tn_session')?.value;
  if (!visitorId) return NextResponse.json({ error: "Sesi tidak valid." }, { status: 401 });

  try {
    await supabaseAdmin.rpc("expire_stale_allocations");
    const { data } = await supabaseAdmin.from("allocations")
      .select("*").eq("visitor_id", visitorId).order("created_at", { ascending: false }).limit(50);
    return NextResponse.json({ allocations: data ?? [] });
  } catch {
    return NextResponse.json({ error: "Gagal memuat riwayat." }, { status: 400 });
  }
}
