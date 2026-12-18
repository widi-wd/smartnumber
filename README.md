# smartnumber V3

Web SPA untuk mendapatkan nomor telepon virtual sementara guna menerima kode OTP (WhatsApp, Telegram, Instagram, Facebook) tanpa perlu login.

## Fitur

- **Generate nomor virtual** berdasarkan negara dan layanan (stok real-time per layanan).
- **Carousel nomor aktif** — swipe / tombol panah untuk berpindah antar nomor yang masih aktif.
- **SMS Inbox pribadi** — OTP hanya ditampilkan ke pemilik nomor (validasi sesi server-side).
- **Live SMS World** — 3 SMS global terbaru, diperbarui otomatis.
- **Riwayat nomor** (3 terbaru + tombol "Lihat Semua" membuka bottom sheet).
- **Light / Dark Mode** dengan preferensi tersimpan.
- **Notifikasi dari atas** dengan ikon status (sukses / gagal / peringatan / info).
- **Countdown** masa aktif nomor (20 menit) dengan animasi digit.
- Responsif penuh (desktop & mobile).
- Sesi anonim berbasis **HttpOnly Cookie** — satu nomor hanya dimiliki satu sesi aktif (unique index di Postgres).

## Tech Stack

| Layer | Teknologi |
|---|---|
| Framework | Next.js 16 (App Router) + TypeScript |
| Styling | Tailwind CSS |
| Animasi | Framer Motion |
| Ikon | Lucide React + Simple Icons (logo brand) |
| Database | Supabase (Postgres + RLS) |
| Auth sesi | HttpOnly Cookie (`tn_session`) |

## Struktur Singkat

    src/
    ├── app/
    │   ├── svc/               # Route internal (server-side only)
    │   │   ├── session/
    │   │   ├── stats/
    │   │   ├── stock/
    │   │   ├── generate/
    │   │   ├── sms/
    │   │   ├── world-sms/
    │   │   └── history/
    │   ├── layout.tsx
    │   ├── page.tsx
    │   └── globals.css
    └── lib/
        ├── supabase.ts
        └── pool.ts

## Kebutuhan Environment Variables

Buat file `.env.local` di root project:

    SUPABASE_URL=https://<PROJECT_REF>.supabase.co
    SUPABASE_SERVICE_ROLE_KEY=<service_role_key>
    PROVIDER_BASE=<url_provider_stok_nomor>

> **Penting:** Semua variabel di atas hanya dibaca di server (API Route). Tidak ada yang diekspos ke browser.

## Skema Database

Jalankan di **SQL Editor** Supabase:

    -- Tabel visitors
    create table public.visitors (
      id uuid primary key default gen_random_uuid(),
      created_at timestamptz not null default now(),
      last_seen_at timestamptz not null default now()
    );

    -- Tabel allocations
    create table public.allocations (
      id uuid primary key default gen_random_uuid(),
      visitor_id uuid not null references public.visitors(id) on delete cascade,
      phone_number text not null,
      country text not null,
      service text not null,
      range text,
      status text not null default 'active'
        check (status in ('active','expired','released')),
      created_at timestamptz not null default now(),
      expires_at timestamptz not null,
      last_polled_at timestamptz
    );

    create unique index allocations_unique_active_number
      on public.allocations (phone_number) where status = 'active';
    create index allocations_visitor_idx
      on public.allocations (visitor_id, created_at desc);

    -- Tabel otps
    create table public.otps (
      id bigint primary key,
      allocation_id uuid not null references public.allocations(id) on delete cascade,
      phone_number text not null,
      otp text,
      message text,
      received_at timestamptz not null,
      created_at timestamptz not null default now()
    );

    -- RLS aktif (tanpa policy anon)
    alter table public.visitors enable row level security;
    alter table public.allocations enable row level security;
    alter table public.otps enable row level security;

    -- RPC alokasi atomik
    create or replace function public.allocate_number(
      p_visitor_id uuid, p_phone_number text, p_country text,
      p_service text, p_range text, p_expires_at timestamptz
    ) returns public.allocations
    language plpgsql security definer set search_path = public as $$
    declare v public.allocations;
    begin
      insert into public.allocations
        (visitor_id, phone_number, country, service, range, expires_at)
      values (p_visitor_id, p_phone_number, p_country, p_service, p_range, p_expires_at)
      on conflict (phone_number) where status = 'active' do nothing
      returning * into v;
      return v;
    end; $$;

    -- RPC expire
    create or replace function public.expire_stale_allocations()
    returns void language sql security definer as $$
      update public.allocations set status = 'expired'
      where status = 'active' and expires_at < now();
    $$;

    -- Izin akses service_role
    grant usage on schema public to service_role;
    grant all privileges on table public.visitors to service_role;
    grant all privileges on table public.allocations to service_role;
    grant all privileges on table public.otps to service_role;
    grant execute on function public.allocate_number to service_role;
    grant execute on function public.expire_stale_allocations to service_role;

## Menjalankan Lokal

    npm install
    npm run dev

Buka `http://localhost:3000`.

## Build & Deploy

    npm run build
    npm start

Cocok untuk deploy di Vercel / Netlify. Jangan lupa set tiga environment variables di dashboard hosting.

## Catatan Keamanan

- Service Role Key Supabase hanya ada di server (`.env.local`, tidak pernah dikirim ke client).
- Setiap API route memvalidasi kepemilikan nomor via `tn_session` cookie.
- Nomor yang dialokasikan tidak bisa dipakai dua sesi (unique partial index).
- Stok provider di-cache singkat di memori untuk menghindari rate limit dan mempercepat respons.

## Lisensi

MIT
