"use client";

import { useCallback, useEffect, useRef } from "react";
import type { FieldErrors, UseFormRegister, UseFormSetValue } from "react-hook-form";
import { toast } from "sonner";
import { MapPin, Loader2, Navigation } from "lucide-react";
import { Input } from "@/components/ui/input";
import { pesanGagalLokasi, useAmbilKoordinat } from "./ambil-koordinat";
import type { NilaiFormLokasi } from "./schema-lokasi";

/** Pesan galat satu isian dari skema. */
function PesanIsian({ pesan }: { pesan?: string }) {
  if (!pesan) return null;
  return <p className="text-kecil font-medium text-rose-600">{pesan}</p>;
}

/** Teks isian yang berbeda per tipe lokasi. */
export interface TeksIsianLokasi {
  labelNama: string;
  contohNama: string;
  pesanKoordinat: string;
}

export const TEKS_ISIAN_LOKASI: Record<"gudang" | "outlet", TeksIsianLokasi> = {
  gudang: {
    labelNama: "Nama Gudang / Warehouse",
    contohNama: "Contoh: Gudang Utama A",
    pesanKoordinat: "Koordinat gudang berhasil diperbarui dari browser Anda.",
  },
  outlet: {
    labelNama: "Nama Outlet",
    contohNama: "Contoh: Outlet Pusat",
    pesanKoordinat: "Koordinat outlet berhasil diperbarui dari browser Anda.",
  },
};

interface Props {
  register: UseFormRegister<NilaiFormLokasi>;
  setValue: UseFormSetValue<NilaiFormLokasi>;
  errors: FieldErrors<NilaiFormLokasi>;
  /** Awalan id isian, agar setiap label terhubung ke isiannya dan id unik per halaman. */
  idAwalan: string;
  /** Bagi pengguna tanpa update-location: isian hanya dibaca, tanpa Deteksi Otomatis. */
  bacaSaja?: boolean;
  /** Teks per tipe lokasi; bawaan gudang, profil toko memakai outlet (PO12a). */
  teks?: TeksIsianLokasi;
}

/**
 * Isian form lokasi gudang: nama, alamat, koordinat dengan Deteksi
 * Otomatis, dan radius absen. Dipindah utuh dari halaman setup gudang,
 * sehingga setup dan pengaturan gudang memakai form yang sama (keputusan
 * GD2a dan GD3a). Dirender sebagai fragment, agar jarak antarbagian tetap
 * diatur form pembungkusnya.
 */
export default function IsianLokasi({
  register,
  setValue,
  errors,
  idAwalan,
  bacaSaja = false,
  teks = TEKS_ISIAN_LOKASI.gudang,
}: Props) {
  const id = (nama: string) => `${idAwalan}-${nama}`;
  const isiKoordinat = useCallback(
    (latitude: string, longitude: string) => {
      const opsi = { shouldValidate: true, shouldDirty: true };
      setValue("latitude", latitude, opsi);
      setValue("longitude", longitude, opsi);
    },
    [setValue],
  );
  const { status, ambil: handleGetLocation, mencari: isLocating } = useAmbilKoordinat(isiKoordinat);

  // Hasil pencarian diumumkan lewat toast, sekali per hasil (PW101).
  const pesanSukses = useRef(teks.pesanKoordinat);
  useEffect(() => {
    pesanSukses.current = teks.pesanKoordinat;
  }, [teks.pesanKoordinat]);
  useEffect(() => {
    if (status.tahap === "berhasil") {
      toast.success("Lokasi Ditemukan", { description: pesanSukses.current });
    } else if (status.tahap === "gagal") {
      toast.error("Lokasi Tidak Terbaca", { description: pesanGagalLokasi(status.sebab, "Deteksi Otomatis") });
    }
  }, [status]);

  return (
    <>
      <div className="space-y-2">
        <label htmlFor={id("nama")} className="text-isi font-medium text-foreground">{teks.labelNama}</label>
        <Input
          id={id("nama")}
          {...register("nama")}
          placeholder={teks.contohNama}
          required
          readOnly={bacaSaja}
          className="bg-background"
        />
        <PesanIsian pesan={errors.nama?.message} />
      </div>

      <div className="space-y-2">
        <label htmlFor={id("alamat")} className="text-isi font-medium text-foreground">Alamat Lengkap</label>
        <Input
          id={id("alamat")}
          {...register("alamat")}
          placeholder="Contoh: Jl. Khatulistiwa No. 123"
          required
          readOnly={bacaSaja}
          className="bg-background"
        />
        <PesanIsian pesan={errors.alamat?.message} />
      </div>

      <hr className="my-4 border-border" />

      {/* SECTION GEOLOKASI */}
      <div className="space-y-4 rounded-xl border border-border bg-muted/30 p-4">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <span className="text-isi font-medium text-foreground flex items-center gap-2 whitespace-nowrap">
            <MapPin className="h-4 w-4 text-emerald-600" /> Koordinat Lokasi
          </span>
          {!bacaSaja && (
            <button
              type="button"
              onClick={handleGetLocation}
              disabled={isLocating}
              aria-busy={isLocating || undefined}
              className="inline-flex items-center gap-1.5 whitespace-nowrap text-kecil font-semibold text-emerald-600 hover:text-emerald-700 transition-colors cursor-pointer"
            >
              {isLocating ? (
                <Loader2 className="h-3 w-3 animate-spin motion-reduce:animate-none" aria-hidden="true" />
              ) : (
                <Navigation className="h-3 w-3" aria-hidden="true" />
              )}
              Deteksi Otomatis
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label htmlFor={id("latitude")} className="text-mikro text-muted-foreground uppercase tracking-wider">Latitude</label>
            <Input
              id={id("latitude")}
              {...register("latitude")}
              inputMode="decimal"
              placeholder="-0.0227"
              required
              readOnly={bacaSaja}
              className="font-mono text-kecil bg-background"
            />
            <PesanIsian pesan={errors.latitude?.message} />
          </div>
          <div className="space-y-1">
            <label htmlFor={id("longitude")} className="text-mikro text-muted-foreground uppercase tracking-wider">Longitude</label>
            <Input
              id={id("longitude")}
              {...register("longitude")}
              inputMode="decimal"
              placeholder="109.3425"
              required
              readOnly={bacaSaja}
              className="font-mono text-kecil bg-background"
            />
            <PesanIsian pesan={errors.longitude?.message} />
          </div>
        </div>

        {/* Radius wajib 10 sampai 50 meter, sesuai validator backend */}
        <div className="space-y-1 pt-2">
          <label htmlFor={id("radius")} className="text-mikro text-muted-foreground uppercase tracking-wider">Radius Toleransi Absen (Meter)</label>
          <Input
            id={id("radius")}
            type="number"
            {...register("radiusAbsen")}
            placeholder="Contoh: 20"
            min={10}
            max={50}
            required
            readOnly={bacaSaja}
            className="bg-background no-spinner"
          />
          <p className="text-mikro text-amber-600/80 mt-1 font-medium">
            *Batas minimum radius adalah 10 meter dan maksimum 50 meter.
          </p>
          <PesanIsian pesan={errors.radiusAbsen?.message} />
        </div>
      </div>
    </>
  );
}