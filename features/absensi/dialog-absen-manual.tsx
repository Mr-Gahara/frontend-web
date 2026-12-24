"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTanggalHariIni } from "@/hooks/use-hari-ini";
import { pesanError } from "@/lib/api/error";
import type { PenggunaItem } from "@/types/pengguna";
import { useAbsenManual } from "./hooks";
import { IsianWaktuAbsen, PesanGalat } from "./isian-absen";
import { isianManual, payloadManual } from "./riwayat";

/** Mencatat absen staf yang tidak sempat absen, tanpa foto dan GPS (RA3a, B421). */
export function DialogAbsenManual({
  staf,
  lokasiId,
  onTutup,
}: {
  staf: PenggunaItem[];
  lokasiId: string;
  onTutup: () => void;
}) {
  const hariIni = useTanggalHariIni();
  const [penggunaID, setPenggunaID] = useState("");
  const [isian, setIsian] = useState(() => isianManual(hariIni));
  const [galat, setGalat] = useState("");
  const manual = useAbsenManual({
    onSuccess: () => {
      toast.success("Absen manual dicatat");
      onTutup();
    },
    onError: (err) => setGalat(pesanError(err, "Gagal mencatat absen manual.")),
  });
  const memuat = manual.isPending;

  const kirim = (e: FormEvent) => {
    e.preventDefault();
    if (!penggunaID) {
      setGalat("Pilih staf.");
      return;
    }
    const hasil = payloadManual(isian, new Date());
    setGalat(hasil.galat ?? "");
    if (hasil.payload) manual.mutate({ penggunaID, lokasiID: lokasiId, ...hasil.payload });
  };

  return (
    <Dialog open onOpenChange={(buka) => !buka && !memuat && onTutup()}>
      <DialogContent className="max-h-[92dvh] max-w-[92vw] overflow-y-auto border-navy/10 bg-gading sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-navy">Absen manual</DialogTitle>
          <DialogDescription className="font-medium text-navy/70">
            Untuk staf yang tidak sempat absen di aplikasi.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={kirim} noValidate className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label htmlFor="staf-absen-manual" className="text-isi font-bold text-navy">
              Staf
            </label>
            <Select value={penggunaID} onValueChange={setPenggunaID} disabled={memuat}>
              <SelectTrigger id="staf-absen-manual" className="h-12! w-full border-navy/20 bg-gading font-bold text-navy">
                <SelectValue placeholder="Pilih staf" />
              </SelectTrigger>
              <SelectContent>
                {staf.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.nama}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <IsianWaktuAbsen isian={isian} onUbah={setIsian} hariIni={hariIni} pulangOpsional memuat={memuat} />
          <PesanGalat pesan={galat} />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onTutup} disabled={memuat}>
              Batal
            </Button>
            <Button type="submit" disabled={memuat} className="bg-navy text-gading hover:bg-navy/90">
              {memuat ? "Menyimpan..." : "Simpan absen"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
