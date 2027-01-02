"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useTanggalHariIni } from "@/hooks/use-hari-ini";
import { pesanError } from "@/lib/api/error";
import type { Absensi } from "@/types/absensi";
import { useKoreksiAbsensi } from "./hooks";
import { IsianWaktuAbsen, PesanGalat } from "./isian-absen";
import { isianKoreksi, namaStaf, payloadKoreksi, tanggalWIB } from "./riwayat";

/**
 * Koreksi waktu dan keterangan satu absen dengan alasan wajib (RA3a, B421).
 * Penolakan backend, misalnya tumpang tindih dengan sesi lain, tampil di
 * dalam dialog. Dipasang pemanggil hanya saat dibuka.
 */
export function DialogKoreksiAbsen({ absen, onTutup }: { absen: Absensi; onTutup: () => void }) {
  const hariIni = useTanggalHariIni();
  const [isian, setIsian] = useState(() => isianKoreksi(absen));
  const [galat, setGalat] = useState("");
  const koreksi = useKoreksiAbsensi(absen.id, {
    onSuccess: () => {
      toast.success("Absen dikoreksi");
      onTutup();
    },
    onError: (err) => setGalat(pesanError(err, "Gagal mengoreksi absen.")),
  });
  const memuat = koreksi.isPending;

  const kirim = (e: FormEvent) => {
    e.preventDefault();
    const hasil = payloadKoreksi(absen, isian, new Date());
    setGalat(hasil.galat ?? "");
    if (hasil.payload) koreksi.mutate(hasil.payload);
  };

  return (
    <Dialog open onOpenChange={(buka) => !buka && !memuat && onTutup()}>
      <DialogContent className="max-h-[92dvh] max-w-[92vw] overflow-y-auto border-navy/10 bg-gading sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-navy">Koreksi absen</DialogTitle>
          <DialogDescription className="font-medium text-navy/70">
            {namaStaf(absen)}, {tanggalWIB(absen.waktuMasuk)}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={kirim} noValidate className="flex flex-col gap-4">
          <IsianWaktuAbsen
            isian={isian}
            onUbah={setIsian}
            hariIni={hariIni}
            pulangOpsional={!absen.waktuSelesai}
            memuat={memuat}
          />
          <PesanGalat pesan={galat} />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onTutup} disabled={memuat}>
              Batal
            </Button>
            <Button type="submit" disabled={memuat} className="bg-navy text-gading hover:bg-navy/90">
              {memuat ? "Menyimpan..." : "Simpan koreksi"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
