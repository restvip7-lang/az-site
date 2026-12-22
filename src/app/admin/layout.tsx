import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "../globals.css";
import "./admin.css";
import { adminLang, adminT } from "@/lib/admin/i18n/server";
import { LangProvider } from "@/lib/admin/i18n/client";

// The admin is a separate root layout: no site header, footer, analytics or catalogue data.
const lato = localFont({
  src: [
    { path: "../../fonts/Lato-Regular.woff2", weight: "400", style: "normal" },
    { path: "../../fonts/Lato-Bold.woff2", weight: "700", style: "normal" },
    { path: "../../fonts/Lato-Black.woff2", weight: "900", style: "normal" },
  ],
  variable: "--font-lato",
  display: "swap",
  fallback: ["system-ui", "Segoe UI", "Arial"],
});

// Every admin screen depends on the signed-in user and the database: never prerendered or cached.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await adminT();
  return {
    title: { default: t("Админка AZPO"), template: `%s · ${t("Админка AZPO")}` },
    robots: { index: false, follow: false, nocache: true },
  };
}

export const viewport: Viewport = { themeColor: "#2e5a90", width: "device-width", initialScale: 1 };

export default async function AdminRoot({ children }: { children: React.ReactNode }) {
  const lang = await adminLang();
  return (
    <html lang={lang}>
      <body className={`${lato.variable} min-h-screen antialiased`}>
        <LangProvider lang={lang}>{children}</LangProvider>
      </body>
    </html>
  );
}
