"use client";

import { SyaratDiskon } from "@/features/diskon/syarat-diskon";
import { useState } from "react";
import { Controller, type Control, type FieldErrors } from "react-hook-form";
import { format } from "date-fns";
import { id as localeID } from "date-fns/locale";
import { AlertCircle, Box, CalendarIcon, Check, Clock, Tag, Timer, Trash2 } from "lucide-react";
import { InputWaktu } from "@/components/input-waktu";
import { PilihTanggal } from "@/components/pilih-tanggal";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { Aset } from "@/types/aset";
import type { Diskon } from "@/types/diskon";
import type { SesiBookingResponse } from "@/types/sesiBooking";
import type { NilaiFormBooking } from "./schema";
import { DURASI_PILIHAN, rentangWaktuItem, type WaktuItem } from "./waktu-booking";

interface PropsKartuFasilitas {
  index: number;
  bisaDihapus: boolean;
  control: Control<NilaiFormBooking>;
  errors: FieldErrors<NilaiFormBooking>;
  waktu: WaktuItem;
  onUbahWaktu: (perubahan: Partial<WaktuItem>) => void;
  onHapus: () => void;
  asetList: Aset[];
  memuatAset: boolean;
  diskonAktif: Diskon[];
  diskonTerpilih: string[];
  onPilihDiskon: (id: string) => void;
  bentrok: SesiBookingResponse | null;
  /** Booking belum dibayar yang bertumpuk: hanya peringatan (backend 465b438). */
  belumDibayar: SesiBookingResponse | null;
}

const teksRentang = (tanggal: Date, jam: Date | null) =>
  `${format(tanggal, "dd MMM yyyy", { locale: localeID })}, ${jam ? format(jam, "HH:mm") : "--:--"}`;

/** Satu kartu fasilitas di form buat reservasi (keputusan R9b). */
export function KartuFasilitas({
  index,
  bisaDihapus,
  control,
  errors,
  waktu,
  onUbahWaktu,
  onHapus,
  asetList,
  memuatAset,
  diskonAktif,
  diskonTerpilih,
  onPilihDiskon,
  bentrok,
  belumDibayar,
}: PropsKartuFasilitas) {
  const [bukaDiskon, setBukaDiskon] = useState(false);
  const nomor = index + 1;
  const rentang = rentangWaktuItem(waktu);
  const galatItem = errors.items?.[index];

  return (
    <div className="rounded-xl border border-navy/10 p-4 sm:p-5 bg-white shadow-sm flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-navy/5 pb-3">
        <span className="text-kecil font-bold px-2.5 py-1 bg-navy/5 text-navy/80 rounded-md">
          Fasilitas #{nomor}
        </span>
        {bisaDihapus && (
          <Button
            type="button"
            variant="ghost"
            onClick={onHapus}
            className="h-7 px-2 text-rose-500 hover:text-rose-700 hover:bg-rose-50 cursor-pointer"
          >
            <Trash2 className="w-4 h-4 mr-1.5" /> Hapus
          </Button>
        )}
      </div>

      {/* Pilih Aset */}
      <div className="space-y-2">
        <label htmlFor={`aset-fasilitas-${index}`} className="text-kecil font-bold text-navy flex items-center gap-1.5">
          <Box className="w-3.5 h-3.5 text-karamel" /> Pilih Aset / Meja / Ruangan
        </label>
        <Controller
          name={`items.${index}.dataAset`}
          control={control}
          render={({ field: f }) => (
            <Select onValueChange={f.onChange} value={f.value || undefined} disabled={memuatAset}>
              <SelectTrigger id={`aset-fasilitas-${index}`}
                className={cn(
                  "w-full bg-gading border-navy/20 text-navy font-bold h-11",
                  galatItem?.dataAset && "border-rose-500",
                )}
              >
                <SelectValue placeholder={memuatAset ? "Memuat aset..." : "Pilih aset"} />
              </SelectTrigger>
              <SelectContent className="bg-gading border-navy/10 text-navy">
                {asetList.map((aset) => (
                  <SelectItem key={aset.id} value={aset.id} className="cursor-pointer font-bold hover:bg-navy/5">
                    {aset.namaAset}{" "}
                    <span className="text-kecil font-medium text-navy/50 ml-1">
                      ({aset.dataAset?.namaTipeAset ?? "Tipe Umum"})
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {galatItem?.dataAset && (
          <p className="text-mikro font-bold text-rose-500">{galatItem.dataAset.message}</p>
        )}
      </div>

      {/* TANGGAL + JAM MULAI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label
            htmlFor={`tanggal-fasilitas-${nomor}`}
            className="text-kecil font-bold text-navy flex items-center gap-1.5"
          >
            <CalendarIcon className="w-3.5 h-3.5 text-karamel" /> Tanggal
          </label>
          <PilihTanggal
            id={`tanggal-fasilitas-${nomor}`}
            label={`Tanggal Fasilitas #${nomor}`}
            value={waktu.tanggal}
            onChange={(tanggal) => onUbahWaktu({ tanggal })}
            className="h-11"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor={`jam-fasilitas-${nomor}`}
            className="text-kecil font-bold text-navy flex items-center gap-1.5"
          >
            <Clock className="w-3.5 h-3.5 text-sage" /> Jam Mulai
          </label>
          <InputWaktu
            id={`jam-fasilitas-${nomor}`}
            label={`Jam Mulai Fasilitas #${nomor}`}
            value={waktu.waktu}
            onChange={(nilai) => onUbahWaktu({ waktu: nilai })}
            invalid={!!galatItem?.waktuMulai}
            className="h-11"
          />
        </div>
      </div>

      {/* PILIH DURASI */}
      <div role="group" aria-labelledby={`label-durasi-${index}`} className="space-y-2">
        <label id={`label-durasi-${index}`} className="text-kecil font-bold text-navy flex items-center gap-1.5">
          <Timer className="w-3.5 h-3.5 text-karamel" /> Durasi Sewa
        </label>
        <div className="flex flex-wrap gap-2">
          {DURASI_PILIHAN.map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={waktu.durasi === d}
              onClick={() => onUbahWaktu({ durasi: d })}
              className={cn(
                "h-10 px-4 rounded-lg text-isi font-bold border transition-all cursor-pointer",
                waktu.durasi === d
                  ? "bg-navy text-gading border-navy shadow-sm"
                  : "bg-gading text-navy/70 border-navy/20 hover:border-navy/50 hover:text-navy",
              )}
            >
              {d} jam
            </button>
          ))}
        </div>
      </div>

      {/* DISKON ITEM */}
      <div className="space-y-2 pt-2 border-t border-navy/5 mt-2">
        <div className="flex justify-between items-center">
          <label className="text-kecil font-bold flex items-center gap-1.5 text-navy">
            <Tag className="h-3.5 w-3.5 text-karamel" /> Tambah Diskon (Opsional)
          </label>
          <Popover open={bukaDiskon} onOpenChange={setBukaDiskon}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-7 text-kecil cursor-pointer font-bold border-navy/20 text-navy hover:bg-navy/5"
              >
                Pilih Diskon
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-64 p-0 border-navy/10">
              <Command className="bg-gading">
                <CommandInput placeholder="Cari diskon fasilitas..." aria-label="Cari diskon fasilitas" className="text-navy" />
                <CommandList>
                  <CommandEmpty className="py-4 text-center text-kecil font-medium text-navy/60">
                    Belum ada diskon aktif.
                  </CommandEmpty>
                  <CommandGroup>
                    {diskonAktif.map((d) => {
                      const terpilih = diskonTerpilih.includes(d.id);
                      return (
                        <CommandItem
                          key={d.id}
                          onSelect={() => onPilihDiskon(d.id)}
                          className="cursor-pointer text-navy hover:bg-navy/5 font-medium"
                        >
                          <div className="flex flex-1 items-center gap-2">
                            <div
                              className={cn(
                                "flex h-4 w-4 items-center justify-center rounded-sm border",
                                terpilih ? "bg-navy border-navy" : "border-navy/30",
                              )}
                            >
                              {terpilih && <Check className="h-3 w-3 text-gading" />}
                            </div>
                            <span className="flex flex-col"><span>{d.namaDiskon}</span><SyaratDiskon diskon={d} /></span>
                          </div>
                        </CommandItem>
                      );
                    })}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </div>

        {diskonTerpilih.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {diskonTerpilih.map((id) => {
              const d = diskonAktif.find((x) => x.id === id);
              if (!d) return null;
              return (
                <div
                  key={d.id}
                  className="px-2 py-1 rounded-md bg-karamel text-navy text-mikro font-bold shadow-sm"
                >
                  {d.namaDiskon} ({d.tipe === "persen" ? `${d.nilai}%` : `Rp ${d.nilai.toLocaleString("id-ID")}`})
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ALARM BENTROK BOOKING */}
      {bentrok && (
        <div className="bg-rose-50 border border-rose-200 p-3 rounded-lg flex gap-2.5 items-start mt-2 shadow-sm animate-in fade-in slide-in-from-top-1 duration-300">
          <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
          <div className="text-kecil text-rose-700 font-medium leading-relaxed">
            Aset ini sedang dipesan dari{" "}
            <span className="font-bold underline decoration-rose-300 underline-offset-2">
              {format(new Date(bentrok.waktuMulai), "HH:mm", { locale: localeID })}
            </span>{" "}
            sampai{" "}
            <span className="font-bold underline decoration-rose-300 underline-offset-2">
              {bentrok.waktuSelesai
                ? format(new Date(bentrok.waktuSelesai), "HH:mm", { locale: localeID })
                : "Selesai"}
            </span>
            . Silakan atur ulang waktu atau pilih aset lain.
          </div>
        </div>
      )}

      {/* PERINGATAN BOOKING BELUM DIBAYAR (backend 465b438) */}
      {!bentrok && belumDibayar && (
        <div
          role="status"
          className="bg-amber-50 border border-amber-200 p-3 rounded-lg flex gap-2.5 items-start mt-2 shadow-sm"
        >
          <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <div className="text-kecil text-amber-800 font-medium leading-relaxed">
            Ada booking belum dibayar di aset ini dari{" "}
            <span className="font-bold">
              {format(new Date(belumDibayar.waktuMulai), "HH:mm", { locale: localeID })}
            </span>{" "}
            sampai{" "}
            <span className="font-bold">
              {belumDibayar.waktuSelesai
                ? format(new Date(belumDibayar.waktuSelesai), "HH:mm", { locale: localeID })
                : "Selesai"}
            </span>
            . Booking belum dibayar tidak mengunci jadwal; booking yang lebih dulu dibayar yang mendapat jadwal.
          </div>
        </div>
      )}

      {/* RINGKASAN WAKTU */}
      <div
        className={cn(
          "flex items-center gap-3 rounded-xl border px-4 py-3 transition-colors",
          bentrok ? "bg-rose-50/50 border-rose-200/50 opacity-80" : "bg-navy/5 border-navy/10",
        )}
      >
        <Clock className={cn("w-4 h-4 shrink-0", bentrok ? "text-rose-400" : "text-karamel")} />
        <div className="flex flex-wrap items-center gap-2 text-isi font-bold text-navy">
          <span className="font-mono">{teksRentang(rentang?.mulai ?? waktu.tanggal, rentang?.mulai ?? null)}</span>
          <span className="text-navy/40 font-normal">→</span>
          <span className="font-mono">
            {teksRentang(rentang?.selesai ?? waktu.tanggal, rentang?.selesai ?? null)}
          </span>
          <span className="px-2 py-0.5 rounded-md bg-sage/15 text-sage text-kecil">{waktu.durasi} jam</span>
        </div>
      </div>

      {(galatItem?.waktuMulai || galatItem?.waktuSelesai) && (
        <p className="text-mikro font-bold text-rose-500">
          {galatItem?.waktuMulai?.message ?? galatItem?.waktuSelesai?.message}
        </p>
      )}
    </div>
  );
}