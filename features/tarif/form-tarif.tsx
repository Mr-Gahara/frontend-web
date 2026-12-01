"use client";

import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ArrowLeft, Save, Clock, CalendarDays, Tags, AlertCircle } from "lucide-react";
import { InputWaktu } from "@/components/input-waktu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDaftarTipeAset } from "@/features/tipe-aset/hooks";
import { pesanError } from "@/lib/api/error";
import { cn } from "@/lib/utils";
import { gabungTeksWaktu, pisahTeksWaktu } from "@/lib/waktu";
import type { Tarif, TipeAsetRef } from "@/types/tarif";
import { useSimpanTarif } from "./hooks";
import { nilaiAwalTarif, payloadTarif } from "./payload";
import { NILAI_AWAL_TARIF, skemaTarif, type NilaiFormTarif, type NilaiMasukTarif } from "./schema";

const URL_DAFTAR_TARIF = "/dashboard/outlet/reservasi/tarif";

const HARI_MAP = [
  { id: 0, label: "Minggu" },
  { id: 1, label: "Senin" },
  { id: 2, label: "Selasa" },
  { id: 3, label: "Rabu" },
  { id: 4, label: "Kamis" },
  { id: 5, label: "Jumat" },
  { id: 6, label: "Sabtu" },
];

const TEKS = {
  buat: {
    judul: "Buat Tarif Baru",
    keterangan: "Konfigurasi harga, durasi, dan jadwal berlakunya tarif.",
    simpan: "Simpan Tarif",
    berhasil: ["Tarif Berhasil Dibuat", "Data tarif baru telah tersimpan di sistem."],
    gagal: "Gagal Menyimpan",
  },
  ubah: {
    judul: "Edit Tarif",
    keterangan: "Perbarui konfigurasi harga, durasi, dan jadwal berlakunya tarif.",
    simpan: "Simpan Perubahan",
    berhasil: ["Berhasil Diperbarui", "Perubahan data tarif telah tersimpan di sistem."],
    gagal: "Gagal Memperbarui",
  },
} as const;

/**
 * Satu form tarif untuk buat dan ubah (pemilik proyek, 23 November 2026,
 * menutup T1a): tampilan halaman ubah, yaitu Select Radix untuk basis dan
 * harga berformat ribuan. Tanpa `tarif` form dalam mode buat. Halaman ubah
 * memasangnya setelah detail dimuat ulang (keputusan rancangan butir 8).
 */
export function FormTarif({ tarif }: { tarif?: Tarif }) {
  const mode = tarif ? "ubah" : "buat";
  const teks = TEKS[mode];
  const router = useRouter();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<NilaiMasukTarif, unknown, NilaiFormTarif>({
    resolver: zodResolver(skemaTarif),
    defaultValues: tarif ? nilaiAwalTarif(tarif) : NILAI_AWAL_TARIF,
  });

  const { data: tipeAsetList = [], isLoading: isLoadingAset } = useDaftarTipeAset();

  const updateMutation = useSimpanTarif();

  const onSubmit = (data: NilaiFormTarif) => {
    updateMutation.mutate(
      { id: tarif?.id, data: payloadTarif(data) },
      {
        onSuccess: () => {
          toast.success(teks.berhasil[0], { description: teks.berhasil[1] });
          router.push(URL_DAFTAR_TARIF);
        },
        onError: (galat) => {
          toast.error(teks.gagal, {
            description: pesanError(galat, "Terjadi kesalahan saat menyimpan data."),
          });
        },
      },
    );
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 sm:px-4 sm:py-8">
      {/* HEADER SECTION */}
      <div className="flex flex-col gap-4">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="w-fit cursor-pointer px-0 text-navy/60 hover:bg-transparent hover:text-navy font-semibold transition-colors"
          onClick={() => router.push(URL_DAFTAR_TARIF)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Kembali ke Daftar Tarif
        </Button>
        <div className="space-y-1">
          <h1 className="text-judul font-bold tracking-tight text-navy">
            {teks.judul}
          </h1>
          <p className="text-isi font-medium text-navy/60">{teks.keterangan}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
        <div className="rounded-2xl border border-navy/10 bg-krem p-6 sm:p-8 shadow-sm flex flex-col gap-8">
          {/* SECTION 1: INFO DASAR */}
          <div className="rounded-xl border border-navy/10 bg-gading p-6 shadow-sm flex flex-col gap-5">
            <div className="flex items-center gap-2 border-b border-navy/10 pb-3">
              <Tags className="w-5 h-5 text-karamel" />
              <h3 className="font-bold text-besar text-navy">
                Informasi Dasar
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="tarif-nama" className="text-isi font-bold text-navy">
                  Nama Tarif <span className="text-rose-500">*</span>
                </label>
                <Input
                  id="tarif-nama"
                  {...register("namaTarif")}
                  placeholder="Misal: Tarif Malam Minggu, Tarif VIP..."
                  className={cn(
                    "bg-white border-navy/20 text-navy focus-visible:ring-navy",
                    errors.namaTarif && "border-rose-500",
                  )}
                />
                <div className="min-h-4">
                  {errors.namaTarif && (
                    <span className="text-kecil font-bold text-rose-500">
                      {errors.namaTarif.message}
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="tarif-prioritas" className="text-isi font-bold text-navy">
                  Prioritas (Order)
                </label>
                <Input
                  id="tarif-prioritas"
                  type="number"
                  {...register("prioritas")}
                  className={cn(
                    "bg-white border-navy/20 text-navy focus-visible:ring-navy [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
                    errors.prioritas && "border-rose-500",
                  )}
                />
                <div className="min-h-4 flex flex-col justify-start">
                  {errors.prioritas ? (
                    <span className="text-kecil font-bold text-rose-500">
                      {errors.prioritas.message}
                    </span>
                  ) : (
                    <p className="text-mikro font-medium text-navy/60">
                      Semakin tinggi angka, semakin diprioritaskan jika bentrok.
                    </p>
                  )}
                </div>
              </div>

              <div className="sm:col-span-2 flex items-center gap-3 p-4 rounded-xl border border-sage/30 bg-sage/5">
                <Controller
                  name="isActive"
                  control={control}
                  render={({ field }) => (
                    <Checkbox
                      id="tarif-aktif"
                      checked={field.value}
                      onCheckedChange={(val) => field.onChange(val === true)}
                      className="data-[state=checked]:bg-sage data-[state=checked]:border-sage data-[state=checked]:text-gading border-navy/30"
                    />
                  )}
                />
                <div className="space-y-0.5">
                  <label
                    htmlFor="tarif-aktif"
                    className="text-isi font-bold text-navy cursor-pointer"
                  >
                    Aktifkan Tarif Ini
                  </label>
                  <p className="text-kecil font-medium text-navy/70">
                    Tarif dapat langsung digunakan untuk transaksi booking.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 2: ATURAN HARGA */}
          <div className="rounded-xl border border-navy/10 bg-gading p-6 shadow-sm flex flex-col gap-5">
            <div className="flex items-center gap-2 border-b border-navy/10 pb-3">
              <Clock className="w-5 h-5 text-karamel" />
              <h3 className="font-bold text-besar text-navy">
                Aturan Harga & Durasi
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label htmlFor="tarif-basis" className="text-isi font-bold text-navy">
                  Basis Perhitungan <span className="text-rose-500">*</span>
                </label>
                <Controller
                  name="basisPerhitungan"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger id="tarif-basis" className="w-full bg-white border-navy/20 text-navy font-bold focus:ring-1 focus:ring-navy">
                        <SelectValue placeholder="Pilih Basis" />
                      </SelectTrigger>
                      <SelectContent className="bg-white border-navy/10 text-navy">
                        <SelectItem
                          value="per jam"
                          className="font-bold cursor-pointer hover:bg-navy/5"
                        >
                          Per Jam
                        </SelectItem>
                        <SelectItem
                          value="per sesi"
                          className="font-bold cursor-pointer hover:bg-navy/5"
                        >
                          Per Sesi
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                <div className="min-h-4">
                  {errors.basisPerhitungan && (
                    <span className="text-kecil font-bold text-rose-500">{errors.basisPerhitungan.message}</span>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="tarif-harga" className="text-isi font-bold text-navy">
                  Harga (Rp) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Controller
                    name="harga"
                    control={control}
                    render={({ field }) => {
                      // Teks angka mentah disimpan apa adanya, agar harga kosong
                      // tetap ditolak skema dan 0 yang diketik tetap 0 (T3b);
                      // tampilannya berformat ribuan.
                      const mentah = field.value === undefined || field.value === null ? "" : String(field.value);
                      const displayValue = mentah === "" ? "" : new Intl.NumberFormat("id-ID").format(Number(mentah));
                      return (
                        <Input
                          id="tarif-harga"
                          placeholder="0"
                          value={displayValue}
                          onChange={(e) => field.onChange(e.target.value.replace(/\D/g, ""))}
                          className={cn(
                            "bg-white border-navy/20 text-navy font-mono font-bold pl-9 focus-visible:ring-navy",
                            errors.harga && "border-rose-500",
                          )}
                          inputMode="numeric"
                        />
                      );
                    }}
                  />
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-isi font-bold text-navy/60 pointer-events-none">
                    Rp
                  </span>
                </div>
                <div className="min-h-4">
                  {errors.harga && (
                    <span className="text-kecil font-bold text-rose-500">
                      {errors.harga.message}
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="tarif-durasi" className="text-isi font-bold text-navy">
                  Durasi Minimum <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Input
                    id="tarif-durasi"
                    type="number"
                    {...register("durasiMinimum")}
                    className={cn(
                      "bg-white border-navy/20 text-navy font-bold focus-visible:ring-navy pr-16 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
                      errors.durasiMinimum && "border-rose-500",
                    )}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-kecil font-bold text-navy/60 pointer-events-none">
                    menit
                  </span>
                </div>
                <div className="min-h-4">
                  {errors.durasiMinimum && (
                    <span className="text-kecil font-bold text-rose-500">
                      {errors.durasiMinimum.message}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 3: JADWAL BERLAKU */}
          <div className="rounded-xl border border-navy/10 bg-gading p-6 shadow-sm flex flex-col gap-5">
            <div className="flex items-center gap-2 border-b border-navy/10 pb-3">
              <CalendarDays className="w-5 h-5 text-karamel" />
              <h3 className="font-bold text-besar text-navy">
                Jadwal Berlaku
              </h3>
            </div>

            <div className="flex flex-col gap-6">
              <div role="group" aria-labelledby="label-hari-aktif" className="space-y-3">
                <label id="label-hari-aktif" className="text-isi font-bold text-navy">
                  Hari Aktif
                </label>
                <div className="flex flex-wrap gap-4">
                  <Controller
                    name="hariAktif"
                    control={control}
                    render={({ field }) => (
                      <>
                        {HARI_MAP.map((hari) => {
                          const values = field.value ?? [];
                          const isChecked = values.includes(hari.id);
                          return (
                            <label
                              key={hari.id}
                              className="flex items-center gap-2 cursor-pointer bg-white border border-navy/10 py-2 px-3 rounded-lg hover:bg-navy/5 transition-colors"
                            >
                              <Checkbox
                                checked={isChecked}
                                onCheckedChange={(checked) => {
                                  if (checked === true) {
                                    field.onChange([...values, hari.id]);
                                  } else {
                                    field.onChange(
                                      values.filter((val) => val !== hari.id),
                                    );
                                  }
                                }}
                                className="data-[state=checked]:bg-sage data-[state=checked]:border-sage data-[state=checked]:text-gading border-navy/30"
                              />
                              <span className="text-isi font-bold text-navy">
                                {hari.label}
                              </span>
                            </label>
                          );
                        })}
                      </>
                    )}
                  />
                </div>
                {errors.hariAktif && (
                  <span className="text-kecil font-bold text-rose-500 block">
                    {errors.hariAktif.message}
                  </span>
                )}
              </div>

              <div role="group" aria-labelledby="label-rentang-waktu" className="space-y-3">
                <label id="label-rentang-waktu" className="text-isi font-bold text-navy">
                  Rentang Waktu Berlaku
                </label>
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 w-full">
                  <Controller
                    name="jamMulai"
                    control={control}
                    render={({ field }) => (
                      <InputWaktu
                        label="Jam Mulai"
                        value={pisahTeksWaktu(field.value)}
                        onChange={(waktu) => field.onChange(gabungTeksWaktu(waktu))}
                        invalid={!!errors.jamMulai}
                      />
                    )}
                  />
                  <span className="text-isi font-bold hidden sm:block shrink-0 text-navy/50">
                    s/d
                  </span>
                  <Controller
                    name="jamSelesai"
                    control={control}
                    render={({ field }) => (
                      <InputWaktu
                        label="Jam Selesai"
                        value={pisahTeksWaktu(field.value)}
                        onChange={(waktu) => field.onChange(gabungTeksWaktu(waktu))}
                        invalid={!!errors.jamSelesai}
                      />
                    )}
                  />
                </div>
                {(errors.jamMulai || errors.jamSelesai) && (
                  <div className="flex flex-col gap-1 min-h-4 pt-1">
                    {errors.jamMulai && (
                      <span className="text-kecil font-bold text-rose-500">
                        Mulai: {errors.jamMulai.message}
                      </span>
                    )}
                    {errors.jamSelesai && (
                      <span className="text-kecil font-bold text-rose-500">
                        Selesai: {errors.jamSelesai.message}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* SECTION 4: ASET TERKAIT */}
          <div className="rounded-xl border border-navy/10 bg-gading p-6 shadow-sm flex flex-col gap-5">
            <div className="flex items-center gap-2 border-b border-navy/10 pb-3">
              <AlertCircle className="w-5 h-5 text-karamel" />
              <h3 className="font-bold text-besar text-navy">
                Kategori Aset Terkait (Opsional)
              </h3>
            </div>
            <div className="space-y-3">
              <p className="text-isi font-medium text-navy/80">
                Pilih kategori aset mana saja yang menggunakan tarif ini. Kosongkan
                jika tarif ini berlaku untuk <b>Semua Aset</b>.
              </p>
              {isLoadingAset ? (
                <div className="text-isi font-bold italic text-navy/60">
                  Memuat daftar kategori aset...
                </div>
              ) : tipeAsetList.length === 0 ? (
                <div className="text-isi font-bold italic text-navy/60">
                  Belum ada data kategori aset di sistem.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 mt-2">
                  <Controller
                    name="tipeAsetID"
                    control={control}
                    render={({ field }) => (
                      <>
                        {tipeAsetList.map(
                          (aset: TipeAsetRef, index: number) => {
                            // FIX: Bypass TypeScript strict type dan tangkap id dari mapper
                            const validId = aset.id;

                            const values = field.value ?? [];
                            // Pastikan validId ada sebelum mengecek includes
                            const isChecked = validId
                              ? values.includes(validId)
                              : false;

                            return (
                              <label
                                key={validId || index} // Fallback UI key saja
                                className={cn(
                                  "flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors",
                                  isChecked
                                    ? "bg-white shadow-sm border-navy"
                                    : "hover:bg-black/5 border-navy/15",
                                )}
                              >
                                <Checkbox
                                  checked={isChecked}
                                  onCheckedChange={(checked) => {
                                    // Cegah error fatal: Jangan simpan jika ID tidak sah dari backend
                                    if (!validId) return;

                                    if (checked === true) {
                                      field.onChange([...values, validId]);
                                    } else {
                                      field.onChange(
                                        values.filter((val) => val !== validId),
                                      );
                                    }
                                  }}
                                  className="mt-0.5 data-[state=checked]:bg-navy data-[state=checked]:border-navy data-[state=checked]:text-gading"
                                />
                                <div className="flex flex-col">
                                  <span className="text-isi font-bold text-navy">
                                    {aset.namaTipeAset}
                                  </span>
                                </div>
                              </label>
                            );
                          },
                        )}
                      </>
                    )}
                  />
                </div>
              )}
              {errors.tipeAsetID && (
                <p className="text-kecil font-bold text-rose-500 pt-2">
                  Data kategori aset tidak valid.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* FOOTER ACTIONS */}
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 border-t border-navy/10 mt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push(URL_DAFTAR_TARIF)}
            disabled={updateMutation.isPending}
            className="w-full sm:w-auto font-bold border-navy/20 text-navy hover:bg-navy/5 h-12 px-8 cursor-pointer"
          >
            Batal
          </Button>
          <Button
            type="submit"
            disabled={updateMutation.isPending}
            className="w-full sm:w-auto font-bold shadow-md bg-navy text-gading hover:bg-navy/90 h-12 px-8 cursor-pointer"
          >
            {updateMutation.isPending ? (
              <span className="flex items-center gap-2">Menyimpan...</span>
            ) : (
              <span className="flex items-center gap-2">
                <Save className="w-4 h-4" /> {teks.simpan}
              </span>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}

