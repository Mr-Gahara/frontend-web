"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { KotakCari } from "@/components/filter/bilah-filter";
import { useRouter } from "next/navigation";
import { useDebounce } from "@/hooks/use-debounce";
import { format, formatDistanceToNow } from "date-fns";
import { id as localeID } from "date-fns/locale";
import { useCakupanLokasiOutlet } from "@/features/inventaris/hooks";
import { lingkupOutlet, SEMUA_OUTLET } from "@/features/inventaris/cakupan";
import PemilihLokasiOutlet from "@/features/inventaris/pemilih-lokasi-outlet";
import PesanLokasi from "@/features/inventaris/pesan-lokasi";
import { useHalamanSuratJalan } from "./hooks";
import { PILIHAN_UKURAN_PEMANTAUAN, paramHalamanPemantauan, type LingkupSisi } from "./filter";
import { KakiPaginasi } from "@/components/ui/kaki-paginasi";
import { RUANG_SURAT_JALAN, type RuangSuratJalan } from "./ruang";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Truck,
  ArrowRight,
  PackageOpen,
  Package,
  CheckCircle2,
} from "lucide-react";
import { ajakanGalatFitur } from "@/features/langganan/ajakan-fitur";

// --- Helpers ---
const formatTanggal = (iso: string | null) => {
  if (!iso) return "-";
  return format(new Date(iso), "dd MMM yyyy, HH:mm", { locale: localeID });
};

const getLamaPerjalanan = (tanggalKirim: string | null) => {
  if (!tanggalKirim) return "-";
  return formatDistanceToNow(new Date(tanggalKirim), { locale: localeID, addSuffix: true });
};

/**
 * Daftar penerimaan barang di ruang outlet: surat jalan DIKIRIM menuju cakupan
 * outlet pengguna. Pemegang izin lintas outlet melihat seluruh outlet dengan
 * pemilih, pengguna lain hanya lokasi aktif, yaitu outlet milik tenant
 * (useCakupanLokasiOutlet; keputusan pemilik proyek 21 dan 22 September 2026).
 * Berhalaman di server sejak 20 November 2026: status, lokasi atau tipe
 * lokasi tujuan, dan pencarian nomor atau nama lokasi asal maupun tujuan
 * disaring backend (paramHalamanPemantauan); polling 30 detik pada halaman
 * yang sedang dibuka.
 */
export default function HalamanDaftarPenerimaan({ ruang }: { ruang: RuangSuratJalan }) {
  const konfig = RUANG_SURAT_JALAN[ruang];
  const router = useRouter();

  // --- State ---
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearch = useDebounce(searchTerm, 500);
  const cakupan = useCakupanLokasiOutlet();
  const [pilihanLokasi, setPilihanLokasi] = useState<string>(SEMUA_OUTLET);
  const [halaman, setHalaman] = useState(1);
  const [ukuran, setUkuran] = useState<number>(PILIHAN_UKURAN_PEMANTAUAN[0]);

  // --- Queries ---
  // Outlet mengikuti cakupan outlet; gudang menerima di seluruh gudang tenant (Model bisnis MVP).
  const lingkup = ruang === "outlet" ? lingkupOutlet(cakupan, pilihanLokasi) : null;
  const siap = ruang === "gudang" || lingkup !== null;
  const tujuan: LingkupSisi | undefined =
    ruang === "gudang"
      ? { tipeLokasi: konfig.tipe }
      : lingkup
        ? lingkup.locationID
          ? { lokasiID: lingkup.locationID }
          : { tipeLokasi: lingkup.tipeLokasi ?? "Outlet" }
        : undefined;
  const {
    data,
    isLoading: isLoadingTransfers,
    isFetching,
    isError,
    error,
  } = useHalamanSuratJalan(
    siap ? paramHalamanPemantauan({ tujuan, cari: debouncedSearch, halaman, ukuran }) : null,
    { refetchInterval: 30000 },
  );
  const filteredData = data?.data ?? [];
  const paginasi = data?.pagination ?? null;
  // Polling dapat menyusutkan jumlah halaman (surat jalan diterima); halaman
  // yang tidak ada lagi dimundurkan ke halaman terakhir.
  if (paginasi && paginasi.totalPages > 0 && halaman > paginasi.totalPages) setHalaman(paginasi.totalPages);
  const isLoading = (ruang === "outlet" && cakupan.status === "memuat") || isLoadingTransfers;

  let penghalang: ReactNode = null;
  if (ruang === "outlet" && cakupan.status === "gagal") {
    penghalang = (
      <PesanLokasi
        judul="Gagal Memuat Lokasi Outlet"
        isi="Lokasi kerja Anda tidak dapat dimuat. Periksa koneksi, lalu muat ulang halaman."
      />
    );
  } else if (ruang === "outlet" && cakupan.status === "terkunci" && !cakupan.lokasiId) {
    penghalang = (
      <PesanLokasi
        judul="Identitas Outlet Tidak Ditemukan"
        isi="Lokasi kerja Anda saat ini belum dikonfigurasi, sehingga penerimaan barang tidak dapat ditampilkan. Hubungi owner atau admin."
      />
    );
  } else if (ajakanGalatFitur(error, "wms")) {
    // Toko Pro tanpa gudang dijawab 403 SETUP_FITUR_BELUM_SELESAI (B234): ajakan melengkapi setup (butir 5).
    penghalang = ajakanGalatFitur(error, "wms");
  } else if (isError) {
    penghalang = (
      <PesanLokasi
        judul="Gagal Memuat Surat Jalan"
        isi="Daftar surat jalan tidak dapat dimuat. Periksa koneksi, lalu muat ulang halaman."
      />
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 sm:px-4 sm:py-8">
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl shrink-0 shadow-sm text-amber-600">
            <PackageOpen className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h1 className="text-judul font-bold tracking-tight text-navy">
              Penerimaan Barang (Inbound)
            </h1>
            <p className="text-isi font-medium text-navy/60">
              {ruang === "outlet"
                ? "Pantau dan konfirmasi fisik barang yang sedang dikirim dari gudang."
                : "Pantau dan konfirmasi fisik barang pengembalian yang sedang dikirim dari outlet."}
            </p>
          </div>
        </div>

        {ruang === "outlet" && cakupan.status === "lintas" && (
          <PemilihLokasiOutlet
            lokasiOutlet={cakupan.lokasiOutlet}
            nilai={pilihanLokasi}
            onUbah={(nilai) => {
              setPilihanLokasi(nilai);
              setHalaman(1);
            }}
          />
        )}
        <KotakCari
          id="cari-penerimaan"
          label="Cari penerimaan"
          placeholder={`Cari SJ / Nama ${konfig.lawan} Asal...`}
          value={searchTerm}
          onChange={(nilai) => {
            setSearchTerm(nilai);
            setHalaman(1);
          }}
        />
      </div>

      {/* GRID KARTU KEDATANGAN */}
      {penghalang ?? (
      <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-55 w-full rounded-2xl bg-navy/10" />
          ))
        ) : filteredData.length === 0 ? (
          <div className="col-span-full py-20 text-center bg-white border border-navy/10 rounded-2xl shadow-sm">
            <div className="flex flex-col items-center justify-center gap-4">
              <div className="bg-krem p-6 rounded-full text-navy/20">
                <CheckCircle2 className="w-16 h-16" />
              </div>
              <div className="space-y-1">
                <h3 className="text-subjudul font-bold text-navy">Tidak Ada Kiriman Tertunda</h3>
                <p className="text-isi font-medium text-navy/50 max-w-md mx-auto">
                  Belum ada armada logistik yang sedang dalam perjalanan menuju {konfig.tipe} ini. Sistem akan otomatis memunculkan data jika Gudang memproses Surat Jalan baru.
                </p>
              </div>
            </div>
          </div>
        ) : (
          filteredData.map((item) => (
            <div key={item.id} className="bg-white border border-navy/10 rounded-2xl shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col relative group">
              {/* Efek Garis Samping */}
              <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-amber-400 opacity-80" />
              
              <div className="pl-5 pr-4 py-4 border-b border-navy/5 flex justify-between items-start">
                <div className="flex flex-col gap-1">
                  {/* Nomor juga tautan ke halaman terima, seperti tombol Proses Terima (PW39). */}
                  <Link
                    href={`${konfig.urlPenerimaan}/${item.id}`}
                    className="w-fit font-mono font-bold text-navy text-subjudul leading-none hover:underline"
                  >
                    {item.nomorTransfer}
                  </Link>
                  <span className="text-kecil font-bold text-navy/50 capitalize">
                    Pengirim: {item.pengirim?.nama || "-"}
                  </span>
                </div>
                <Badge className="bg-amber-100 text-amber-700 border-none text-mikro font-bold px-2 py-0.5 animate-pulse shrink-0">
                  <Truck className="w-3 h-3 mr-1" /> Menuju Toko
                </Badge>
              </div>
              
              <div className="p-5 space-y-4 flex-1 pl-6">
                {/* Rute Visual */}
                <div className="flex items-start gap-3">
                  <div className="flex flex-col items-center mt-1">
                    <div className="w-2.5 h-2.5 rounded-full bg-navy/20" />
                    <div className="w-0.5 h-6 bg-navy/10" />
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" />
                  </div>
                  <div className="flex flex-col justify-between h-11.5 flex-1">
                    <div className="flex flex-col">
                      <span className="text-mikro font-bold text-navy/40 uppercase">Dari {konfig.lawan}</span>
                      <span className="text-isi font-bold text-navy truncate leading-tight">{item.dariLokasi?.nama || "Gudang"}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-mikro font-bold text-emerald-600/70 uppercase">Tujuan</span>
                      <span className="text-isi font-bold text-emerald-700 truncate leading-tight">Lokasi Anda</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 bg-gading p-3 rounded-xl border border-navy/5 mt-2">
                  <div className="flex flex-col">
                    <span className="text-mikro font-bold text-navy/50 uppercase">Diberangkatkan</span>
                    <span className="text-kecil font-bold text-navy">{formatTanggal(item.tanggalKirim)}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-mikro font-bold text-navy/50 uppercase">Estimasi Waktu</span>
                    <span className="text-kecil font-bold text-amber-600">{getLamaPerjalanan(item.tanggalKirim)}</span>
                  </div>
                </div>
              </div>

              <div className="px-5 py-3 bg-blue-50/50 border-t border-blue-100 flex items-center justify-between mt-auto">
                 <div className="flex items-center gap-1.5 text-kecil font-bold text-blue-800">
                  <Package className="w-4 h-4" />
                  {item.items?.length || 0} Macam Barang
                </div>
                <Button 
                  size="sm" 
                  className="font-bold bg-navy text-gading hover:bg-navy/90 shadow-sm"
                  onClick={() => router.push(`${konfig.urlPenerimaan}/${item.id}`)}
                >
                  Proses Terima <ArrowRight className="w-4 h-4 ml-1.5" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
      {!isLoading && (
        <KakiPaginasi
          total={paginasi?.total ?? filteredData.length}
          halaman={halaman}
          jumlahHalaman={Math.max(1, paginasi?.totalPages ?? 1)}
          bisaSebelumnya={!isFetching && halaman > 1}
          bisaBerikutnya={!isFetching && halaman < (paginasi?.totalPages ?? 1)}
          onSebelumnya={() => setHalaman(halaman - 1)}
          onBerikutnya={() => setHalaman(halaman + 1)}
          ukuran={ukuran}
          pilihanUkuran={PILIHAN_UKURAN_PEMANTAUAN}
          onGantiUkuran={(baru) => {
            setUkuran(baru);
            setHalaman(1);
          }}
        />
      )}
      </div>
      )}
    </div>
  );
}