import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { QueryProvider } from "@/components/providers/query-provider";
import { SessionProvider } from "@/components/providers/session-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Judul tab satu untuk seluruh aplikasi; template disiapkan untuk judul per
// halaman kelak. Laman utama dan 404 berada di segmen ini, sehingga judulnya
// sendiri tidak ikut template (PW35). Ikon dari app/icon.svg, apple-icon.png,
// dan favicon.ico, dibangkitkan dari TandaTachyon.
export const metadata: Metadata = {
  title: { default: "Tachyon POS", template: "%s · Tachyon POS" },
  description:
    "Aplikasi kasir untuk kafe, kedai, dan toko: kasir, stok bahan baku, keuangan, jadwal shift, sampai gudang yang memasok outlet.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SessionProvider>
          <QueryProvider>{children}</QueryProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
