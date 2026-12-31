"use client";

import { createPortal } from "react-dom";
import type { LaporanPeriodeKasir } from "@/types/sesiKasir";
import { StrukLaporan } from "./struk-laporan";

/**
 * Salinan struk untuk cetak dari browser (PW11): dipasang langsung di body
 * agar aturan cetak di app/globals.css dapat menyembunyikan seluruh aplikasi
 * selain area ini. Di layar tidak tampil. Ukuran kertas mengikuti printer
 * (PW131), sehingga struk panjang tidak dikecilkan ke satu lembar.
 * Laporan hanya ada sesudah data dimuat di klien, sehingga document selalu
 * tersedia saat komponen ini dirender; pemeriksaannya hanya pengaman render
 * server.
 */
export function AreaCetakStruk({ laporan }: { laporan: LaporanPeriodeKasir }) {
  if (typeof document === "undefined") return null;
  return createPortal(
    <div data-area-cetak="" className="hidden">
      <StrukLaporan laporan={laporan} cetak />
    </div>,
    document.body,
  );
}
