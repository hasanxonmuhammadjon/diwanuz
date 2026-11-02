import type { Metadata } from "next";
import Script from "next/script";
import { Noto_Naskh_Arabic, Noto_Nastaliq_Urdu, Noto_Sans, Noto_Serif } from "next/font/google";
import { LocaleRuntime } from "@/components/locale";
import { SessionProvider } from "@/components/session";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SITE_NAME } from "@/content/site";
import "./globals.css";

const notoSans = Noto_Sans({ variable: "--font-noto-sans", subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"] });
const notoSerif = Noto_Serif({ variable: "--font-noto-serif", subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"] });
const naskh = Noto_Naskh_Arabic({ variable: "--font-naskh", subsets: ["arabic"] });
const nastaliq = Noto_Nastaliq_Urdu({ variable: "--font-nastaliq", subsets: ["arabic"] });

export const metadata: Metadata = {
  title: { default: `${SITE_NAME} — turkiy xalqlar she'riyati`, template: `%s · ${SITE_NAME}` },
  description:
    "Turkiy xalqlar she'riyati kutubxonasi: o'zbek, turk, ozarbayjon, qozoq, turkman, qirg'iz, tatar, uyg'ur va boshqa tillardagi shoirlar va she'rlar. Shoirlarga obuna bo'ling, baytlarini lentangizda o'qing.",
};

// Applies the saved theme before first paint so a dark-mode reader never sees a white flash.
const THEME_SCRIPT = `try{var t=localStorage.getItem("theme");if(t==="dark")document.documentElement.dataset.theme="dark"}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="uz"
      suppressHydrationWarning
      className={`${notoSans.variable} ${notoSerif.variable} ${naskh.variable} ${nastaliq.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Script id="theme" strategy="beforeInteractive">{THEME_SCRIPT}</Script>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:p-3 focus:bg-paper">
          Asosiy qismga o'tish
        </a>
        <SessionProvider>
          <SiteHeader />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter />
          <LocaleRuntime />
        </SessionProvider>
      </body>
    </html>
  );
}
