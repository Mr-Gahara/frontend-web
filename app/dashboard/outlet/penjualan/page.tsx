"use client";

import { useState, type ReactNode } from "react";
import HalamanDaftarPenjualan from "@/features/penjualan/halaman-daftar-penjualan";
import { useCakupanLokasiOutlet } from "@/features/inventaris/hooks";
import { SEMUA_OUTLET } from "@/features/inventaris/cakupan";
import PemilihLokasiOutlet from "@/features/inventaris/pemilih-lokasi-outlet";
import PesanLokasi from "@/features/inventaris/pesan-lokasi";
import { tentukanLingkupPenjualan } from "@/features/penjualan/filter";
import { useSession } from "@/lib/auth/useSession";

export default function PenjualanPage() {
  // Cakupan outlet (keputusan K5b) berlaku bagi setiap pengguna: outlet
  // tenant dibaca lewat /location/current tanpa read-location sejak backend
  // B397 (PW60; jalan pintas K11b dibuang). Lingkup satu lokasi disaring
  // server (keputusan RG4a).
  const { sedangMemuat } = useSession();
  const cakupan = useCakupanLokasiOutlet();
  const [pilihanLokasi, setPilihanLokasi] = useState<string>(SEMUA_OUTLET);
  const lingkup = tentukanLingkupPenjualan({
    sesiMemuat: sedangMemuat,
    cakupan,
    pilihan: pilihanLokasi,
  });

  let penghalang: ReactNode = null;
  if (cakupan.status === "gagal") {
    penghalang = (
      <PesanLokasi
        judul="Gagal Memuat Lokasi Outlet"
        isi="Lokasi kerja Anda tidak dapat dimuat. Periksa koneksi, lalu muat ulang halaman."
      />
    );
  } else if (cakupan.status === "terkunci" && !cakupan.lokasiId) {
    penghalang = (
      <PesanLokasi
        judul="Identitas Outlet Tidak Ditemukan"
        isi="Data penjualan tidak dapat ditampilkan karena lokasi outlet belum dikonfigurasi."
      />
    );
  }

  return (
    <HalamanDaftarPenjualan
      lingkup={lingkup}
      penghalang={penghalang}
      pemilihLokasi={
        cakupan.status === "lintas" ? (
          <PemilihLokasiOutlet
            lokasiOutlet={cakupan.lokasiOutlet}
            nilai={pilihanLokasi}
            onUbah={setPilihanLokasi}
          />
        ) : null
      }
    />
  );
}
