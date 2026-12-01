"use client";

import { useRouter } from "next/navigation";
import { useSimpanAset } from "@/features/aset/hooks";
import { payloadAset } from "@/features/aset/payload";
import { skemaAset, type NilaiFormAset } from "@/features/aset/schema";
import { useDaftarTipeAset } from "@/features/tipe-aset/hooks";
import { pesanError } from "@/lib/api/error";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// --- Form & Validation ---
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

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
import { ArrowLeft, Box, CheckCircle2, Wrench, Layers } from "lucide-react";


export default function BuatAsetPage() {
  const router = useRouter();

  // --- REACT HOOK FORM ---
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<NilaiFormAset>({
    resolver: zodResolver(skemaAset),
    defaultValues: {
      namaAset: "",
      tipeAsetID: "",
      status: "tersedia",
    },
  });

  // --- DATA TIPE ASET (Untuk Dropdown) ---
  const { data: tipeAsetList = [], isLoading: isLoadingTipeAset } = useDaftarTipeAset();

  // --- MUTATION CREATE ASET ---
  const createMutation = useSimpanAset();

  // --- HANDLER SUBMIT ---
  const onSubmit = (data: NilaiFormAset) => {
    createMutation.mutate(
      { data: payloadAset(data) },
      {
        onSuccess: () => {
          toast.success("Berhasil", {
            description: "Data aset baru telah ditambahkan.",
          });
          router.push("/dashboard/outlet/reservasi/aset");
        },
        onError: (galat) => {
          toast.error("Gagal Menyimpan", {
            description: pesanError(galat, "Terjadi kesalahan saat menyimpan aset."),
          });
        },
      },
    );
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 sm:px-4 sm:py-8">
      {/* HEADER & TOMBOL KEMBALI */}
      <div className="flex flex-col gap-4">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="w-fit cursor-pointer px-0 text-navy/60 hover:bg-transparent hover:text-navy font-semibold transition-colors"
          onClick={() => router.push("/dashboard/outlet/reservasi/aset")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Kembali ke Daftar Aset
        </Button>

        <div className="space-y-1">
          <h1 className="text-judul font-bold tracking-tight text-navy">
            Tambah Aset Baru
          </h1>
          <p className="text-isi font-medium text-navy/60">
            Daftarkan meja, ruangan, atau fasilitas baru yang siap untuk
            disewakan kepada pelanggan.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
        {/* CARD FORM UTAMA */}
        <div className="rounded-2xl border border-navy/10 bg-krem p-6 sm:p-8 shadow-sm flex flex-col gap-6">
          <div className="flex items-center gap-2 border-b border-navy/10 pb-3">
            <Box className="h-5 w-5 text-karamel" />
            <h3 className="text-besar font-bold text-navy">
              Informasi Detail Aset
            </h3>
          </div>

          <div className="space-y-2">
            <label htmlFor="nama-aset" className="text-isi font-bold text-navy">
              Nama Aset / Nomor Meja <span className="text-rose-500">*</span>
            </label>
            <Input id="nama-aset"
              {...register("namaAset")}
              placeholder="Contoh: Meja Billiard 01, VIP Room A..."
              className={cn(
                "bg-gading border-navy/20 text-navy placeholder:text-navy/30 focus-visible:ring-1 focus-visible:ring-navy h-11",
                errors.namaAset &&
                  "border-rose-500 focus-visible:ring-rose-500",
              )}
            />
            <div className="min-h-4">
              {errors.namaAset ? (
                <span className="text-kecil font-bold text-rose-500">
                  {errors.namaAset.message}
                </span>
              ) : (
                <p className="text-mikro font-medium text-navy/50">
                  Identitas unik aset ini agar mudah dikenali oleh kasir dan
                  pelanggan.
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="kategori-aset" className="text-isi font-bold text-navy flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-navy/60" />
              Kategori Aset <span className="text-rose-500">*</span>
            </label>
            <Controller
              name="tipeAsetID"
              control={control}
              render={({ field }) => (
                <Select
                  onValueChange={field.onChange}
                  value={field.value || undefined}
                  disabled={isLoadingTipeAset}
                >
                  <SelectTrigger id="kategori-aset"
                    className={cn(
                      "w-full bg-gading border-navy/20 text-navy font-bold h-11 focus:ring-1 focus:ring-navy",
                      errors.tipeAsetID &&
                        "border-rose-500 focus:ring-rose-500",
                    )}
                  >
                    <SelectValue
                      placeholder={
                        isLoadingTipeAset
                          ? "Memuat kategori aset..."
                          : "Pilih kategori aset"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent className="bg-gading border-navy/10 text-navy">
                    {tipeAsetList.length === 0 && !isLoadingTipeAset ? (
                      <div className="p-3 text-isi text-center font-medium text-navy/60">
                        Belum ada kategori aset. <br /> Buat kategori aset terlebih
                        dahulu.
                      </div>
                    ) : (
                      tipeAsetList.map((tipe) => {
                        const id = tipe.id;
                        return (
                          <SelectItem
                            key={id}
                            value={id}
                            className="cursor-pointer hover:bg-navy/5 font-bold"
                          >
                            {tipe.namaTipeAset}
                          </SelectItem>
                        );
                      })
                    )}
                  </SelectContent>
                </Select>
              )}
            />
            <div className="min-h-4">
              {errors.tipeAsetID ? (
                <span className="text-kecil font-bold text-rose-500">
                  {errors.tipeAsetID.message}
                </span>
              ) : (
                <p className="text-mikro font-medium text-navy/50">
                  Kategori aset menentukan harga/tarif sewa yang akan diberlakukan
                  pada aset ini.
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="status-aset" className="text-isi font-bold text-navy">
              Status Awal
            </label>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger id="status-aset" className="w-full bg-gading border-navy/20 text-navy font-bold h-11 focus:ring-1 focus:ring-navy">
                    <SelectValue placeholder="Pilih Status" />
                  </SelectTrigger>
                  <SelectContent className="bg-gading border-navy/10 text-navy">
                    <SelectItem
                      value="tersedia"
                      className="cursor-pointer hover:bg-emerald-50 focus:bg-emerald-50 text-emerald-700 font-bold"
                    >
                      <div className="flex items-center">
                        <CheckCircle2 className="w-4 h-4 mr-2" /> Tersedia (Siap
                        Disewa)
                      </div>
                    </SelectItem>
                    <SelectItem
                      value="perbaikan"
                      className="cursor-pointer hover:bg-amber-50 focus:bg-amber-50 text-amber-700 font-bold"
                    >
                      <div className="flex items-center">
                        <Wrench className="w-4 h-4 mr-2" /> Dalam Perbaikan
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            <p className="text-mikro font-medium text-navy/50 pt-1">
              Catatan: Status &quot;Digunakan&quot; akan diatur secara otomatis oleh
              sistem saat transaksi berjalan.
            </p>
          </div>
        </div>

        {/* AKSI TOMBOL */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-4 border-t border-navy/10 mt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/dashboard/outlet/reservasi/aset")}
            disabled={createMutation.isPending}
            className="w-full sm:w-auto cursor-pointer border-navy/20 text-navy hover:bg-navy/5 font-bold h-12 px-8"
          >
            Batal
          </Button>
          <Button
            type="submit"
            disabled={createMutation.isPending}
            className="w-full sm:w-auto cursor-pointer bg-navy text-gading hover:bg-navy/90 shadow-sm font-bold h-12 px-8"
          >
            {createMutation.isPending
              ? "Menyimpan Data..."
              : "Simpan Aset Baru"}
          </Button>
        </div>
      </form>
    </div>
  );
}
