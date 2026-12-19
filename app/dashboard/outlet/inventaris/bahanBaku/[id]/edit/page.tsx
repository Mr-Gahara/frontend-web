"use client";

import { useRouter, useParams } from "next/navigation";
import { toast } from "sonner";
import { SATUAN_BAHAN_OPTIONS, type BahanBaku } from "@/types/bahanBaku";
import { useBahanBaku, usePerbaruiBahanBaku } from "@/features/bahan-baku/hooks";
import { bahanBakuSchema, type BahanBakuForm } from "@/features/bahan-baku/schema";
import { IsianKemasan } from "@/features/bahan-baku/isian-kemasan";
import { pesanError } from "@/lib/api/error";
import { KeteranganDiubah } from "@/components/keterangan-diubah";

import { useForm, Controller, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, PackageCheck, Save, Loader2, Ban } from "lucide-react";

export default function EditBahanBakuPage() {
  const router = useRouter();
  const params = useParams();
  const bahanId = params.id as string;

  // Fetch, mutation, dan invalidasi cache ditangani features/bahan-baku. Form
  // dipasang setelah detail dimuat ulang, dengan nilai awal lewat
  // defaultValues (keputusan rancangan butir 8): reset di effect sebelumnya
  // membuat Select satuan kosong ("Pilih Satuan...").
  const {
    data: detailBahan,
    isLoading,
    isFetchedAfterMount,
    isError: isErrorDetail,
  } = useBahanBaku(bahanId);
  const isLoadingDetail = isLoading || (!isFetchedAfterMount && !isErrorDetail);

  // --- RENDER CONDITIONS ---
  if (isLoadingDetail) {
    return (
      <div className="flex h-[50vh] w-full flex-col items-center justify-center gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-navy/60" />
        <p className="text-isi font-bold text-navy/60">Memuat data bahan baku...</p>
      </div>
    );
  }

  if (isErrorDetail || !detailBahan) {
    return (
      <div className="flex h-[50vh] w-full flex-col items-center justify-center gap-4 text-navy">
        <Ban className="h-10 w-10 text-rose-500" />
        <p className="font-bold">Data bahan baku tidak ditemukan.</p>
        <Button onClick={() => router.push("/dashboard/outlet/inventaris/bahanBaku")} variant="outline">
          Kembali ke Daftar
        </Button>
      </div>
    );
  }

  return <FormUbahBahanBaku detailBahan={detailBahan} />;
}

function FormUbahBahanBaku({ detailBahan }: { detailBahan: BahanBaku }) {
  const router = useRouter();
  const bahanId = detailBahan.id;

  // --- REACT HOOK FORM ---
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isDirty },
  } = useForm<BahanBakuForm>({
    resolver: zodResolver(bahanBakuSchema),
    defaultValues: {
      namaBahan: detailBahan.namaBahan,
      satuan: detailBahan.satuan,
      konversi: detailBahan.konversi ?? [],
    },
  });
  const satuanDasar = useWatch({ control, name: "satuan" });

  const updateMutation = usePerbaruiBahanBaku(bahanId);

  const onSubmit = (data: BahanBakuForm) => {
    updateMutation.mutate(data, {
      onSuccess: () => {
        toast.success("Berhasil Diperbarui", {
          description: "Perubahan master data bahan baku telah disimpan.",
        });
        router.push("/dashboard/outlet/inventaris/bahanBaku");
      },
      onError: (err) => {
        toast.error("Gagal Memperbarui", {
          description: pesanError(err, "Terjadi kesalahan saat menyimpan data."),
        });
      },
    });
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
          onClick={() => router.push("/dashboard/outlet/inventaris/bahanBaku")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Kembali ke Daftar Bahan Baku
        </Button>

        <div className="space-y-1">
          <h1 className="text-judul font-bold tracking-tight text-navy">
            Edit Master Bahan Baku
          </h1>
          <p className="text-isi font-medium text-navy/60">
            Perbarui identitas dan kemasan master data bahan baku.
          </p>
          <KeteranganDiubah oleh={detailBahan.diubahOleh} pada={detailBahan.diubahPada} />
        </div>
      </div>

      {/* FORM SECTION */}
      <div className="rounded-2xl border border-navy/10 bg-krem shadow-sm overflow-hidden">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-6 p-6 sm:p-8"
        >
          <div className="flex items-center gap-2 mb-2 border-b border-navy/10 pb-4">
            <PackageCheck className="h-5 w-5 text-karamel" />
            <h3 className="text-besar font-bold text-navy">
              Informasi Dasar
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Nama Bahan Baku */}
            <div className="space-y-2 sm:col-span-2">
              <label htmlFor="namaBahan" className="text-isi font-bold text-navy">
                Nama Bahan Baku <span className="text-red-500">*</span>
              </label>
              <Input
                id="namaBahan"
                {...register("namaBahan")}
                placeholder="Contoh: Biji Kopi Arabica, Susu Segar, dsb."
                className="bg-gading border-navy/20 text-navy placeholder:text-navy/30 h-12 focus-visible:ring-1 focus-visible:ring-navy"
              />
              <div className="min-h-4">
                {errors.namaBahan && (
                  <span className="text-kecil font-bold text-rose-500">
                    {errors.namaBahan.message}
                  </span>
                )}
              </div>
            </div>
            
            {/* Satuan */}
            <div className="space-y-2 sm:col-span-2">
              <label htmlFor="satuan-bahan" className="text-isi font-bold text-navy">
                Satuan <span className="text-red-500">*</span>
              </label>
              <Controller
                name="satuan"
                control={control}
                render={({ field }) => (
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <SelectTrigger id="satuan-bahan" className="w-full h-12 bg-gading border-navy/20 text-navy font-bold focus:ring-1 focus:ring-navy">
                      <SelectValue placeholder="Pilih Satuan..." />
                    </SelectTrigger>
                    <SelectContent className="bg-gading border-navy/10 text-navy">
                      {SATUAN_BAHAN_OPTIONS.map((satuan) => (
                        <SelectItem
                          key={satuan}
                          value={satuan}
                          className="cursor-pointer hover:bg-navy/5 font-bold"
                        >
                          {satuan}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              <div className="min-h-4">
                {errors.satuan && (
                  <span className="text-kecil font-bold text-rose-500">
                    {errors.satuan.message}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Kemasan bahan (B359): PUT mengganti seluruh daftar; kemasan yang
              dipakai resep tidak dapat dibuang (409, pesan backend ditampilkan). */}
          <IsianKemasan
            control={control}
            register={register}
            errors={errors}
            satuanDasar={satuanDasar}
            nonaktif={updateMutation.isPending}
          />

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-6 border-t border-navy/10 mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/dashboard/outlet/inventaris/bahanBaku")}
              disabled={updateMutation.isPending}
              className="cursor-pointer border-navy/20 text-navy hover:bg-navy/5 font-bold h-11 w-full sm:w-auto px-6"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={updateMutation.isPending || !isDirty}
              className="cursor-pointer bg-navy text-gading hover:bg-navy/90 font-bold shadow-sm h-11 w-full sm:w-auto px-6 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {updateMutation.isPending ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> Menyimpan...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Save className="mr-2 h-4 w-4 text-karamel" /> Simpan Perubahan
                </span>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}