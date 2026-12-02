"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { tujuanAksesGudang } from "@/features/inventaris/akses-gudang";
import { useAksesGudang } from "@/features/inventaris/use-akses-gudang";
import PesanLokasi from "@/features/inventaris/pesan-lokasi";
import { AjakanLengkapiSetup } from "@/features/langganan/ajakan-fitur";

/**
 * Penjaga ruang gudang (keputusan GD4a). Keputusannya ada di
 * tentukanAksesGudang: pengalihan hanya ke tujuan yang tidak mengirim
 * balik ke ruang gudang, sedangkan galat memuat lokasi tampil sebagai pesan
 * di tempat, dan gudang yang belum ada sebagai ajakan melengkapi setup lewat
 * wizard (PW43). Lokasi dimuat lewat useDaftarLokasi,
 * sehingga tidak diminta ulang di setiap perpindahan halaman dan berbagi
 * cache dengan sidebar (keputusan GD5a). Nama role tidak diperiksa:
 * Owner memegang seluruh permission (keputusan rancangan butir 2).
 */
export default function GudangLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { akses, lokasi } = useAksesGudang();
  const tujuan = tujuanAksesGudang(akses);

  useEffect(() => {
    if (tujuan) router.replace(tujuan);
  }, [tujuan, router]);

  if (akses === "izinkan") return <>{children}</>;

  if (akses === "gagal") {
    return (
      <div className="p-6">
        <PesanLokasi
          judul="Gagal Memuat Data Gudang"
          isi="Data lokasi tidak dapat dimuat. Periksa koneksi Anda, lalu coba lagi."
        />
        <div className="mt-4 flex justify-center">
          <Button onClick={() => lokasi.refetch()} disabled={lokasi.isFetching}>
            Coba Lagi
          </Button>
        </div>
      </div>
    );
  }

  if (akses === "belum-ada") return <AjakanLengkapiSetup fitur="wms" />;

  return (
    <div className="flex h-screen w-full items-center justify-center">
      <div className="flex flex-col items-center gap-2">
        <span className="animate-pulse text-isi font-medium text-slate-500">
          Memverifikasi data Gudang...
        </span>
      </div>
    </div>
  );
}
