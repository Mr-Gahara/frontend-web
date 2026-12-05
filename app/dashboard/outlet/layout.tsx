"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth/useSession";

/**
 * Layout ruang outlet. Sejak PW60 layout ini tidak lagi menuntut
 * read-dashboard-outlet: setiap laman dijaga gerbang rutenya (IZIN_HALAMAN
 * lewat GerbangRute), dan laman Dashboard outlet sendiri menuntut
 * read-dashboard-outlet. Sebelumnya syarat itu berlaku untuk seluruh laman,
 * sehingga template Guest yang tidak memegangnya selalu terpental ke Profil.
 *
 * Isi tetap ditahan sampai sesi masuk: GerbangRute memasang isi selama sesi
 * dimuat, sehingga tanpa penahan ini laman outlet mengirim permintaan
 * sebelum lokasi kerja diketahui (LK3a).
 */
export default function OutletLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { status, sudahMasuk } = useSession();

  useEffect(() => {
    if (status !== "memuat" && !sudahMasuk) router.replace("/login");
  }, [status, sudahMasuk, router]);

  if (!sudahMasuk) return null;
  return <>{children}</>;
}
