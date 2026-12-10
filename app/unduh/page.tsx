import type { Metadata } from "next";
import { HalamanUnduh } from "@/features/unduh-android/halaman-unduh";

// Publik tanpa sesi (PW95): di luar /dashboard, sehingga tidak melewati
// GerbangRute dan tidak memuat sidebar maupun data toko.
export const metadata: Metadata = {
  title: "Unduh aplikasi Android",
  description: "Unduh dan pasang aplikasi kasir Tachyon POS untuk Android.",
};

export default function Page() {
  return <HalamanUnduh />;
}
