import type { Metadata } from "next";
import { HalamanKebijakanPrivasi } from "@/features/legal/halaman-kebijakan-privasi";

// Publik tanpa sesi (PW87): di luar /dashboard, sehingga tidak melewati
// GerbangRute dan tidak memuat sidebar maupun data toko.
export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description: "Data pribadi yang diproses Tachyon POS dan hak Anda atas data tersebut.",
};

export default function Page() {
  return <HalamanKebijakanPrivasi />;
}
