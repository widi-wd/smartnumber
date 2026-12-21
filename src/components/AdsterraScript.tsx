"use client";

import { useEffect } from "react";

const ADSTERRA_SRC = "https://aarems.org/1/a1fcf108c9d49d0ed1c085e39d586cec";
const SCRIPT_ID = "adsterra-popunder";

export default function AdsterraScript() {
  useEffect(() => {
    // Popunder tidak berfungsi di Telegram Mini App (WebView memblokir popup).
    // Jika tetap ingin dimuat di Telegram, hapus blok "if (isTelegram)" di bawah.
    const isTelegram = Boolean((window as any)?.Telegram?.WebApp?.initData);
    if (isTelegram) return;

    // Cegah duplikasi saat React StrictMode / re-render
    if (document.getElementById(SCRIPT_ID)) return;

    const s = document.createElement("script");
    s.id = SCRIPT_ID;
    s.src = ADSTERRA_SRC;
    s.async = true;
    s.setAttribute("data-cfasync", "false");
    document.head.appendChild(s);
  }, []);

  return null;
}
