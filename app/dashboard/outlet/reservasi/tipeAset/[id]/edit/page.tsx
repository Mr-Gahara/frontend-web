"use client";

import { useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useSimpanTipeAset, useTipeAset } from "@/features/tipe-aset/hooks";
import { payloadUbahTipeAset } from "@/features/tipe-aset/payload";
import { skemaUbahTipeAset, type NilaiFormTipeAset } from "@/features/tipe-aset/schema";
import { pesanError } from "@/lib/api/error";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// --- Form & Validation ---
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

// --- Components ---
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowLeft,
  FileText,
  Loader2,
  AlertTriangle,
  Edit3,
} from "lucide-react";

export default function EditTipeAsetPage() {
  const router = useRouter();
  const params = useParams();

  const rawId = params?.id as string;
  // Proteksi ID tidak valid
  const tipeAsetId = rawId === "undefined" || !rawId ? null : rawId;

  // --- REACT HOOK FORM ---
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NilaiFormTipeAset>({
    resolver: zodResolver(skemaUbahTipeAset),
    defaultValues: {
      namaTipeAset: "",
      deskripsi: "",
    },
  });

  // --- 1. FETCH DATA TIPE ASET LAMA ---
  const {
    data: tipeAsetData,
    isLoading: isLoadingTipeAset,
    isError: isErrorTipeAset,
  } = useTipeAset(tipeAsetId);

  // --- 2. EFFECT: PRE-FILL FORM KETIKA DATA DIDAPATKAN ---
  useEffect(() => {
    if (tipeAsetData) {
      reset({
        namaTipeAset: tipeAsetData.namaTipeAset || "",
        deskripsi: tipeAsetData.deskripsi || "",
      });
    }
  }, [tipeAsetData, reset]);

  // --- 3. MUTATION UNTUK UPDATE DATA ---
  const updateMutation = useSimpanTipeAset();

  // --- HANDLER SUBMIT ---
  const onSubmit = (data: NilaiFormTipeAset) => {
    if (!tipeAsetId) return;
    updateMutation.mutate(
      { id: tipeAsetId, data: payloadUbahTipeAset(data) },
      {
        onSuccess: () => {
          toast.success("Berhasil Diperbarui", {
            description: "Perubahan Kategori Aset telah tersimpan di sistem.",
          });
          router.push("/dashboard/outlet/reservasi/tipeAset");
        },
        onError: (galat) => {
          toast.error("Gagal Memperbarui", {
            description: pesanError(galat, "Terjadi kesalahan saat menyimpan perubahan."),
          });
        },
      },
    );
  };

  // --- ERROR / LOADING STATES ---
  if (!tipeAsetId) {
    return (
      <div className="flex h-[80vh] w-full flex-col items-center justify-center gap-4 text-center px-4">
        <AlertTriangle className="h-12 w-12 text-rose-500" />
        <h2 className="text-subjudul font-bold text-navy">
          ID Kategori Aset Tidak Valid
        </h2>
        <p className="text-isi font-medium text-navy/80">
          Sistem mendeteksi bahwa ID pada URL ini rusak. Silakan kembali ke
          halaman sebelumnya.
        </p>
        <Button
          onClick={() => router.push("/dashboard/outlet/reservasi/tipeAset")}
          className="mt-4 bg-navy text-gading hover:bg-navy/90 font-bold"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Kembali ke Daftar Kategori Aset
        </Button>
      </div>
    );
  }

  if (isLoadingTipeAset) {
    return (
      <div className="flex h-[80vh] w-full flex-col items-center justify-center gap-4">
        <Loader2 className="h-10 w-10 animate-spin text-navy/60" />
        <p className="text-isi font-bold text-navy/80">
          Memuat data kategori aset...
        </p>
      </div>
    );
  }

  if (isErrorTipeAset) {
    return (
      <div className="flex h-[80vh] w-full flex-col items-center justify-center gap-4 text-center px-4">
        <AlertTriangle className="h-12 w-12 text-rose-500" />
        <h2 className="text-subjudul font-bold text-navy">
          Data Tidak Ditemukan
        </h2>
        <p className="text-isi font-medium text-navy/80">
          Gagal mengambil data kategori aset. Data mungkin sudah dihapus atau server
          sedang bermasalah.
        </p>
        <Button
          onClick={() => router.push("/dashboard/outlet/reservasi/tipeAset")}
          className="mt-4 bg-navy text-gading hover:bg-navy/90 font-bold"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Kembali
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 sm:px-4 sm:py-8">
      {/* HEADER & TOMBOL KEMBALI */}
      <div className="flex flex-col gap-4">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="w-fit cursor-pointer px-0 text-navy/60 hover:bg-transparent hover:text-navy font-semibold transition-colors"
          onClick={() => router.push("/dashboard/outlet/reservasi/tipeAset")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Kembali ke Daftar Kategori Aset
        </Button>

        <div className="space-y-1">
          <h1 className="text-judul font-bold tracking-tight text-navy">
            Edit Kategori Aset
          </h1>
          <p className="text-isi font-medium text-navy/60">
            Perbarui informasi kategori aset untuk menyesuaikan dengan
            kebutuhan operasional.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
        {/* CARD FORM UTAMA */}
        <div className="rounded-2xl border border-navy/10 bg-krem p-6 sm:p-8 shadow-sm flex flex-col gap-6">
          <div className="flex items-center gap-2 border-b border-navy/10 pb-3">
            <Edit3 className="h-5 w-5 text-karamel" />
            <h3 className="text-besar font-bold text-navy">
              Detail Informasi Kategori Aset
            </h3>
          </div>

          <div className="space-y-2">
            <label htmlFor="nama-tipe-aset" className="text-isi font-bold text-navy">
              Nama Kategori Aset <span className="text-rose-500">*</span>
            </label>
            <Input id="nama-tipe-aset"
              {...register("namaTipeAset")}
              placeholder="Contoh: Meja Billiard VIP, Lapangan Futsal, dsb."
              className={cn(
                "bg-gading border-navy/20 text-navy placeholder:text-navy/30 focus-visible:ring-1 focus-visible:ring-navy",
                errors.namaTipeAset &&
                  "border-rose-500 focus-visible:ring-rose-500",
              )}
            />
            <div className="min-h-4">
              {errors.namaTipeAset ? (
                <span className="text-kecil font-bold text-rose-500">
                  {errors.namaTipeAset.message}
                </span>
              ) : (
                <p className="text-mikro font-medium text-navy/50">
                  Nama ini akan muncul pada menu pembuatan aset dan penyewaan.
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="deskripsi-tipe-aset" className="text-isi font-bold text-navy flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-navy/50" />
              Deskripsi{" "}
              <span className="text-navy/50 font-medium">(Opsional)</span>
            </label>
            <Textarea id="deskripsi-tipe-aset"
              {...register("deskripsi")}
              placeholder="Catatan atau keterangan mengenai kategori aset ini..."
              rows={4}
              className="bg-gading border-navy/20 text-navy placeholder:text-navy/30 focus-visible:ring-1 focus-visible:ring-navy resize-none"
            />
            <p className="text-mikro font-medium text-navy/50">
              Gunakan untuk menyimpan spesifikasi khusus tipe ini agar staf
              mengetahui perbedaannya.
            </p>
          </div>
        </div>

        {/* AKSI TOMBOL */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-4 border-t border-navy/10 mt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/dashboard/outlet/reservasi/tipeAset")}
            disabled={updateMutation.isPending || isLoadingTipeAset}
            className="w-full sm:w-auto cursor-pointer border-navy/20 text-navy hover:bg-navy/5 font-bold h-12 px-8"
          >
            Batal
          </Button>
          <Button
            type="submit"
            disabled={updateMutation.isPending || isLoadingTipeAset}
            className="w-full sm:w-auto cursor-pointer bg-navy text-gading hover:bg-navy/90 shadow-sm font-bold h-12 px-8"
          >
            {updateMutation.isPending
              ? "Menyimpan Perubahan..."
              : "Simpan Perubahan"}
          </Button>
        </div>
      </form>
    </div>
  );
}
