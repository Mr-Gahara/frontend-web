"use client";

import Link from "next/link";
import { Download, ExternalLink } from "lucide-react";
import { useSudahHidrasi } from "@/hooks/use-sudah-hidrasi";
import { intentBukaAplikasi, PATH_UNDUH, perangkatAndroid } from "./buka-aplikasi";
import { KELAS_TOMBOL_KEDUA } from "./gaya";

/**
 * "Buka aplikasi" di Android, "Unduh aplikasi Android" di perangkat lain
 * (PW91). Sebelum terhidrasi selalu tautan unduhan, agar keluaran server dan
 * render pertama sama; perangkat baru dibaca di browser.
 */
export function TombolAplikasi() {
  const terhidrasi = useSudahHidrasi();
  const android = terhidrasi && perangkatAndroid(navigator.userAgent);
  if (android) {
    return (
      <a href={intentBukaAplikasi(window.location.origin)} className={KELAS_TOMBOL_KEDUA + " gap-2 self-start"}>
        <ExternalLink className="h-5 w-5" aria-hidden="true" />
        Buka aplikasi
      </a>
    );
  }
  return (
    <Link href={PATH_UNDUH} className={KELAS_TOMBOL_KEDUA + " gap-2 self-start"}>
      <Download className="h-5 w-5" aria-hidden="true" />
      Unduh aplikasi Android
    </Link>
  );
}
