import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LuxeEstate - Premium Real Estate",
  description: "Find your sanctuary",
};

import { cookies } from "next/headers";
import { getDictionary, Locale, locales, defaultLocale } from "@/lib/i18n";
import { TranslationsProvider } from "@/components/TranslationsProvider";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const localeCookie = cookieStore.get("luxe_locale")?.value;
  const locale = (locales.includes(localeCookie as Locale) ? localeCookie : defaultLocale) as Locale;
  
  const dictionary = await getDictionary(locale);

  return (
    <html lang={locale} className="h-full antialiased">
      <head>
        <link href="https://fonts.googleapis.com/icon?family=Material+Icons" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-background-light text-nordic-dark font-display min-h-full flex flex-col selection:bg-mosque selection:text-white">
        <TranslationsProvider dictionary={dictionary} locale={locale}>
          {children}
        </TranslationsProvider>
      </body>
    </html>
  );
}
