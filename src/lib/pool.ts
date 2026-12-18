import dns from "dns";

try { dns.setDefaultResultOrder("ipv4first"); } catch {}

const BASE = (process.env.PROVIDER_BASE || "").replace(/\/+$/, "");

export interface RangeMeta {
  country: string;
  range: string;
  service: string;
  numberstock: number;
}

const normalizeService = (raw: string) => {
  const s = (raw || "").toLowerCase();
  if (s === "ws" || s === "whatsapp") return "whatsapp";
  if (s === "tg" || s === "telegram") return "telegram";
  if (s === "ig" || s === "instagram") return "instagram";
  if (s === "fb" || s === "facebook") return "facebook";
  return s;
};

let ranges: RangeMeta[] = [];
let lastFetch = 0;
let fetching: Promise<void> | null = null;

export function getLastFetch() { return lastFetch; }
export function getRanges() { return ranges; }

export async function refreshPool(): Promise<void> {
  if (fetching) return fetching;
  fetching = (async () => {
    try {
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 7000);
      const res = await fetch(
        `${BASE}/api/number?include_numbers=false&limit=200`,
        { cache: "no-store", signal: controller.signal }
      );
      clearTimeout(t);

      const json = await res.json();
      const raw = Array.isArray(json) ? json : (json.data || []);

      const list: RangeMeta[] = [];
      for (const r of raw) {
        if (!r?.country) continue;
        const service = normalizeService(r.service);
        const stock = Number(r.numberstock) || 0;
        if (stock <= 0) continue;
        list.push({
          country: String(r.country),
          range: String(r.range || `${r.country} ${service}`),
          service,
          numberstock: stock,
        });
      }
      ranges = list;
      lastFetch = Date.now();
    } catch {
      // diamkan error teknis
    } finally {
      fetching = null;
    }
  })();
  return fetching;
}

export function getServicesWithCountries() {
  const serviceMap = new Map<string, {
    id: string;
    totalStock: number;
    countryMap: Map<string, { country: string; stock: number; ranges: string[] }>;
  }>();

  for (const r of ranges) {
    if (!serviceMap.has(r.service)) {
      serviceMap.set(r.service, { id: r.service, totalStock: 0, countryMap: new Map() });
    }
    const svc = serviceMap.get(r.service)!;
    svc.totalStock += r.numberstock;

    if (!svc.countryMap.has(r.country)) {
      svc.countryMap.set(r.country, { country: r.country, stock: 0, ranges: [] });
    }
    const c = svc.countryMap.get(r.country)!;
    c.stock += r.numberstock;
    if (!c.ranges.includes(r.range)) c.ranges.push(r.range);
  }

  return Array.from(serviceMap.values())
    .map(s => ({
      id: s.id,
      totalStock: s.totalStock,
      countries: Array.from(s.countryMap.values()).sort((a, b) => b.stock - a.stock),
    }))
    .sort((a, b) => b.totalStock - a.totalStock);
}

function extractNumbers(json: any): { number: string; range?: string }[] {
  const out: { number: string; range?: string }[] = [];
  const push = (item: any) => {
    if (!item) return;
    if (typeof item === "string") { out.push({ number: item }); return; }
    if (typeof item === "object") {
      const num = item.number || item.phone_number || item.phone || item.msisdn;
      if (num) out.push({ number: String(num), range: item.range });
    }
  };
  if (Array.isArray(json)) json.forEach(push);
  else if (json) {
    if (Array.isArray(json.numbers)) json.numbers.forEach(push);
    if (Array.isArray(json.data)) {
      for (const d of json.data) {
        if (Array.isArray(d.numbers)) d.numbers.forEach(push);
        else push(d);
      }
    }
    if (Array.isArray(json.results)) json.results.forEach(push);
  }
  return out;
}

export async function fetchFreshCandidates(country: string, service: string): Promise<{ number: string; range: string }[]> {
  const candidates: { number: string; range: string }[] = [];
  const meta = ranges
    .filter(r => r.country === country && r.service === service)
    .sort((a, b) => b.numberstock - a.numberstock);

  for (const m of meta.slice(0, 2)) {
    try {
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 4000);
      const url = new URL(`${BASE}/api/random`);
      url.searchParams.set("service", service);
      url.searchParams.set("range", m.range);
      url.searchParams.set("quantity", "3");
      const res = await fetch(url, { cache: "no-store", signal: controller.signal });
      clearTimeout(t);
      const json = await res.json();
      const nums = extractNumbers(json);
      for (const n of nums) candidates.push({ number: n.number, range: n.range || m.range });
      if (candidates.length >= 3) break;
    } catch {}
  }

  if (candidates.length > 0) return candidates;

  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 6000);
    const url = new URL(`${BASE}/api/number`);
    url.searchParams.set("country", country);
    url.searchParams.set("service", service);
    url.searchParams.set("include_numbers", "true");
    url.searchParams.set("limit_numbers", "5");
    url.searchParams.set("limit", "5");
    const res = await fetch(url, { cache: "no-store", signal: controller.signal });
    clearTimeout(t);
    const json = await res.json();
    const raw = Array.isArray(json) ? json : (json.data || []);
    for (const r of raw) {
      for (const n of (r.numbers || [])) {
        candidates.push({ number: String(n), range: r.range || meta[0]?.range || `${country}` });
      }
    }
  } catch {}

  return candidates;
}
