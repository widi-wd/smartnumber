import { NextResponse } from "next/server";
import { refreshPool, getLastFetch, getServicesWithCountries } from "@/lib/pool";

export async function GET() {
  try {
    const now = Date.now();
    if (getLastFetch() > 0 && now - getLastFetch() > 45_000) {
      refreshPool();
    }
    if (getLastFetch() === 0) {
      await refreshPool();
    }
    return NextResponse.json({ services: getServicesWithCountries() });
  } catch {
    return NextResponse.json({ error: "Data stok tidak tersedia", services: [] }, { status: 502 });
  }
}
