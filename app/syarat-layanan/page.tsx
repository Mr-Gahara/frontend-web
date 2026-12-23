import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VERSI_SYARAT } from "@/features/legal/berlaku";
import { HalamanSyaratLayanan } from "@/features/legal/halaman-syarat-layanan";
import { TEKS_SYARAT_LAYANAN } from "@/features/legal/teks-syarat-layanan";

// Publik tanpa sesi (PW109), seperti /kebijakan-privasi. 404 sampai teks
// finalnya tiba, karena teks sementara tidak boleh tayang (SY1a).
export const metadata: Metadata = {
  title: "Syarat Layanan",
  description: "Syarat pemakaian Tachyon POS bagi toko.",
};

export default function Page() {
  if (!VERSI_SYARAT || !TEKS_SYARAT_LAYANAN) notFound();
  return <HalamanSyaratLayanan versi={VERSI_SYARAT}>{TEKS_SYARAT_LAYANAN}</HalamanSyaratLayanan>;
}
