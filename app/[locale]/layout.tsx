import { Analytics } from "@vercel/analytics/next";
import { locale as rootLocale } from "next/root-params";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { routing } from "@/i18n/routing";
import { sans } from "@/lib/fonts";
import { motionScript } from "@/lib/motion-script";
import "@/styles/globals.css";

export const dynamicParams = false;
export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }));

/** Without JavaScript nothing is revealed on scroll, so everything is shown from the start. */
const NO_SCRIPT = `.blow .w{opacity:1;transform:none;filter:none}.role{display:block!important}.stage,.pause{display:none!important}.inline-shot{display:block}.inline-shot.phones{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}`;

export default async function LocaleLayout({ children }: { children: ReactNode }) {
  const locale = await rootLocale();
  if (!hasLocale(routing.locales, locale)) notFound();
  return (
    <html lang={locale} className={sans.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
      </head>
      <body>
        <noscript>
          <style>{NO_SCRIPT}</style>
        </noscript>
        {/* Links need the locale. Texts stay on the server and reach client components as props. */}
        <NextIntlClientProvider messages={null} formats={null}>
          {children}
        </NextIntlClientProvider>
        {/* Its script only exists on Vercel. */}
        {process.env.VERCEL && <Analytics />}
      </body>
    </html>
  );
}
