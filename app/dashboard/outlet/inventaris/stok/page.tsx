"use client";

import { useState, useMemo, Suspense } from "react";
import { useTabUrl } from "@/hooks/use-tab-url";
import { SLUG_TAB_STOK, TAB_STOK } from "@/features/inventaris/tab-stok";
import { KotakCari } from "@/components/filter/bilah-filter";
import { DialogUnduhBulan } from "@/components/unduh/dialog-unduh-bulan";
import { KeteranganDiubah } from "@/components/keterangan-diubah";
import { EP } from "@/lib/api/endpoints";
import { paramEkspor, unduhDaftar } from "@/lib/unduh";
import { rincianKemasan, teksStokDasar } from "@/features/inventaris/stok-terbaca";
import type { ColumnDef } from "@tanstack/react-table";
import { useDebounce } from "@/hooks/use-debounce";
import { PILIHAN_UKURAN_STOK, paramHalamanInventory } from "@/features/inventaris/cakupan";
import { pesanError } from "@/lib/api/error";
import {
  useCakupanLokasiOutlet,
  useHalamanInventory,
  useOpnameInventory,
  useUbahStokMinimum,
} from "@/features/inventaris/hooks";
import PesanLokasi from "@/features/inventaris/pesan-lokasi";
import MenuAksiStok from "@/features/inventaris/menu-aksi-stok";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Inventory } from "@/types/inventory";

// --- Components ---
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import {
  MapPin,
  AlertTriangle,
  Loader2,
} from "lucide-react";

function IsiStokInventoryPage() {

  // --- Filter States ---
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearch = useDebounce(searchTerm, 500);
  const [selectedLocation, setSelectedLocation] = useState<string>("all");
  const [filterTab, setFilterTab] = useTabUrl(SLUG_TAB_STOK, TAB_STOK, "ALL");
  const [halaman, setHalaman] = useState(1);
  const [ukuran, setUkuran] = useState<number>(PILIHAN_UKURAN_STOK[0]);

  // Mengganti lokasi, tab, atau pencarian kembali ke halaman 1, disesuaikan
  // saat render agar halaman lama tidak sempat diminta.
  const kunciKriteria = JSON.stringify([selectedLocation, filterTab, debouncedSearch]);
  const [kunciSebelumnya, setKunciSebelumnya] = useState(kunciKriteria);
  if (kunciSebelumnya !== kunciKriteria) {
    setKunciSebelumnya(kunciKriteria);
    setHalaman(1);
  }

  // --- Modal States ---
  const [minStockModal, setMinStockModal] = useState<{
    isOpen: boolean;
    data: Inventory | null;
    inputValue: number | "";
  }>({ isOpen: false, data: null, inputValue: "" });

  const [opnameModal, setOpnameModal] = useState<{
    isOpen: boolean;
    data: Inventory | null;
    fisikAktual: number | "";
    catatan: string;
  }>({ isOpen: false, data: null, fisikAktual: "", catatan: "" });

  // --- Queries ---
  // Cakupan lokasi: pemegang izin lintas outlet memilih "Semua Lokasi" atau satu
  // outlet; pengguna lain selalu lokasi aktif (outlet tenant), tanpa pemilih.
  const cakupan = useCakupanLokasiOutlet();
  const isLoadingLokasi = cakupan.status === "memuat";
  const lokasiOutlet = cakupan.status === "lintas" ? cakupan.lokasiOutlet : [];
  const filterLokasi =
    cakupan.status === "lintas"
      ? { locationID: selectedLocation !== "all" ? selectedLocation : undefined }
      : cakupan.status === "terkunci" && cakupan.lokasiId
        ? { locationID: cakupan.lokasiId }
        : null;

  // Satu halaman stok dari server (null berarti belum siap: tidak ada
  // permintaan). Hanya lokasi bertipe Outlet (stok outlet dan gudang tidak
  // tercampur), pencarian, dan tab Stok Kritis disaring server bersama
  // paginasinya (P79, B342; keputusan rancangan butir 27, PV1a).
  const {
    data: halamanStok,
    isLoading: isLoadingInventory,
    isFetching: memuatStok,
    isError: gagalMemuatStok,
  } = useHalamanInventory(
    filterLokasi
      ? paramHalamanInventory({
          locationID: filterLokasi.locationID,
          tipeLokasi: "Outlet",
          cari: debouncedSearch,
          kritis: filterTab === "CRITICAL",
          halaman,
          ukuran,
        })
      : null,
  );
  const filteredInventory = halamanStok?.data ?? [];

  // --- Mutations ---
  const updateMinStockMutation = useUbahStokMinimum({
    onSuccess: () => {
      toast.success("Berhasil", {
        description: "Batas minimum stok diperbarui.",
      });
      setMinStockModal({ isOpen: false, data: null, inputValue: "" });
    },
    onError: (err) => {
      toast.error("Gagal", {
        description: pesanError(err, "Gagal mengupdate stok minimum."),
      });
    },
  });

  const submitOpnameMutation = useOpnameInventory({
    onSuccess: () => {
      toast.success("Opname Berhasil", {
        description: "Stok fisik telah disesuaikan.",
      });
      setOpnameModal({
        isOpen: false,
        data: null,
        fisikAktual: "",
        catatan: "",
      });
    },
    onError: (err) => {
      toast.error("Gagal", {
        description: pesanError(err, "Gagal menyesuaikan stok fisik."),
      });
    },
  });

  // --- Handlers ---
  const handleUpdateMinStock = () => {
    if (!minStockModal.data || minStockModal.inputValue === "") return;
    updateMinStockMutation.mutate({
      id: minStockModal.data.id,
      stokMinimum: Number(minStockModal.inputValue),
    });
  };

  const handleSubmitOpname = () => {
    if (!opnameModal.data || opnameModal.fisikAktual === "") return;
    submitOpnameMutation.mutate({
      id: opnameModal.data.id,
      fisikAktual: Number(opnameModal.fisikAktual),
      catatan: opnameModal.catatan,
    });
  };

  // Aksi baris di menu titik tiga (TB7a, TB16a).
  const kolom = useMemo<ColumnDef<Inventory>[]>(
    () => [
      {
        id: "nama",
        header: "Nama Barang",
        cell: ({ row }) => (
          <div className="flex flex-col">
            <span className="font-bold text-navy">
              {row.original.item?.nama || "Item Tidak Dikenal"}
            </span>
            <span className="text-kecil font-medium text-navy/50">
              {row.original.item?.tipeItem === "BAHAN_BAKU" ? "Bahan Baku" : "Barang Inventory"}
            </span>
          </div>
        ),
      },
      {
        id: "lokasi",
        header: "Lokasi",
        cell: ({ row }) => (
          <span className="font-medium text-navy/80">{row.original.lokasi?.nama || "-"}</span>
        ),
      },
      {
        id: "stok",
        header: "Stok Saat Ini",
        cell: ({ row }) => (
          <div className="flex flex-col items-start gap-1">
            <span
              className={cn(
                "text-besar font-mono font-bold",
                row.original.isStokKritis ? "text-rose-600" : "text-navy",
              )}
            >
              {rincianKemasan(row.original.stokTerbaca, row.original.item?.satuan) ?? (
                <>
                  {row.original.stok}{" "}
                  <span className="text-kecil font-sans">{row.original.item?.satuan || "pcs"}</span>
                </>
              )}
            </span>
            {/* Bahan berkemasan: angka satuan dasar di bawah rincian (B362). */}
            {rincianKemasan(row.original.stokTerbaca, row.original.item?.satuan) && (
              <span className="text-kecil font-medium text-navy/60">
                {teksStokDasar(row.original.stok, row.original.item?.satuan)}
              </span>
            )}
            {row.original.isStokKritis && (
              <Badge variant="outline" className="text-mikro bg-rose-50 text-rose-600 border-rose-200">
                Kritis
              </Badge>
            )}
          </div>
        ),
      },
      {
        id: "minimum",
        header: "Batas Minimum",
        cell: ({ row }) => (
          <span className="font-mono font-bold text-navy/70">{row.original.stokMinimum}</span>
        ),
      },
      {
        id: "aksi",
        header: () => <div className="text-right">Aksi</div>,
        cell: ({ row }) => (
          <MenuAksiStok
            onUbahMinimum={() =>
              setMinStockModal({ isOpen: true, data: row.original, inputValue: row.original.stokMinimum })
            }
            onSesuaikanStok={() =>
              setOpnameModal({ isOpen: true, data: row.original, fisikAktual: row.original.stok, catatan: "" })
            }
          />
        ),
      },
    ],
    [],
  );

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 sm:px-4 sm:py-8">
      {/* HEADER & FILTERS */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-1">
          <h1 className="text-judul font-bold tracking-tight text-navy">
            Stok & Inventory
          </h1>
          <p className="text-isi font-medium text-navy/60">
            Pantau dan kelola ketersediaan stok fisik secara real-time.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
          <KotakCari
            id="cari-stok"
            label="Cari nama barang"
            placeholder="Cari nama barang..."
            value={searchTerm}
            onChange={setSearchTerm}
          />

          {cakupan.status === "lintas" && (
          <Select value={selectedLocation} onValueChange={setSelectedLocation}>
            <SelectTrigger aria-label="Lokasi" className="w-full sm:w-48 bg-gading border-navy/20 text-navy font-semibold focus:ring-navy">
              <MapPin className="w-4 h-4 mr-2 text-karamel" />
              <SelectValue placeholder="Pilih Lokasi" />
            </SelectTrigger>
            <SelectContent className="bg-white border-navy/10 text-navy">
              <SelectItem value="all" className="font-bold cursor-pointer">
                Semua Lokasi
              </SelectItem>
              {lokasiOutlet.map((lok) => {
                const locationId = lok.id;
                return (
                  <SelectItem
                    key={locationId}
                    value={locationId}
                    className="cursor-pointer font-medium"
                  >
                    {lok.nama}
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
          )}
          {/* Ekspor stok saat ini sebagai potret, tanpa bulan (B354, P85). */}
          {filterLokasi && (
            <DialogUnduhBulan
              namaData="stok saat ini"
              tanpaBulan
              filterAktif={[
                ...(debouncedSearch.trim() ? [`Nama barang: ${debouncedSearch.trim()}`] : []),
                ...(filterTab === "CRITICAL" ? ["Hanya stok kritis"] : []),
                ...(cakupan.status === "lintas" && selectedLocation !== "all"
                  ? [`Lokasi: ${lokasiOutlet.find((l) => l.id === selectedLocation)?.nama ?? "-"}`]
                  : []),
              ]}
              unduh={({ format }) =>
                unduhDaftar(
                  EP.inventory.list,
                  {
                    ...paramEkspor(
                      paramHalamanInventory({
                        locationID: filterLokasi.locationID,
                        tipeLokasi: "Outlet",
                        cari: debouncedSearch,
                        kritis: filterTab === "CRITICAL",
                        halaman,
                        ukuran,
                      }),
                    ),
                    format,
                  },
                  `stok-outlet.${format}`,
                )
              }
            />
          )}
        </div>
      </div>

      {cakupan.status === "gagal" && (
        <PesanLokasi
          judul="Gagal Memuat Lokasi Outlet"
          isi="Lokasi kerja Anda tidak dapat dimuat. Periksa koneksi, lalu muat ulang halaman."
        />
      )}
      {cakupan.status === "terkunci" && !cakupan.lokasiId && (
        <PesanLokasi
          judul="Identitas Outlet Tidak Ditemukan"
          isi="Lokasi kerja Anda saat ini belum dikonfigurasi, sehingga stok tidak dapat ditampilkan. Harap periksa pengaturan profil lokasi Anda."
        />
      )}

      {/* QUICK TABS */}
      <div className="flex items-center gap-2 border-b border-navy/10 pb-4">
        <Button
          variant="ghost"
          onClick={() => setFilterTab("ALL")}
          className={cn(
            "rounded-full px-6 font-bold transition-all",
            filterTab === "ALL"
              ? "bg-navy text-white hover:bg-navy/90"
              : "text-navy/60 hover:text-navy hover:bg-navy/5",
          )}
        >
          Semua Stok
        </Button>
        <Button
          variant="ghost"
          onClick={() => setFilterTab("CRITICAL")}
          className={cn(
            "rounded-full px-6 font-bold transition-all flex items-center gap-2",
            filterTab === "CRITICAL"
              ? "bg-rose-500 text-white hover:bg-rose-600"
              : "text-rose-500/70 hover:text-rose-600 hover:bg-rose-50",
          )}
        >
          <AlertTriangle className="w-4 h-4" />
          Stok Kritis
        </Button>
      </div>

      {/* TABEL: DataTable, kartu per baris (TB1a sampai TB7a); galat daftar stok (TB18a) */}
      {gagalMemuatStok ? (
        <p
          role="alert"
          className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-8 text-center text-isi font-bold text-rose-600"
        >
          Gagal memuat stok. Periksa koneksi, lalu muat ulang halaman.
        </p>
      ) : (
        <DataTable
          columns={kolom}
          data={filteredInventory}
          loading={isLoadingLokasi || isLoadingInventory}
          emptyMessage="Tidak ada data stok yang ditemukan."
          paginasiServer={{
            halaman,
            jumlahHalaman: halamanStok?.pagination?.totalPages ?? 1,
            total: halamanStok?.pagination?.total ?? 0,
            ukuran,
            pilihanUkuran: PILIHAN_UKURAN_STOK,
            sibuk: memuatStok,
            onGantiHalaman: setHalaman,
            onGantiUkuran: (berikut) => {
              setUkuran(berikut);
              setHalaman(1);
            },
          }}
        />
      )}

      {/* MODAL: EDIT MINIMUM STOK */}
      <Dialog
        open={minStockModal.isOpen}
        onOpenChange={(open) =>
          !open && setMinStockModal((prev) => ({ ...prev, isOpen: false }))
        }
      >
        <DialogContent className="bg-gading border-navy/10 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-navy font-bold">
              Atur Batas Minimum Stok
            </DialogTitle>
            <DialogDescription className="text-navy/60 font-medium">
              Sistem akan memberikan peringatan jika stok{" "}
              {minStockModal.data?.item?.nama} menyentuh atau berada di bawah
              batas ini.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-2">
            <label htmlFor="stok-minimum" className="text-isi font-bold text-navy">
              Stok Minimum ({minStockModal.data?.item?.satuan || "pcs"})
            </label>
            <Input id="stok-minimum"
              type="number"
              value={minStockModal.inputValue}
              onChange={(e) =>
                setMinStockModal((prev) => ({
                  ...prev,
                  inputValue: e.target.value ? Number(e.target.value) : "",
                }))
              }
              className="bg-white border-navy/20 text-navy font-mono font-bold focus-visible:ring-navy no-spinner"
            />
            <KeteranganDiubah
              oleh={minStockModal.data?.stokMinimumDiubahOleh}
              pada={minStockModal.data?.stokMinimumDiubahPada}
            />
          </div>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() =>
                setMinStockModal((prev) => ({ ...prev, isOpen: false }))
              }
              className="font-bold text-navy/60"
            >
              Batal
            </Button>
            <Button
              onClick={handleUpdateMinStock}
              disabled={updateMinStockMutation.isPending}
              className="bg-navy text-white hover:bg-navy/90 font-bold"
            >
              {updateMinStockMutation.isPending && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              Simpan Perubahan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* MODAL: QUICK OPNAME */}
      <Dialog
        open={opnameModal.isOpen}
        onOpenChange={(open) =>
          !open && setOpnameModal((prev) => ({ ...prev, isOpen: false }))
        }
      >
        <DialogContent className="bg-gading border-navy/10 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-navy font-bold">
              Penyesuaian Fisik (Quick Opname)
            </DialogTitle>
            <DialogDescription className="text-navy/60 font-medium">
              Koreksi stok aktual untuk {opnameModal.data?.item?.nama}. Selisih
              akan otomatis dicatat pada Jurnal Stok.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4 py-4">
            <div className="bg-navy/5 p-3 rounded-lg border border-navy/10 flex justify-between items-center">
              <span className="text-isi font-bold text-navy/70">
                Stok Tercatat di Sistem:
              </span>
              <span className="font-mono font-bold text-navy text-subjudul">
                {opnameModal.data?.stok}{" "}
                <span className="text-isi font-sans">
                  {opnameModal.data?.item?.satuan}
                </span>
              </span>
            </div>

            <div className="space-y-2">
              <label htmlFor="stok-fisik" className="text-isi font-bold text-navy">
                Stok Fisik Sebenarnya <span className="text-rose-500">*</span>
              </label>
              <Input id="stok-fisik"
                type="number"
                value={opnameModal.fisikAktual}
                onChange={(e) =>
                  setOpnameModal((prev) => ({
                    ...prev,
                    fisikAktual: e.target.value ? Number(e.target.value) : "",
                  }))
                }
                className="bg-white border-navy/20 text-navy font-mono font-bold focus-visible:ring-navy no-spinner"
                placeholder="Masukkan hitungan fisik riil..."
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="catatan-penyesuaian" className="text-isi font-bold text-navy">
                Alasan / Catatan Penyesuaian{" "}
                <span className="text-rose-500">*</span>
              </label>
              <Input id="catatan-penyesuaian"
                value={opnameModal.catatan}
                onChange={(e) =>
                  setOpnameModal((prev) => ({
                    ...prev,
                    catatan: e.target.value,
                  }))
                }
                className="bg-white border-navy/20 text-navy focus-visible:ring-navy"
                placeholder="Contoh: Barang tumpah, kemasan rusak..."
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() =>
                setOpnameModal((prev) => ({ ...prev, isOpen: false }))
              }
              className="font-bold text-navy/60"
            >
              Batal
            </Button>
            <Button
              onClick={handleSubmitOpname}
              disabled={
                submitOpnameMutation.isPending ||
                opnameModal.fisikAktual === "" ||
                opnameModal.catatan.trim() === ""
              }
              className="bg-karamel text-navy hover:bg-karamel/90 font-bold"
            >
              {submitOpnameMutation.isPending && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              Eksekusi Koreksi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** useSearchParams (?tab=, LN16a) membutuhkan batas Suspense agar halaman tetap dapat dirender statis. */
export default function StokInventoryPage() {
  return (
    <Suspense fallback={null}>
      <IsiStokInventoryPage />
    </Suspense>
  );
}
