"use client";

import { useEffect, useState } from "react";
import { useSession } from "@/lib/auth/useSession";
import { fiturWajibSetupRute } from "@/lib/auth/fitur-plan";
import { AjakanLengkapiSetup } from "@/features/langganan/ajakan-fitur";
import { useStatusSetupPenahan } from "./hooks";
import { keputusanPenahan } from "./status";

/**
 * Penahan rute yang wajib setup fitur (PW43), dipasang gerbang rute di
 * sekeliling isi dashboard. Selama setup fitur rute itu belum selesai isinya
 * tidak dipasang, sehingga tidak ada permintaan yang pasti dijawab 403
 * SETUP_FITUR_BELUM_SELESAI; yang tampil ajakan Lengkapi setup. Status dimuat
 * ulang setiap kali penahan aktif, dan disegarkan saat tipe aset, aset,
 * tarif, atau lokasi dibuat. Pembungkus ini selalu dipasang, juga di rute
 * bebas, agar isi dashboard tidak dipasang ulang saat berpindah rute.
 */
export function PenahanSetup({ pathname, children }: { pathname: string; children: React.ReactNode }) {
  const { status, adaTokenAkun, sudahMasuk } = useSession();
  const fitur = fiturWajibSetupRute(pathname);
  const aktif = status === "masuk" && adaTokenAkun && sudahMasuk && fitur !== null;
  const kueri = useStatusSetupPenahan(aktif);
  const terakhirMuat = Math.max(kueri.dataUpdatedAt, kueri.errorUpdatedAt);

  // Waktu muat terakhir saat penahan aktif, agar status "belum" dari cache
  // tidak menahan sebelum status terbaru dimuat (pola state turunan React).
  // Diulang setiap kali fitur yang ditahan berganti.
  const kunci = aktif ? fitur : null;
  const [awal, setAwal] = useState({ kunci, muat: terakhirMuat });
  if (awal.kunci !== kunci) setAwal({ kunci, muat: terakhirMuat });
  // Berpindah langsung antarfitur tidak mengubah `enabled`, sehingga status
  // dimuat ulang sendiri; dari rute bebas, `enabled` yang menyala memuatnya.
  const { refetch } = kueri;
  useEffect(() => {
    if (kunci) void refetch();
  }, [kunci, refetch]);

  const keputusan = keputusanPenahan({
    fitur,
    aktif,
    status: kueri.data,
    diperbarui: terakhirMuat > awal.muat,
    gagal: kueri.isError,
  });
  if (keputusan === "tahan" && fitur) return <AjakanLengkapiSetup fitur={fitur} />;
  if (keputusan === "tunggu") return null;
  return <>{children}</>;
}
