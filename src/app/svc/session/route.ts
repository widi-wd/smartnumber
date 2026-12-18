import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const existing = cookieStore.get('tn_session')?.value;

    if (existing) {
      const { data } = await supabaseAdmin.from('visitors').select('id').eq('id', existing).maybeSingle();
      if (data) {
        await supabaseAdmin.from('visitors').update({ last_seen_at: new Date().toISOString() }).eq('id', existing);
        return NextResponse.json({ visitorId: existing });
      }
    }

    const { data, error } = await supabaseAdmin.from('visitors').insert({}).select('id').single();
    if (error || !data) {
      return NextResponse.json({ error: "Gagal memproses sesi" }, { status: 500 });
    }

    const response = NextResponse.json({ visitorId: data.id });
    response.cookies.set('tn_session', data.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 31536000
    });

    return response;
  } catch {
    return NextResponse.json({ error: "Gagal memproses sesi" }, { status: 500 });
  }
}
