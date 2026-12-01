"use client";

import { TeksDuaBaris } from "@/components/ui/teks-dua-baris";
import Link from "next/link";
import { BilahFilter } from "@/components/filter/bilah-filter";
import { KelompokFilter, PanelFilter, PilihanSegmen } from "@/components/filter/panel-filter";
import { usePanelFilter } from "@/hooks/use-panel-filter";
import { Suspense, useMemo, useState, type ReactNode } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { id as localeID } from "date-fns/locale";
import type { PengajuanStok } from "@/types/pengajuanStok";
import { PANJANG_CARI_SERVER, type LingkupLokasi } from "@/features/inventaris/cakupan";
import { useSession } from "@/lib/auth/useSession";
import { useHalamanPengajuanStok } from "./hooks";
import { paramHalamanPengajuan, type FilterArah } from "./filter";
import { arahLokasi } from "./arah";
import { statusTerlihat, tabTerlihat, type TabPengajuan } from "./izin";
import { tahapPengajuan, type TahapPengajuan } from "./tahap";
import { LABEL_ARAH_PENGAJUAN, SLUG_TAB_PENGAJUAN, labelTabPengajuan, labelTahapPengajuan, namaPeninjau } from "./tampilan";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  PlusCircle,
  Clock,
  CheckCircle2,
  XCircle,
  Inbox,
  MoreHorizontal,
} from "lucide-react";
import { useDebounce } from "@/hooks/use-debounce";
import { useTabUrl } from "@/hooks/use-tab-url";
import { ajakanGalatFitur } from "@/features/langganan/ajakan-fitur";

// --- Helpers ---
const formatTanggal = (iso: string | null) => {
  if (!iso) return "-";
  return format(new Date(iso), "dd MMM yyyy, HH:mm", { locale: localeID });
};

const getStatusBadge = (tahap: TahapPengajuan, label: string) => {
  switch (tahap) {
    case "DRAFT":
      return <Badge className="bg-slate-100 text-slate-700 hover:bg-slate-200 border-none font-bold">{label}</Badge>;
    case "SUBMITTED":
      return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-200 border-none font-bold"><Clock className="w-3 h-3 mr-1" /> {label}</Badge>;
    case "PERLU_SURAT_JALAN":
      return <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-none font-bold"><CheckCircle2 className="w-3 h-3 mr-1" /> {label}</Badge>;
    case "SURAT_JALAN_DIBUAT":
      return <Badge className="bg-indigo-100 text-indigo-700 hover:bg-indigo-200 border-none font-bold">{label}</Badge>;
    case "COMPLETED":
      return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-200 border-none font-bold">{label}</Badge>;
    case "REJECTED":
      return <Badge className="bg-rose-100 text-rose-700 hover:bg-rose-200 border-none font-bold"><XCircle className="w-3 h-3 mr-1" /> {label}</Badge>;
    default:
      return <Badge variant="outline">{label}</Badge>;
  }
};

/** Pilihan baris per halaman (DataTable opt-in, pemilik proyek 17 Oktober 2026). */
const PILIHAN_UKURAN = [10, 20, 50] as const;

interface TeksRuang {
  judul: string;
  deskripsi: string;
  urlDaftar: string;
  urlBuat: string | null;
  tab: readonly TabPengajuan[];
  tabBawaan: TabPengajuan;
  placeholderCari: string;
  kolomInfo: string;
  kolomLokasi: string;
  kolomItem: string;
  kosong: string;
}

const TEKS: Record<"outlet" | "gudang", TeksRuang> = {
  outlet: {
    judul: "Pengajuan Stok Barang",
    deskripsi: "Kelola permintaan stok dari gudang dan pengembalian stok ke gudang.",
    urlDaftar: "/dashboard/outlet/inventaris/pengajuanStok",
    urlBuat: "/dashboard/outlet/inventaris/pengajuanStok/buatPengajuan",
    tab: ["ALL", "DRAFT", "SUBMITTED", "DISETUJUI", "REJECTED", "COMPLETED"],
    tabBawaan: "ALL",
    placeholderCari: "Cari No. Pengajuan...",
    kolomInfo: "Informasi Pengajuan",
    kolomLokasi: "Rute",
    kolomItem: "Item",
    kosong: "Tidak ada data pengajuan stok yang ditemukan.",
  },
  gudang: {
    judul: "Inbox Permintaan Stok",
    deskripsi: "Tinjau permintaan stok dari outlet dan pengembalian stok ke gudang.",
    urlDaftar: "/dashboard/gudang/pengajuanStok",
    urlBuat: null,
    tab: ["SUBMITTED", "PERLU_SURAT_JALAN", "COMPLETED", "REJECTED", "ALL"],
    tabBawaan: "SUBMITTED",
    placeholderCari: "Cari No. Pengajuan / Outlet...",
    kolomInfo: "Nomor & Tanggal",
    kolomLokasi: "Rute",
    kolomItem: "Jumlah Item",
    kosong: "Belum ada permintaan stok di kategori ini.",
  },
};

interface Props {
  ruang: keyof typeof TEKS;
  /** null selama cakupan lokasi belum siap: belum ada permintaan. */
  lingkup: LingkupLokasi | null;
  memuatLingkup?: boolean;
  /** Pemilih lokasi di samping pencarian (owner di ruang outlet). */
  pemilihLokasi?: ReactNode;
  /** Pesan pengganti bila lokasi gagal dimuat atau belum dikonfigurasi. */
  penghalang?: ReactNode;
}

function IsiDaftarPengajuanStok({
  ruang,
  lingkup,
  memuatLingkup = false,
  pemilihLokasi,
  penghalang,
}: Props) {
  const router = useRouter();
  const teks = TEKS[ruang];
  const urlBuat = teks.urlBuat;
  const { permissions } = useSession();
  // Tab status yang selalu kosong bagi pengguna ini disembunyikan (izin.ts).
  const tabTampil = tabTerlihat(teks.tab, permissions ?? []);
  
  // --- States ---
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearch = useDebounce(searchTerm, 500);
  const [filterArah, setFilterArah] = useState<FilterArah>("SEMUA");
  const panel = usePanelFilter<FilterArah>({ terapan: filterArah, bawaan: "SEMUA", onTerapkan: setFilterArah });
  // Tab dari ?tab= (lib/tab-url.ts); tab yang disembunyikan izin tidak dapat dibuka lewat URL.
  const [activeTab, setActiveTab] = useTabUrl(SLUG_TAB_PENGAJUAN[ruang], tabTampil, teks.tabBawaan);

  const [halaman, setHalaman] = useState(1);
  const [ukuran, setUkuran] = useState<number>(PILIHAN_UKURAN[0]);

  // Mengganti lingkup, tab, arah, atau pencarian kembali ke halaman 1,
  // disesuaikan saat render seperti Belanja Stok, agar halaman lama tidak
  // sempat diminta.
  const kunciKriteria = JSON.stringify([lingkup, activeTab, filterArah, debouncedSearch]);
  const [kunciSebelumnya, setKunciSebelumnya] = useState(kunciKriteria);
  if (kunciSebelumnya !== kunciKriteria) {
    setKunciSebelumnya(kunciKriteria);
    setHalaman(1);
  }

  // --- Queries ---
  // Tab, arah, lingkup, dan pencarian disaring server, sehingga halaman dan
  // total tetap benar (B104, B108, B109, B110; keputusan rancangan butir 27):
  // features/pengajuan-stok/filter.ts. Lingkup null berarti cakupan lokasi
  // belum siap; params null berarti filter arah bertentangan dengan tab,
  // sehingga tabel kosong tanpa permintaan, bukan data tab sebelumnya.
  const params = lingkup
    ? paramHalamanPengajuan(
        {
          ruang,
          tab: activeTab,
          arah: filterArah,
          lingkup,
          cari: debouncedSearch,
          statusTerlihat: statusTerlihat(permissions ?? []),
        },
        halaman,
        ukuran,
      )
    : null;
  const { data, isLoading: memuatDaftar, isError, isFetching, error } = useHalamanPengajuanStok(params);
  // Toko Pro tanpa gudang dijawab 403 SETUP_FITUR_BELUM_SELESAI (B234): ajakan melengkapi setup (butir 5).
  const ajakanFitur = ajakanGalatFitur(error, "wms");
  const isLoading = memuatLingkup || memuatDaftar;
  const filteredData = params ? (data?.data ?? []) : [];
  const total = params ? (data?.pagination?.total ?? 0) : 0;
  const jumlahHalaman = params ? (data?.pagination?.totalPages ?? 1) : 1;

  // Aksi baris di menu titik tiga (TB7a, P-A): langsung membuka halaman detail.
  const kolom = useMemo<ColumnDef<PengajuanStok>[]>(
    () => [
      {
        id: "info",
        header: teks.kolomInfo,
        cell: ({ row }) => (
          <div className="flex flex-col">
            <Link href={`${teks.urlDaftar}/${row.original.id}`} className="w-fit font-bold font-mono text-navy hover:underline">
              {row.original.nomorPengajuan}
            </Link>
            <span className="text-kecil font-medium text-navy/50 mt-1">
              {formatTanggal(row.original.createdAt)}
            </span>
          </div>
        ),
      },
      {
        id: "arah",
        header: "Arah",
        cell: ({ row }) => {
          const arah = arahLokasi(row.original.dariLokasi, row.original.keLokasi);
          if (!arah) return <span className="text-navy/50">-</span>;
          return (
            <Badge
              className={
                arah === "OUTLET_KE_GUDANG"
                  ? "bg-karamel/20 hover:bg-karamel/20 text-navy border border-karamel font-bold"
                  : "bg-navy/10 hover:bg-navy/10 text-navy border border-transparent font-bold"
              }
            >
              {LABEL_ARAH_PENGAJUAN[arah]}
            </Badge>
          );
        },
      },
      {
        id: "lokasi",
        header: teks.kolomLokasi,
        meta: { lebarBungkus: 200 },
        cell: ({ row }) => (
          <div className="flex flex-col">
            <TeksDuaBaris
              teks={`${row.original.dariLokasi?.nama || "-"} ke ${row.original.keLokasi?.nama || "-"}`}
              className="font-medium text-navy/80"
            />
            {ruang === "gudang" && (
              <span className="text-kecil font-medium text-navy/50 capitalize mt-1">
                Pembuat: {row.original.dimintaOleh?.nama || "-"}
              </span>
            )}
          </div>
        ),
      },
      {
        id: "item",
        header: teks.kolomItem,
        cell: ({ row }) => (
          <span className="font-bold text-navy bg-navy/5 px-3 py-1 rounded-lg">
            {row.original.items?.length || 0} Macam
          </span>
        ),
      },
      {
        id: "status",
        header: "Status",
        cell: ({ row }) => {
          const nama = namaPeninjau(row.original);
          // Di kartu HP peninjau sebaris di samping lencana agar tidak berdempet (20 November 2026).
          return (
            <div className="flex flex-col items-start gap-1 kartu:flex-row kartu:flex-wrap kartu:items-center kartu:gap-x-2">
              {getStatusBadge(tahapPengajuan(row.original), labelTahapPengajuan(ruang, row.original))}
              {nama && <span className="text-kecil font-medium text-navy/60">oleh {nama}</span>}
            </div>
          );
        },
      },
      {
        id: "aksi",
        header: () => <div className="text-right">Aksi</div>,
        cell: ({ row }) => {
          const label =
            ruang === "gudang"
              ? "Tinjau"
              : row.original.status === "DRAFT"
                ? "Lanjutkan draft"
                : "Lihat detail";
          return (
            <div className="flex justify-end">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 cursor-pointer text-navy/70 hover:text-navy hover:bg-navy/5"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                    <span className="sr-only">Buka menu</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="bg-gading border-navy/10">
                  <DropdownMenuItem
                    className="cursor-pointer font-bold text-navy/80"
                    onClick={() => router.push(`${teks.urlDaftar}/${row.original.id}`)}
                  >
                    {label}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        },
      },
    ],
    [ruang, teks, router],
  );

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 sm:px-4 sm:py-8">
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-judul font-bold tracking-tight text-navy flex items-center gap-2">
            {ruang === "gudang" && <Inbox className="w-6 h-6 text-karamel" />}
            {teks.judul}
          </h1>
          <p className="text-isi font-medium text-navy/60">
            {teks.deskripsi}
          </p>
        </div>
        {urlBuat && (
          <Button
            onClick={() => router.push(urlBuat)}
            size="aksi"
            className="bg-karamel text-navy hover:bg-karamel/90 shadow-sm w-full sm:w-auto"
          >
            <PlusCircle className="h-4 w-4" /> Buat Pengajuan Baru
          </Button>
        )}
      </div>

      {penghalang}

      {/* FILTER & TABS */}
      {/* Tab status dan filter dua baris: berdampingan, tab terjepit sampai 128 px di 1280 px. */}
      <div className="flex flex-col items-start gap-4 border-b border-navy/10 pb-4">
        <div className="flex items-center gap-1 overflow-x-auto w-full pb-2 sm:pb-0 hide-scrollbar">
          {tabTampil.map((tab) => (
            <Button
              key={tab}
              variant="ghost"
              size="sm"
              aria-pressed={activeTab === tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-full px-4 font-bold transition-all text-kecil ${
                activeTab === tab
                  ? "bg-navy text-white hover:bg-navy/90"
                  : "text-navy/60 hover:text-navy hover:bg-navy/5"
              }`}
            >
              {labelTabPengajuan(ruang, tab)}
            </Button>
          ))}
        </div>

        {pemilihLokasi}
        <div className="w-full">
          <BilahFilter
            cari={{
              id: `cari-pengajuan-${ruang}`,
              label: "Cari pengajuan",
              placeholder: teks.placeholderCari,
              value: searchTerm,
              onChange: (v) => setSearchTerm(v.slice(0, PANJANG_CARI_SERVER)),
            }}
            jumlahAktif={filterArah === "SEMUA" ? 0 : 1}
            onBukaFilter={panel.buka}
            filterTerbuka={panel.terbuka}
            pil={
              filterArah === "SEMUA"
                ? []
                : [{ kunci: "arah", label: `Arah: ${LABEL_ARAH_PENGAJUAN[filterArah]}`, onHapus: () => setFilterArah("SEMUA") }]
            }
            onAturUlangSemua={() => setFilterArah("SEMUA")}
          />
        </div>
        <PanelFilter
          terbuka={panel.terbuka}
          onTerbukaBerubah={panel.ubahTerbuka}
          jumlahAktif={panel.draf === "SEMUA" ? 0 : 1}
          onTerapkan={panel.terapkan}
          onAturUlang={panel.aturUlang}
        >
          <KelompokFilter judul="Arah">
            <PilihanSegmen
              label="Arah"
              nilai={panel.draf === "SEMUA" ? undefined : panel.draf}
              opsi={(["GUDANG_KE_OUTLET", "OUTLET_KE_GUDANG"] as const).map((v) => ({ nilai: v, label: LABEL_ARAH_PENGAJUAN[v] }))}
              onUbah={(arah) => panel.setDraf(arah ?? "SEMUA")}
            />
          </KelompokFilter>
        </PanelFilter>
      </div>

      {/* TABEL: DataTable, kartu per baris (TB1a sampai TB7a) */}
      {ajakanFitur ? (
        ajakanFitur
      ) : isError ? (
        <p
          role="alert"
          className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-8 text-center text-isi font-bold text-rose-600"
        >
          Gagal memuat pengajuan stok. Periksa koneksi, lalu muat ulang halaman.
        </p>
      ) : (
        <DataTable
          columns={kolom}
          data={filteredData}
          loading={isLoading}
          kartuLega
          emptyMessage={teks.kosong}
          paginasiServer={{
            halaman,
            jumlahHalaman,
            total,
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
      )}
    </div>
  );
}

/** useSearchParams membutuhkan batas Suspense agar halaman tetap dapat dirender statis. */
export default function HalamanDaftarPengajuanStok(props: Props) {
  return (
    <Suspense fallback={null}>
      <IsiDaftarPengajuanStok {...props} />
    </Suspense>
  );
}
