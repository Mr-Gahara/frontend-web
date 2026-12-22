import type { Metadata } from "next";
import { HalamanHapusAkun } from "@/features/legal/halaman-hapus-akun";

// Publik tanpa sesi (PW87), sama dengan /kebijakan-privasi.
export const metadata: Metadata = {
  title: "Hapus Akun dan Data",
  description: "Cara menghapus akun toko Tachyon POS dan datanya, atau memintanya lewat email.",
};

export default function Page() {
  return <HalamanHapusAkun />;
}
