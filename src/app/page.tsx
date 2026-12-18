"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  Layers, Package, ScanLine, MessageSquare, Inbox, RefreshCw, Copy, Check,
  ChevronDown, Loader2, MessageSquareDashed, Globe, X, PackageOpen,
  History, CheckCircle2, XCircle, AlertTriangle, Info, Sun, Moon,
  ChevronLeft, ChevronRight
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const SERVICES = [
  { id: "whatsapp", name: "WhatsApp", color: "25D366", slug: "whatsapp" },
  { id: "telegram", name: "Telegram", color: "26A5E4", slug: "telegram" },
  { id: "instagram", name: "Instagram", color: "E4405F", slug: "instagram" },
  { id: "facebook", name: "Facebook", color: "1877F2", slug: "facebook" },
];

const COUNTRY_ISO: Record<string, string> = {
  "Afghanistan":"af","Albania":"al","Algeria":"dz","American Samoa":"as","Andorra":"ad","Angola":"ao","Anguilla":"ai","Antarctica":"aq","Antigua and Barbuda":"ag","Argentina":"ar","Armenia":"am","Aruba":"aw","Australia":"au","Austria":"at","Azerbaijan":"az",
  "Bahamas":"bs","Bahrain":"bh","Bangladesh":"bd","Barbados":"bb","Belarus":"by","Belgium":"be","Belize":"bz","Benin":"bj","Bermuda":"bm","Bhutan":"bt","Bolivia":"bo","Bosnia and Herzegovina":"ba","Botswana":"bw","Brazil":"br","British Indian Ocean Territory":"io","Brunei":"bn","Bulgaria":"bg","Burkina Faso":"bf","Burundi":"bi",
  "Cambodia":"kh","Cameroon":"cm","Canada":"ca","Cape Verde":"cv","Cayman Islands":"ky","Central African Republic":"cf","Chad":"td","Chile":"cl","China":"cn","Colombia":"co","Comoros":"km","Congo":"cg","Congo (DRC)":"cd","Democratic Republic of the Congo":"cd","Cook Islands":"ck","Costa Rica":"cr","Cote d'Ivoire":"ci","Ivory Coast":"ci","Croatia":"hr","Cuba":"cu","Cyprus":"cy","Czech Republic":"cz","Czechia":"cz",
  "Denmark":"dk","Djibouti":"dj","Dominica":"dm","Dominican Republic":"do",
  "Ecuador":"ec","Egypt":"eg","El Salvador":"sv","Equatorial Guinea":"gq","Eritrea":"er","Estonia":"ee","Eswatini":"sz","Ethiopia":"et",
  "Falkland Islands":"fk","Faroe Islands":"fo","Fiji":"fj","Finland":"fi","France":"fr","French Guiana":"gf","French Polynesia":"pf",
  "Gabon":"ga","Gambia":"gm","Georgia":"ge","Germany":"de","Ghana":"gh","Gibraltar":"gi","Greece":"gr","Greenland":"gl","Grenada":"gd","Guadeloupe":"gp","Guam":"gu","Guatemala":"gt","Guernsey":"gg","Guinea":"gn","Guinea-Bissau":"gw","Guyana":"gy",
  "Haiti":"ht","Honduras":"hn","Hong Kong":"hk","Hungary":"hu",
  "Iceland":"is","India":"in","Indonesia":"id","Iran":"ir","Iraq":"iq","Ireland":"ie","Isle of Man":"im","Israel":"il","Italy":"it",
  "Jamaica":"jm","Japan":"jp","Jersey":"je","Jordan":"jo",
  "Kazakhstan":"kz","Kenya":"ke","Kiribati":"ki","Kosovo":"xk","Kuwait":"kw","Kyrgyzstan":"kg",
  "Laos":"la","Latvia":"lv","Lebanon":"lb","Lesotho":"ls","Liberia":"lr","Libya":"ly","Liechtenstein":"li","Lithuania":"lt","Luxembourg":"lu",
  "Macau":"mo","Macao":"mo","Madagascar":"mg","Malawi":"mw","Malaysia":"my","Maldives":"mv","Mali":"ml","Malta":"mt","Marshall Islands":"mh","Martinique":"mq","Mauritania":"mr","Mauritius":"mu","Mayotte":"yt","Mexico":"mx","Micronesia":"fm","Moldova":"md","Monaco":"mc","Mongolia":"mn","Montenegro":"me","Montserrat":"ms","Morocco":"ma","Mozambique":"mz","Myanmar":"mm",
  "Namibia":"na","Nauru":"nr","Nepal":"np","Netherlands":"nl","New Caledonia":"nc","New Zealand":"nz","Nicaragua":"ni","Niger":"ne","Nigeria":"ng","North Korea":"kp","North Macedonia":"mk","Norway":"no",
  "Oman":"om",
  "Pakistan":"pk","Palau":"pw","Palestine":"ps","Panama":"pa","Papua New Guinea":"pg","Paraguay":"py","Peru":"pe","Philippines":"ph","Poland":"pl","Portugal":"pt","Puerto Rico":"pr",
  "Qatar":"qa",
  "Romania":"ro","Russia":"ru","Russian Federation":"ru","Rwanda":"rw",
  "Saint Kitts and Nevis":"kn","Saint Lucia":"lc","Saint Vincent and the Grenadines":"vc","Samoa":"ws","San Marino":"sm","Sao Tome and Principe":"st","Saudi Arabia":"sa","Senegal":"sn","Serbia":"rs","Seychelles":"sc","Sierra Leone":"sl","Singapore":"sg","Slovakia":"sk","Slovenia":"si","Solomon Islands":"sb","Somalia":"so","South Africa":"za","South Korea":"kr","Korea":"kr","South Sudan":"ss","Spain":"es","Sri Lanka":"lk","Sudan":"sd","Suriname":"sr","Sweden":"se","Switzerland":"ch","Syria":"sy",
  "Taiwan":"tw","Tajikistan":"tj","Tanzania":"tz","Thailand":"th","Timor-Leste":"tl","Togo":"tg","Tonga":"to","Trinidad and Tobago":"tt","Tunisia":"tn","Turkey":"tr","Turkiye":"tr","Turkmenistan":"tm","Turks and Caicos Islands":"tc","Tuvalu":"tv",
  "Uganda":"ug","Ukraine":"ua","United Arab Emirates":"ae","UAE":"ae","United Kingdom":"gb","UK":"gb","United States":"us","USA":"us","Uruguay":"uy","Uzbekistan":"uz",
  "Vanuatu":"vu","Vatican":"va","Vatican City":"va","Venezuela":"ve","Vietnam":"vn","Viet Nam":"vn","Virgin Islands":"vi",
  "Wallis and Futuna":"wf",
  "Yemen":"ye",
  "Zambia":"zm","Zimbabwe":"zw"
};

type ToastType = "success" | "error" | "info" | "warning";
interface ToastItem {
  id: number;
  msg: string;
  type: ToastType;
}

const formatPhone = (raw?: string) => {
  if (!raw) return "";
  const s = String(raw).trim();
  if (s.startsWith("+")) return s;
  return "+" + s;
};

const AnimatedDigit = ({ value }: { value: string }) => (
  <div className="relative inline-flex h-[18px] w-[11px] items-center justify-center overflow-hidden">
    <AnimatePresence mode="popLayout">
      <motion.span
        key={value}
        initial={{ y: 16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -16, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="absolute"
      >
        {value}
      </motion.span>
    </AnimatePresence>
  </div>
);

export default function Home() {
  const [visitorId, setVisitorId] = useState<string | null>(null);
  const [systemOnline, setSystemOnline] = useState(false);

  const [stats, setStats] = useState<any>(null);
  const [servicesData, setServicesData] = useState<any[]>([]);
  const [selectedService, setSelectedService] = useState("whatsapp");
  const [selectedCountry, setSelectedCountry] = useState("");

  const [history, setHistory] = useState<any[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [sms, setSms] = useState<any[]>([]);
  const [worldSms, setWorldSms] = useState<any[]>([]);

  const [loading, setLoading] = useState({ stats: true, stock: true, generate: false, sms: false, history: true });
  const [copiedText, setCopiedText] = useState("");
  const [toast, setToast] = useState<ToastItem | null>(null);
  const [isCountryOpen, setIsCountryOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  const [nowTick, setNowTick] = useState(() => Date.now());

  const carouselRef = useRef<HTMLDivElement | null>(null);
  const programmaticRef = useRef(false);
  const smsLengthRef = useRef(0);
  const prevActiveIdsRef = useRef<Set<string>>(new Set());

  // Theme init
  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem("smartnumber_theme"); } catch {}
    const initial = saved === "dark" ? "dark" : "light";
    setTheme(initial);
    document.documentElement.classList.toggle("dark", initial === "dark");
  }, []);

  const toggleTheme = () => {
    setTheme(prev => {
      const next = prev === "dark" ? "light" : "dark";
      document.documentElement.classList.toggle("dark", next === "dark");
      try { localStorage.setItem("smartnumber_theme", next); } catch {}
      return next;
    });
  };

  // Global 1s tick for countdown
  useEffect(() => {
    const int = window.setInterval(() => setNowTick(Date.now()), 1000);
    return () => window.clearInterval(int);
  }, []);

  const showToast = useCallback((msg: string, type: ToastType = "info") => {
    setToast({ id: Date.now(), msg, type });
    setTimeout(() => {
      setToast(prev => (prev?.msg === msg ? null : prev));
    }, 4200);
  }, []);

  const copyText = (text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    showToast("Berhasil disalin ke clipboard", "success");
    setTimeout(() => setCopiedText(""), 2000);
  };

  useEffect(() => {
    fetch("/svc/session")
      .then(res => res.json())
      .then(data => {
        if (data.visitorId) {
          setVisitorId(data.visitorId);
        } else {
          showToast(data.error || "Gagal membuat sesi pengunjung", "error");
        }
      })
      .catch(() => showToast("Gagal terhubung ke server", "error"));
  }, [showToast]);

  const loadStats = useCallback(async () => {
    try {
      const res = await fetch("/svc/stats");
      if (!res.ok) throw new Error();
      setStats(await res.json());
      setSystemOnline(true);
    } catch {
      setSystemOnline(false);
      showToast("Koneksi ke server terputus. Silakan coba lagi.", "error");
    } finally {
      setLoading(l => ({ ...l, stats: false }));
    }
  }, [showToast]);

  const loadStock = useCallback(async () => {
    try {
      const res = await fetch("/svc/stock");
      const data = await res.json();
      const list = data.services || [];
      setServicesData(list);

      if (list.length > 0) {
        const current = list.find((s: any) => s.id === selectedService && s.totalStock > 0);
        if (!current) {
          const first = list.find((s: any) => s.totalStock > 0);
          if (first) setSelectedService(first.id);
        }
      }
    } catch {
      showToast("Gagal memuat data stok negara", "error");
      setServicesData([]);
    } finally {
      setLoading(l => ({ ...l, stock: false }));
    }
  }, [selectedService, showToast]);

  const loadHistory = useCallback(async () => {
    try {
      const res = await fetch("/svc/history");
      const data = await res.json();
      if (data.allocations) setHistory(data.allocations);
    } catch {
      showToast("Gagal memuat riwayat nomor", "warning");
    } finally {
      setLoading(l => ({ ...l, history: false }));
    }
  }, [showToast]);

  const loadWorldSms = useCallback(async () => {
    try {
      const res = await fetch("/svc/world-sms");
      const data = await res.json();
      if (data.messages) setWorldSms(data.messages);
    } catch {}
  }, []);

  useEffect(() => {
    loadStats(); loadStock(); loadHistory(); loadWorldSms();
    const intStats = window.setInterval(loadStats, 60000);
    const intWorld = window.setInterval(loadWorldSms, 15000);
    return () => { window.clearInterval(intStats); window.clearInterval(intWorld); };
  }, [loadStats, loadStock, loadHistory, loadWorldSms]);

  // Derived active allocations
  const activeAllocations = history
    .filter(a => a.status === "active" && new Date(a.expires_at).getTime() > nowTick)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  const maxIndex = Math.max(0, activeAllocations.length - 1);
  const displayIndex = Math.min(activeIndex, maxIndex);
  const currentAllocation = activeAllocations[displayIndex] || null;

  // Clamp activeIndex
  useEffect(() => {
    if (activeAllocations.length === 0) {
      if (activeIndex !== 0) setActiveIndex(0);
      return;
    }
    if (activeIndex > activeAllocations.length - 1) {
      setActiveIndex(activeAllocations.length - 1);
    }
  }, [activeAllocations.length, activeIndex]);

  // Expiry detection toast
  const activeIdsKey = activeAllocations.map(a => a.id).join("|");
  useEffect(() => {
    const ids = new Set(activeAllocations.map(a => a.id));
    const prev = prevActiveIdsRef.current;
    if (prev.size > 0) {
      let removed = 0;
      prev.forEach(id => { if (!ids.has(id)) removed++; });
      if (removed > 0) showToast("Masa aktif nomor telah berakhir", "warning");
    }
    prevActiveIdsRef.current = ids;
  }, [activeIdsKey, showToast]);

  // Carousel sync (programmatic scroll when index/new card changes)
  useEffect(() => {
    if (programmaticRef.current) return;
    const el = carouselRef.current;
    if (!el) return;
    const target = displayIndex * el.clientWidth;
    if (Math.abs(el.scrollLeft - target) > 4) {
      programmaticRef.current = true;
      el.scrollTo({ left: target, behavior: "auto" });
      window.setTimeout(() => { programmaticRef.current = false; }, 80);
    }
  }, [displayIndex, activeAllocations.length, activeAllocations[0]?.id]);

  useEffect(() => {
    const onResize = () => {
      const el = carouselRef.current;
      if (!el) return;
      el.scrollTo({ left: displayIndex * el.clientWidth, behavior: "auto" });
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [displayIndex]);

  const handleCarouselScroll = () => {
    if (programmaticRef.current) return;
    const el = carouselRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    const clamped = Math.max(0, Math.min(idx, activeAllocations.length - 1));
    if (clamped !== displayIndex) setActiveIndex(clamped);
  };

  const scrollToIndex = (idx: number) => {
    const el = carouselRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(idx, activeAllocations.length - 1));
    programmaticRef.current = true;
    setActiveIndex(clamped);
    el.scrollTo({ left: clamped * el.clientWidth, behavior: "smooth" });
    window.setTimeout(() => { programmaticRef.current = false; }, 500);
  };

  // SMS fetching
  const fetchSmsFor = useCallback(async (allocId: string): Promise<any[] | null> => {
    try {
      const res = await fetch(`/svc/sms?allocation_id=${allocId}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memuat pesan");
      return data.messages || [];
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    smsLengthRef.current = 0;
    if (!currentAllocation) {
      setSms([]);
      return;
    }
    let cancelled = false;
    setSms([]);
    setLoading(l => ({ ...l, sms: true }));

    fetchSmsFor(currentAllocation.id).then(msgs => {
      if (cancelled) return;
      if (msgs) {
        smsLengthRef.current = msgs.length;
        setSms(msgs);
      }
      setLoading(l => ({ ...l, sms: false }));
    });

    const int = window.setInterval(async () => {
      const msgs = await fetchSmsFor(currentAllocation.id);
      if (cancelled || !msgs) return;
      if (msgs.length > smsLengthRef.current) {
        showToast("SMS baru diterima", "success");
      }
      smsLengthRef.current = msgs.length;
      setSms(msgs);
    }, 10000);

    return () => { cancelled = true; window.clearInterval(int); };
  }, [currentAllocation?.id, fetchSmsFor, showToast]);

  const refreshSmsNow = async () => {
    if (!currentAllocation) return;
    setLoading(l => ({ ...l, sms: true }));
    const msgs = await fetchSmsFor(currentAllocation.id);
    if (msgs) {
      if (msgs.length > smsLengthRef.current) showToast("SMS baru diterima", "success");
      smsLengthRef.current = msgs.length;
      setSms(msgs);
    } else {
      showToast("Gagal memuat SMS", "error");
    }
    setLoading(l => ({ ...l, sms: false }));
  };

  const refreshSmsFor = async (id: string) => {
    const msgs = await fetchSmsFor(id);
    if (msgs) {
      if (currentAllocation?.id === id) {
        smsLengthRef.current = msgs.length;
        setSms(msgs);
      }
      showToast("SMS diperbarui", "success");
    } else {
      showToast("Gagal memuat SMS", "error");
    }
  };

  const handleGenerate = async () => {
    if (!selectedCountry || !selectedService) return;
    setLoading(l => ({ ...l, generate: true }));
    try {
      const res = await fetch("/svc/generate", {
        method: "POST",
        body: JSON.stringify({ country: selectedCountry, service: selectedService })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      const alloc = data.allocation;
      setHistory(prev => [alloc, ...prev.filter(x => x.id !== alloc.id)]);
      setActiveIndex(0);
      setSms([]);
      smsLengthRef.current = 0;
      showToast("Nomor berhasil dialokasikan", "success");
      loadHistory();
    } catch (err: any) {
      showToast(err.message || "Gagal mendapatkan nomor", "error");
    } finally {
      setLoading(l => ({ ...l, generate: false }));
    }
  };

  const brandIcon = (serviceId: string, size = 18) => {
    const s = SERVICES.find(x => x.id === serviceId);
    if (!s) return null;
    return <img src={`https://cdn.simpleicons.org/${s.slug}/${s.color}`} alt={s.name} width={size} height={size} />;
  };

  const getCountryCode = (countryName: string) => {
    if (!countryName) return null;
    const direct = COUNTRY_ISO[countryName];
    if (direct) return direct;
    const lower = countryName.toLowerCase();
    for (const [k, v] of Object.entries(COUNTRY_ISO)) {
      if (k.toLowerCase() === lower) return v;
    }
    return null;
  };

  const FlagIcon = ({ country, size = "sm" }: { country: string; size?: "sm" | "md" }) => {
    const code = getCountryCode(country);
    const cls = size === "sm" ? "h-3.5 w-5" : "h-4 w-6";
    if (!code) {
      return (
        <span className={`inline-flex items-center justify-center rounded-[2px] border border-gray-200 bg-gray-100 ${cls}`}>
          <Globe size={10} className="text-gray-400" />
        </span>
      );
    }
    return (
      <img
        src={`https://flagcdn.com/w40/${code}.png`}
        alt={country}
        className={`${cls} rounded-[2px] object-cover shadow-sm`}
        onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
      />
    );
  };

  const formatNum = (n: number) => new Intl.NumberFormat("id-ID").format(n || 0);
  const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });

  const activeServiceData = servicesData.find(s => s.id === selectedService);
  const countriesForService = activeServiceData?.countries || [];
  const selectedCountryData = countriesForService.find((c: any) => c.country === selectedCountry);
  const currentStock = selectedCountryData?.stock || 0;

  const isGenerateDisabled = loading.stock || !selectedService || !selectedCountry || currentStock === 0 || loading.generate;

  const displayedHistory = history.slice(0, 3);
  const displayedWorldSms = worldSms.slice(0, 3);

  const Skeleton = ({ className }: { className: string }) => (
    <div className={`animate-pulse rounded bg-gray-200 ${className}`} />
  );

  const renderToastIcon = (type: ToastType) => {
    if (type === "success") return <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />;
    if (type === "error") return <XCircle size={18} className="shrink-0 text-red-600" />;
    if (type === "warning") return <AlertTriangle size={18} className="shrink-0 text-amber-600" />;
    return <Info size={18} className="shrink-0 text-gray-700" />;
  };

  const toastStyle = (type: ToastType) => {
    if (type === "success") return "border-emerald-200 bg-emerald-50 text-emerald-900";
    if (type === "error") return "border-red-200 bg-red-50 text-red-900";
    if (type === "warning") return "border-amber-200 bg-amber-50 text-amber-900";
    return "border-gray-200 bg-white text-gray-900";
  };

  return (
    <div className="min-h-screen bg-[#f7f8fa] pb-16">
      {/* TOP ALERT */}
      <div className="pointer-events-none fixed inset-x-0 top-4 z-[300] flex justify-center px-4">
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              initial={{ y: -70, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: -70, opacity: 0, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              className={`pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-xl border px-4 py-3 shadow-lg backdrop-blur-md ${toastStyle(toast.type)}`}
            >
              {renderToastIcon(toast.type)}
              <span className="flex-1 text-[13px] font-medium leading-snug">{toast.msg}</span>
              <button onClick={() => setToast(null)} className="rounded-md p-1 opacity-60 transition hover:bg-black/5 hover:opacity-100">
                <X size={14} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* HEADER */}
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-[60px] max-w-[1120px] items-center justify-between px-6">
          <div className="flex items-center gap-2.5">
            <div className="grid h-7 w-7 place-items-center rounded-lg bg-gray-900 text-[13px] font-bold text-white">S</div>
            <span className="text-[15px] font-semibold tracking-tight text-gray-900">
              smartnumber <span className="ml-1 rounded-md border border-gray-200 bg-gray-50 px-1.5 py-0.5 text-[11px] font-semibold text-gray-500">V3</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-medium ${systemOnline ? 'border-gray-200 bg-white text-gray-500' : 'border-red-200 bg-red-50 text-red-600'}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${systemOnline ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
              {systemOnline ? "Sistem Online" : "Sistem Offline"}
            </div>
            <div className={`hidden sm:flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-medium ${
              visitorId ? 'border-gray-200 bg-white text-gray-500' : 'border-red-200 bg-red-50 text-red-600'
            }`}>
              <span className={`h-1.5 w-1.5 rounded-full ${visitorId ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
              {visitorId ? "Sesi aktif" : "Sesi gagal"}
            </div>
            <button
              onClick={toggleTheme}
              title={theme === "dark" ? "Ganti ke mode terang" : "Ganti ke mode gelap"}
              className="flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-2.5 py-1 text-[12px] font-medium text-gray-700 transition hover:bg-gray-50"
            >
              {theme === "dark"
                ? <Sun size={14} className="text-amber-500" />
                : <Moon size={14} className="text-gray-600" />}
              <span className="hidden sm:inline">{theme === "dark" ? "Light" : "Dark"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="mx-auto flex max-w-[1120px] flex-col gap-5 px-6 pt-7">

        {/* STATS */}
        <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            { label: "Active Ranges", val: stats?.enabled_ranges, icon: <Layers size={14} /> },
            { label: "Available Stock", val: stats?.total_stock, icon: <Package size={14} /> },
            { label: "Total Scanned OTPs", val: stats?.total_otps, icon: <ScanLine size={14} /> },
            { label: "SMS Received 24h", val: stats?.recent_otps_24h, icon: <MessageSquare size={14} /> },
          ].map((s, i) => (
            <div key={i} className="flex flex-col gap-2.5 rounded-[10px] border border-gray-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-medium text-gray-500">{s.label}</span>
                <div className="grid h-7 w-7 place-items-center rounded-md border border-gray-200 bg-gray-50 text-gray-500">{s.icon}</div>
              </div>
              <div className="text-[22px] font-semibold tracking-tight text-gray-900">
                {loading.stats ? <Skeleton className="h-6 w-16" /> : formatNum(s.val)}
              </div>
            </div>
          ))}
        </section>

        {/* WORKSPACE */}
        <section className="grid grid-cols-1 items-start gap-3 lg:grid-cols-[1fr_1.15fr]">

          {/* GENERATE FORM */}
          <div className="rounded-[10px] border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="mb-1 text-[16px] font-semibold text-gray-900">Dapatkan nomor virtual</h2>
            <p className="mb-5 text-[13px] text-gray-500">Pilih layanan terlebih dahulu, lalu pilih negara yang tersedia.</p>

            <div className="mb-4">
              <label className="mb-1.5 block text-[12px] font-medium text-gray-500">Layanan</label>
              <div className="grid grid-cols-2 gap-2">
                {loading.stock ? (
                  <><Skeleton className="h-[46px]" /><Skeleton className="h-[46px]" /><Skeleton className="h-[46px]" /><Skeleton className="h-[46px]" /></>
                ) : SERVICES.map(svc => {
                  const svcData = servicesData.find(s => s.id === svc.id);
                  const total = svcData?.totalStock || 0;
                  const enabled = total > 0;
                  const selected = selectedService === svc.id;
                  return (
                    <button
                      key={svc.id}
                      disabled={!enabled}
                      onClick={() => {
                        setSelectedService(svc.id);
                        const newCountries = svcData?.countries || [];
                        if (!newCountries.some((c: any) => c.country === selectedCountry)) {
                          setSelectedCountry("");
                        }
                      }}
                      className={`flex items-center gap-2.5 rounded-lg border p-2.5 text-[13px] font-medium transition-all ${
                        selected ? "border-emerald-600 bg-emerald-50 shadow-[0_0_0_1px_#059669]" : "border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                      }`}
                    >
                      {brandIcon(svc.id)}
                      <span className="text-gray-900">{svc.name}</span>
                      {enabled ? (
                        <span className="ml-auto text-[10px] font-semibold text-emerald-600">{formatNum(total)}</span>
                      ) : (
                        <span className="ml-auto text-[10px] text-gray-400">No stock</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mb-4">
              <label className="mb-1.5 block text-[12px] font-medium text-gray-500">Negara</label>
              <button
                type="button"
                onClick={() => setIsCountryOpen(true)}
                disabled={loading.stock}
                className="flex w-full items-center justify-between rounded-lg border border-gray-300 bg-white p-2.5 text-[13.5px] text-gray-900 outline-none transition-colors hover:bg-gray-50 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 disabled:opacity-50"
              >
                <div className="flex items-center gap-2">
                  {selectedCountry ? (
                    <>
                      <FlagIcon country={selectedCountry} size="sm" />
                      <span className="font-medium">{selectedCountry}</span>
                      <span className="text-[11px] text-gray-400">· {formatNum(currentStock)} stok</span>
                    </>
                  ) : (
                    <span className="text-gray-400">Pilih negara untuk {SERVICES.find(s => s.id === selectedService)?.name || "layanan"}</span>
                  )}
                </div>
                <ChevronDown size={16} className="text-gray-500" />
              </button>
            </div>

            <button
              onClick={handleGenerate}
              disabled={isGenerateDisabled}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 p-2.5 text-[13px] font-semibold text-white transition-all hover:bg-emerald-700 disabled:opacity-50"
            >
              {loading.generate ? <Loader2 size={16} className="animate-spin" /> : "Generate number"}
            </button>
          </div>

          {/* RESULT AREA: CAROUSEL NOMOR AKTIF */}
          <div>
            {activeAllocations.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-[10px] border border-gray-200 bg-white p-10 text-center shadow-sm">
                <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl border border-gray-100 bg-gray-50">
                  <PackageOpen size={26} className="text-gray-400" />
                </div>
                <h3 className="mb-1 text-[15px] font-semibold text-gray-900">Belum ada nomor aktif</h3>
                <p className="max-w-[280px] text-[13px] leading-relaxed text-gray-500">
                  Pilih layanan dan negara, lalu klik Generate number. Nomor yang masih aktif akan selalu dapat dilihat kembali di sini.
                </p>
              </div>
            ) : (
              <div className="overflow-hidden">
                <div
                  ref={carouselRef}
                  onScroll={handleCarouselScroll}
                  className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
                >
                  {activeAllocations.map((a) => {
                    const remainingMs = Math.max(0, new Date(a.expires_at).getTime() - nowTick);
                    const totalSec = Math.floor(remainingMs / 1000);
                    const mm = Math.floor(totalSec / 60).toString().padStart(2, "0");
                    const ss = (totalSec % 60).toString().padStart(2, "0");
                    const cdStr = remainingMs <= 0 ? "Expired" : `${mm}:${ss}`;
                    const isActive = remainingMs > 0;
                    const phoneFmt = formatPhone(a.phone_number);
                    return (
                      <div key={a.id} className="w-full shrink-0 snap-start rounded-[10px] border border-gray-200 bg-white p-5 shadow-sm">
                        <div className="mb-4 flex items-start justify-between gap-3">
                          <div>
                            <div className="mb-1 text-[11px] font-medium uppercase tracking-wider text-gray-500">Nomor sementara Anda</div>
                            <div className="break-all text-[26px] font-semibold tracking-tight text-gray-900">{phoneFmt}</div>
                          </div>
                          <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-semibold ${
                            isActive ? 'border-emerald-200 bg-emerald-50 text-emerald-600' : 'border-red-200 bg-red-50 text-red-600'
                          }`}>
                            <span className="h-1.5 w-1.5 rounded-full bg-current"></span>
                            {isActive ? 'Active' : 'Expired'}
                          </span>
                        </div>

                        <div className="mb-4 grid grid-cols-2 gap-4 border-y border-gray-100 py-4">
                          <div className="flex items-center gap-2">
                            <FlagIcon country={a.country} size="sm" />
                            <div>
                              <span className="mb-0.5 block text-[11px] text-gray-500">Negara</span>
                              <strong className="text-[13px] font-medium text-gray-900">{a.country}</strong>
                            </div>
                          </div>
                          <div>
                            <span className="mb-0.5 block text-[11px] text-gray-500">Layanan</span>
                            <strong className="flex items-center gap-1.5 text-[13px] font-medium text-gray-900">
                              {brandIcon(a.service, 14)} <span className="capitalize">{a.service}</span>
                            </strong>
                          </div>
                          <div>
                            <span className="mb-0.5 block text-[11px] text-gray-500">Range</span>
                            <strong className="text-[13px] font-medium text-gray-900">{a.range}</strong>
                          </div>
                          <div>
                            <span className="mb-0.5 block text-[11px] text-gray-500">Kedaluwarsa</span>
                            <div className={`flex text-[13px] font-semibold tabular-nums ${isActive ? 'text-emerald-600' : 'text-red-600'}`}>
                              {cdStr === "Expired" ? "Expired" : cdStr.split("").map((char, i) => (
                                char === ":" ? <span key={i}>:</span> : <AnimatedDigit key={i} value={char} />
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <button onClick={() => copyText(phoneFmt)} className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white p-2 text-[13px] font-semibold text-gray-700 hover:bg-gray-50">
                            {copiedText === phoneFmt ? <Check size={16} /> : <Copy size={16} />} Copy number
                          </button>
                          <button onClick={() => refreshSmsFor(a.id)} className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-transparent p-2 text-[13px] font-semibold text-gray-500 hover:bg-gray-50">
                            <RefreshCw size={16} /> Refresh SMS
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {activeAllocations.length > 1 && (
                  <div className="mt-3 flex items-center justify-between gap-3 rounded-[10px] border border-gray-200 bg-white px-3 py-2 shadow-sm">
                    <button
                      onClick={() => scrollToIndex(displayIndex - 1)}
                      disabled={displayIndex === 0}
                      className="grid h-8 w-8 place-items-center rounded-md border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <div className="flex items-center gap-1.5">
                      {activeAllocations.map((_, i) => (
                        <button
                          key={i}
                          onClick={() => scrollToIndex(i)}
                          aria-label={`Nomor ${i + 1}`}
                          className={`h-1.5 rounded-full transition-all ${i === displayIndex ? "w-6 bg-emerald-600" : "w-1.5 bg-gray-300"}`}
                        />
                      ))}
                    </div>
                    <button
                      onClick={() => scrollToIndex(displayIndex + 1)}
                      disabled={displayIndex >= activeAllocations.length - 1}
                      className="grid h-8 w-8 place-items-center rounded-md border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* SMS INBOX */}
          <section className="rounded-[10px] border border-gray-200 bg-white pb-2 shadow-sm flex flex-col">
            <div className="flex items-center justify-between p-5 pb-0">
              <h2 className="text-[15px] font-semibold text-gray-900">SMS Inbox Anda</h2>
              <button onClick={refreshSmsNow} disabled={!currentAllocation} className="flex items-center gap-1.5 rounded-md border border-gray-200 px-2.5 py-1.5 text-[12px] font-semibold text-gray-500 hover:bg-gray-50 disabled:opacity-50">
                <RefreshCw size={14} /> Refresh
              </button>
            </div>
            <div className="p-5 pt-3 flex-1">
              {!currentAllocation ? (
                <div className="py-8 text-center text-gray-500"><Inbox size={28} className="mx-auto mb-2.5 text-gray-400" /><p className="text-[13px]">Belum ada nomor aktif. Generate nomor terlebih dahulu.</p></div>
              ) : loading.sms && sms.length === 0 ? (
                <div className="py-8 text-center text-gray-500"><Loader2 size={26} className="mx-auto mb-2.5 animate-spin text-gray-400" /><p className="text-[13px]">Memuat SMS...</p></div>
              ) : sms.length === 0 ? (
                <div className="py-8 text-center text-gray-500"><MessageSquareDashed size={28} className="mx-auto mb-2.5 text-gray-400" /><p className="text-[13px]">Belum ada SMS. OTP akan muncul otomatis.</p></div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {sms.map((m, i) => (
                    <div key={i} className="grid grid-cols-[32px_1fr_auto] gap-3 rounded-lg border border-gray-200 bg-white p-3.5 hover:border-gray-300">
                      <div className="grid h-8 w-8 place-items-center rounded-lg border border-gray-200 bg-gray-50">{brandIcon(currentAllocation.service, 16)}</div>
                      <div>
                        <div className="mb-0.5 flex items-center gap-2">
                          <span className="text-[12px] font-semibold capitalize text-gray-900">{currentAllocation.service}</span>
                          <span className="text-[11px] text-gray-400">{fmtTime(m.received_at)}</span>
                        </div>
                        <div className="mb-1.5 text-[11.5px] font-medium tabular-nums text-gray-500">{formatPhone(m.phone_number)}</div>
                        <div className="mb-1 text-[20px] font-bold tracking-widest tabular-nums text-gray-900">{m.otp || "------"}</div>
                        <div className="break-words text-[12.5px] leading-relaxed text-gray-500">{m.message}</div>
                      </div>
                      <div className="flex flex-col gap-1 self-start">
                        <button onClick={() => copyText(m.otp || "")} className="grid h-8 w-8 place-items-center rounded-md border border-gray-200 text-gray-500 hover:bg-gray-50" title="Copy OTP">
                          {copiedText === m.otp ? <Check size={14} /> : <Copy size={14} />}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* WORLD SMS FEED */}
          <section className="rounded-[10px] border border-gray-200 bg-white pb-2 shadow-sm flex flex-col">
            <div className="flex items-center justify-between p-5 pb-0">
              <h2 className="text-[15px] font-semibold text-gray-900 flex items-center gap-2"><Globe size={16} className="text-emerald-600"/> Live SMS World</h2>
              <span className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-600">
                <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span></span>
                Real-time
              </span>
            </div>
            <div className="p-5 pt-3 flex-1">
              {displayedWorldSms.length === 0 ? (
                <div className="py-8 text-center text-gray-500"><Loader2 size={28} className="mx-auto mb-2.5 text-gray-400 animate-spin" /><p className="text-[13px]">Menunggu transmisi global...</p></div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {displayedWorldSms.map((m, i) => (
                    <div key={i} className="flex flex-col gap-1 rounded-lg border border-gray-100 bg-gray-50/50 p-3 text-[12.5px]">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold tabular-nums text-gray-800">{formatPhone(m.number)}</span>
                        <span className="text-[10px] text-gray-400">{m.ts ? fmtTime(new Date(m.ts * 1000).toISOString()) : "Baru saja"}</span>
                      </div>
                      <div className="text-gray-600 line-clamp-1">{m.sms}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>

        {/* HISTORY */}
        <section className="rounded-[10px] border border-gray-200 bg-white pb-1 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between p-5 pb-0">
            <h2 className="text-[15px] font-semibold text-gray-900">Riwayat nomor</h2>
            {history.length > 3 && (
              <button
                onClick={() => setIsHistoryOpen(true)}
                className="flex items-center gap-1.5 rounded-md border border-gray-200 px-2.5 py-1.5 text-[12px] font-semibold text-gray-600 hover:bg-gray-50"
              >
                <History size={14} /> Lihat Semua ({history.length})
              </button>
            )}
          </div>

          <div className="hidden overflow-x-auto p-5 md:block">
            <table className="w-full border-collapse text-[12.5px]">
              <thead>
                <tr>
                  {["Nomor", "Layanan", "Negara", "Dibuat", "Status", "Kedaluwarsa"].map(h => (
                    <th key={h} className="border-b border-gray-200 p-2.5 text-left text-[11px] font-medium uppercase tracking-wider text-gray-500 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading.history ? (
                  <tr><td colSpan={6} className="p-4"><Skeleton className="h-6 w-full" /></td></tr>
                ) : displayedHistory.length === 0 ? (
                  <tr><td colSpan={6} className="p-4 text-center text-gray-500">Belum ada riwayat.</td></tr>
                ) : displayedHistory.map((a, i) => {
                  const active = a.status === "active" && new Date(a.expires_at).getTime() > nowTick;
                  const phoneFmt = formatPhone(a.phone_number);
                  return (
                    <tr key={i} className="border-b border-gray-100 last:border-0">
                      <td className="p-2.5 font-medium tabular-nums text-gray-900">
                        {phoneFmt}
                        <button onClick={() => copyText(phoneFmt)} className="ml-1.5 text-gray-400 hover:text-gray-900">
                          {copiedText === phoneFmt ? <Check size={12} /> : <Copy size={12} />}
                        </button>
                      </td>
                      <td className="p-2.5 flex items-center gap-1.5 text-gray-900">{brandIcon(a.service, 14)} <span className="capitalize">{a.service}</span></td>
                      <td className="p-2.5 text-gray-900"><div className="flex items-center gap-1.5"><FlagIcon country={a.country} size="sm" /><span>{a.country}</span></div></td>
                      <td className="p-2.5 text-[11.5px] text-gray-500">{new Date(a.created_at).toLocaleString('id-ID')}</td>
                      <td className="p-2.5">
                        <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${active ? 'border-emerald-200 bg-emerald-50 text-emerald-600' : 'border-red-200 bg-red-50 text-red-600'}`}>
                          <span className="h-1.5 w-1.5 rounded-full bg-current"></span> {active ? 'Active' : 'Expired'}
                        </span>
                      </td>
                      <td className="p-2.5 text-[11.5px] text-gray-500">{new Date(a.expires_at).toLocaleString('id-ID')}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 p-4 md:hidden">
            {loading.history ? (
              <Skeleton className="h-20 w-full" />
            ) : displayedHistory.length === 0 ? (
              <div className="py-6 text-center text-[13px] text-gray-500">Belum ada riwayat.</div>
            ) : displayedHistory.map((a, i) => {
              const active = a.status === "active" && new Date(a.expires_at).getTime() > nowTick;
              return (
                <div key={i} className="flex flex-col gap-1.5 rounded-lg border border-gray-200 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-semibold tabular-nums text-gray-900">{formatPhone(a.phone_number)}</span>
                    <span className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${active ? 'border-emerald-200 bg-emerald-50 text-emerald-600' : 'border-red-200 bg-red-50 text-red-600'}`}>{active ? 'Active' : 'Expired'}</span>
                  </div>
                  <div className="flex flex-wrap gap-2.5 text-[11.5px] text-gray-500">
                    <span className="flex items-center gap-1">{brandIcon(a.service, 12)} <span className="capitalize">{a.service}</span></span>
                    <span className="flex items-center gap-1"><FlagIcon country={a.country} size="sm" />{a.country}</span>
                    <span>{new Date(a.created_at).toLocaleDateString('id-ID')}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* BOTTOM SHEET: PILIH NEGARA */}
      <AnimatePresence>
        {isCountryOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCountryOpen(false)}
              className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed bottom-0 left-0 right-0 z-50 flex max-h-[60vh] flex-col rounded-t-2xl bg-white shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-gray-100 p-5 pb-3">
                <div className="flex items-center gap-2">
                  {brandIcon(selectedService, 16)}
                  <h3 className="text-[16px] font-semibold text-gray-900">
                    Pilih Negara · {SERVICES.find(s => s.id === selectedService)?.name}
                  </h3>
                </div>
                <button onClick={() => setIsCountryOpen(false)} className="rounded-full bg-gray-100 p-1.5 text-gray-500 hover:bg-gray-200">
                  <X size={16} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-2">
                {loading.stock ? (
                  <div className="p-4 space-y-3">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                  </div>
                ) : countriesForService.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
                    <div className="mb-4 grid h-16 w-16 place-items-center rounded-2xl border border-gray-100 bg-gray-50">
                      <PackageOpen size={32} className="text-gray-400" />
                    </div>
                    <h3 className="mb-1 text-[15px] font-semibold text-gray-900">Stok Tidak Tersedia</h3>
                    <p className="max-w-[250px] text-[13px] text-gray-500">
                      Tidak ada negara dengan stok untuk layanan {SERVICES.find(s => s.id === selectedService)?.name} saat ini.
                    </p>
                  </div>
                ) : (
                  countriesForService.map((c: any) => (
                    <button
                      key={c.country}
                      onClick={() => {
                        setSelectedCountry(c.country);
                        setIsCountryOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg p-3 text-left transition-colors hover:bg-gray-50 ${
                        selectedCountry === c.country ? "bg-emerald-50 text-emerald-700" : "text-gray-700"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <FlagIcon country={c.country} size="md" />
                        <span className="font-medium">{c.country}</span>
                      </div>
                      <span className="text-[12px] font-medium text-gray-400">{formatNum(c.stock)} stok</span>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* BOTTOM SHEET: SEMUA RIWAYAT */}
      <AnimatePresence>
        {isHistoryOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsHistoryOpen(false)}
              className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed bottom-0 left-0 right-0 z-50 flex max-h-[70vh] flex-col rounded-t-2xl bg-white shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-gray-100 p-5 pb-3">
                <div className="flex items-center gap-2">
                  <History size={16} className="text-gray-700" />
                  <h3 className="text-[16px] font-semibold text-gray-900">
                    Semua Riwayat Nomor ({history.length})
                  </h3>
                </div>
                <button onClick={() => setIsHistoryOpen(false)} className="rounded-full bg-gray-100 p-1.5 text-gray-500 hover:bg-gray-200">
                  <X size={16} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-3">
                {history.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
                    <div className="mb-4 grid h-16 w-16 place-items-center rounded-2xl border border-gray-100 bg-gray-50">
                      <History size={32} className="text-gray-400" />
                    </div>
                    <h3 className="mb-1 text-[15px] font-semibold text-gray-900">Belum Ada Riwayat</h3>
                    <p className="max-w-[250px] text-[13px] text-gray-500">Nomor yang pernah Anda alokasikan akan tampil di sini.</p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    {history.map((a, i) => {
                      const isActive = a.status === "active" && new Date(a.expires_at).getTime() > nowTick;
                      return (
                        <div
                          key={i}
                          onClick={() => {
                            if (!isActive) return;
                            const idx = activeAllocations.findIndex(x => x.id === a.id);
                            if (idx >= 0) {
                              setIsHistoryOpen(false);
                              window.setTimeout(() => scrollToIndex(idx), 180);
                            }
                          }}
                          className={`flex flex-col gap-2 rounded-lg border border-gray-200 p-3.5 ${isActive ? "cursor-pointer hover:border-emerald-300" : ""}`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[14px] font-semibold tabular-nums text-gray-900">{formatPhone(a.phone_number)}</span>
                            <span className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${isActive ? 'border-emerald-200 bg-emerald-50 text-emerald-600' : 'border-red-200 bg-red-50 text-red-600'}`}>
                              {isActive ? 'Active' : 'Expired'}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] text-gray-500">
                            <span className="flex items-center gap-1.5">{brandIcon(a.service, 12)} <span className="font-medium capitalize text-gray-700">{a.service}</span></span>
                            <span className="flex items-center gap-1.5"><FlagIcon country={a.country} size="sm" /><span className="text-gray-700">{a.country}</span></span>
                          </div>
                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-gray-400">
                            <span>Dibuat: {new Date(a.created_at).toLocaleString('id-ID')}</span>
                            <span>Kedaluwarsa: {new Date(a.expires_at).toLocaleString('id-ID')}</span>
                          </div>
                          {isActive && (
                            <div className="text-[11px] font-medium text-emerald-600">Ketuk untuk melihat nomor ini</div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
