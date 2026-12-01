"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { BilahFilter } from "@/components/filter/bilah-filter";
import { KelompokFilter, PanelFilter, PilihanPeriode } from "@/components/filter/panel-filter";
import { DialogUnduhBulan } from "@/components/unduh/dialog-unduh-bulan";
import { usePanelFilter } from "@/hooks/use-panel-filter";
import { useTanggalHariIni } from "@/hooks/use-hari-ini";
import { EP } from "@/lib/api/endpoints";
import { labelFilterEkspor, paramEkspor, unduhDaftar } from "@/lib/unduh";
import { pilPeriodeDaftar, type PeriodeDaftar } from "@/features/stock-opname/filter";
import { useRouter } from "next/navigation";
import type { StockAdjustment } from "@/types/stockOpname";
import type { ColumnDef } from "@tanstack/react-table";
import type { LingkupLokasi } from "@/features/inventaris/cakupan";
import { useDebounce } from "@/hooks/use-debounce";
import { useHalamanStockAdjustment } from "./hooks";
import { PANJANG_CARI_ADJUSTMENT, paramHalamanAdjustment } from "./filter";
import { formatTanggalAdjustment } from "./tampilan";
import { TautanSumber } from "./tautan-sumber";
import { URL_DAFTAR_ADJUSTMENT, type RuangAdjustment } from "./ruang";

import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Scale, Eye } from "lucide-react";

const PILIHAN_UKURAN = [10, 20, 50] as const;

const TEKS: Record<RuangAdjustment, { judul: string; deskripsi: string }> = {
  outlet: {
    judul: "Jurnal Penyesuaian Stok",
    deskripsi: "Audit trail historis eksekusi perubahan saldo inventaris.",
  },
  gudang: {
    judul: "Jurnal Penyesuaian Stok Gudang",
    deskripsi: "Audit trail historis eksekusi perubahan saldo inventaris gudang.",
  },
};

interface Props {
  ruang: RuangAdjustment;
  /**
   * Lokasi atau tipe lokasi yang ditampilkan; keduanya dikirim ke server
   * (B109). Null selama lingkup belum siap.
   */
  lingkup: LingkupLokasi | null;
  /** True selama data yang menentukan lingkup (misalnya lokasi aktif) dimuat. */
  memuatLingkup?: boolean;
  /** Pengganti tabel bila lingkup tidak dapat ditentukan. */
  penghalang?: ReactNode;
  /** Pemilih lokasi di atas tabel (pemegang izin lintas outlet di ruang outlet). */
  pemilihLokasi?: ReactNode;
}

export default function HalamanDaftarStockAdjustment({
  ruang,
  lingkup,
  memuatLingkup = false,
  penghalang,
  pemilihLokasi,
}: Props) {
  const router = useRouter();
  const teks = TEKS[ruang];
  const urlDaftar = URL_DAFTAR_ADJUSTMENT[ruang];
  const [cari, setCari] = useState("");
  const cariTertunda = useDebounce(cari, 400);
  const [halaman, setHalaman] = useState(1);
  const [ukuran, setUkuran] = useState<number>(PILIHAN_UKURAN[0]);

  // Mengganti lingkup atau pencarian kembali ke halaman 1, disesuaikan saat
  // render seperti Belanja Stok, agar halaman lama tidak sempat diminta.
  // Periode dibuat (B356; pemilik proyek, 23 November 2026): kosong berarti seluruhnya.
  const [periode, setPeriode] = useState<PeriodeDaftar>({});
  const hariIni = useTanggalHariIni();
  const panel = usePanelFilter<PeriodeDaftar>({ terapan: periode, bawaan: {}, onTerapkan: setPeriode });
  const pilAktif = pilPeriodeDaftar(periode, hariIni, () => setPeriode({}));
  const kunciKriteria = JSON.stringify([lingkup, cariTertunda, periode]);
  const [kunciSebelumnya, setKunciSebelumnya] = useState(kunciKriteria);
  if (kunciSebelumnya !== kunciKriteria) {
    setKunciSebelumnya(kunciKriteria);
    setHalaman(1);
  }

  // Lokasi, tipe lokasi, dan pencarian disaring server, sehingga halaman dan
  // total tetap benar (B106, B108, B109; keputusan rancangan butir 27). Stok
  // outlet dan gudang tidak dicampur (keputusan pemilik proyek, 22 September
  // 2026). Urutan mengikuti backend, terbaru dulu: mengurutkan di klien hanya
  // mengurutkan satu halaman.
  const params = lingkup ? paramHalamanAdjustment(lingkup, cariTertunda, halaman, ukuran, periode) : null;
  const { data, isLoading, isError, isFetching } = useHalamanStockAdjustment(params);
  const adjustmentList = useMemo(() => data?.data ?? [], [data]);

  // --- COLUMNS DEFINITION ---
  const columns = useMemo<ColumnDef<StockAdjustment>[]>(
    () => [
      {
        accessorKey: "nomorAdjustment",
        meta: { label: "No. Jurnal" },
        header: () => <div className="text-kecil font-bold text-navy/60">No. Jurnal</div>,
        cell: ({ row }) => (
          <Link href={`${urlDaftar}/${row.original.id}`} className="font-bold font-mono text-navy text-isi hover:underline">
            {row.original.nomorAdjustment}
          </Link>
        ),
      },
      {
        accessorKey: "tanggal",
        meta: { label: "Tanggal Eksekusi" },
        header: () => <div className="text-kecil font-bold text-navy/60">Tanggal Eksekusi</div>,
        cell: ({ row }) => (
          <span className="text-isi font-medium text-navy/70">
            {formatTanggalAdjustment(row.original.tanggal)}
          </span>
        ),
      },
      {
        id: "sumber",
        meta: { label: "Sumber" },
        header: () => (
          <div className="text-kecil font-bold text-navy/60">Sumber</div>
        ),
        cell: ({ row }) => (
          <TautanSumber
            adjustment={row.original}
            className="text-isi font-bold text-navy"
          />
        ),
      },
      {
        id: "aksi",
        header: () => (
          <div className="text-right text-kecil font-bold text-navy/60">Aksi</div>
        ),
        cell: ({ row }) => (
          <div className="flex justify-end">
            <Button
              variant="outline"
              size="sm"
              className="cursor-pointer bg-gading border-navy/20 text-navy hover:bg-navy/5 font-bold shadow-sm h-8 px-3"
              onClick={() => router.push(`${urlDaftar}/${row.original.id}`)}
            >
              <Eye className="w-3.5 h-3.5 mr-1.5" />
              Lihat Audit Trail
            </Button>
          </div>
        ),
      },
    ],
    [router, urlDaftar],
  );

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 sm:px-4 sm:py-8">
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gading border border-navy/10 rounded-lg shadow-sm hidden sm:block">
            <Scale className="w-6 h-6 text-navy" />
          </div>
          <div className="space-y-0.5">
            <h1 className="text-judul font-bold tracking-tight text-navy">
              {teks.judul}
            </h1>
            <p className="text-isi font-medium text-navy/60">
              {teks.deskripsi}
            </p>
          </div>
        </div>
        {/* Ekspor satu baris per bahan, per bulan (B357, P85). */}
        {lingkup && !penghalang && (
          <DialogUnduhBulan
            namaData="stock adjustment"
            filterAktif={labelFilterEkspor(pilAktif, { label: "Nomor jurnal", nilai: cariTertunda })}
            unduh={({ format, bulan }) =>
              unduhDaftar(
                EP.stockOpname.adjustments,
                { ...paramEkspor(paramHalamanAdjustment(lingkup, cariTertunda, 1, 1)), format, bulan: bulan! },
                `stock-adjustment_${bulan}.${format}`,
              )
            }
          />
        )}
      </div>

      {pemilihLokasi}

      {/* DATA TABLE SECTION */}
      {penghalang ?? (
        <div className="flex w-full flex-col gap-3">
          <BilahFilter
            cari={{
              id: "cari-adjustment",
              label: "Cari nomor jurnal",
              placeholder: "Cari nomor jurnal...",
              value: cari,
              onChange: setCari,
              maxLength: PANJANG_CARI_ADJUSTMENT,
            }}
            jumlahAktif={periode.dari || periode.sampai ? 1 : 0}
            onBukaFilter={panel.buka}
            filterTerbuka={panel.terbuka}
            pil={pilAktif}
            onAturUlangSemua={() => setPeriode({})}
          />
          <PanelFilter
            terbuka={panel.terbuka}
            onTerbukaBerubah={panel.ubahTerbuka}
            jumlahAktif={panel.draf.dari || panel.draf.sampai ? 1 : 0}
            onTerapkan={panel.terapkan}
            onAturUlang={panel.aturUlang}
          >
            <KelompokFilter judul="Periode">
              <PilihanPeriode
                idAwalan={`filter-adjustment-${ruang}`}
                hariIni={hariIni}
                labelDari="Dibuat dari"
                labelSampai="Dibuat sampai"
                batasiUrutan
                rentang={{ dari: panel.draf.dari, sampai: panel.draf.sampai, periodeCepat: panel.draf.periodeCepat }}
                onUbah={({ dari, sampai, periodeCepat }) => panel.setDraf({ dari, sampai, periodeCepat })}
              />
            </KelompokFilter>
          </PanelFilter>
          <DataTable
            columns={columns}
            data={adjustmentList}
            loading={isLoading || memuatLingkup}
            emptyMessage={
              isError
                ? "Gagal memuat jurnal penyesuaian stok. Coba muat ulang halaman."
                : "Belum ada riwayat penyesuaian stok."
            }
            paginasiServer={{
              halaman,
              jumlahHalaman: data?.pagination?.totalPages ?? 1,
              total: data?.pagination?.total ?? 0,
              ukuran,
              pilihanUkuran: PILIHAN_UKURAN,
              sibuk: isFetching,
              onGantiHalaman: setHalaman,
              onGantiUkuran: (berikut) => {
                setUkuran(berikut);
                setHalaman(1);
              },
            }}
          />
        </div>
      )}
    </div>
  );
}
