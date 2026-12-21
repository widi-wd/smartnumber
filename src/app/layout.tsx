import type { Metadata } from "next";
import Script from "next/script";
import { Inter } from "next/font/google";
import "./globals.css";
import AdsterraScript from "@/components/AdsterraScript";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "smartnumber — Temporary Numbers",
  description: "Dapatkan nomor virtual sementara untuk menerima OTP.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" suppressHydrationWarning className={inter.className}>
      <head>
        <Script
          src="https://telegram.org/js/telegram-web-app.js"
          strategy="beforeInteractive"
        />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=window.Telegram&&window.Telegram.WebApp;if(t&&t.initData){if(t.colorScheme==='dark')document.documentElement.classList.add('dark')}else if(localStorage.getItem('smartnumber_theme')==='dark'){document.documentElement.classList.add('dark')}}catch(e){}",
          }}
        />
      </head>
      <body>
        {children}
        <AdsterraScript />
      </body>
    </html>
  );
}
