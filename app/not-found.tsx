import type { Metadata } from "next";
import { HalamanGalat } from "@/components/galat/halaman-galat";

// absolute: title.template root layout ikut berlaku di 404, sehingga judul
// biasa menjadi "... · Tachyon POS · Tachyon POS" (PW35).
export const metadata: Metadata = { title: { absolute: "Halaman tidak ditemukan · Tachyon POS" } };

/** 404 rute yang tidak ada dan notFound() (desain A, halaman penuh). */
export default function NotFound() {
  return <HalamanGalat kode={404} />;
}
