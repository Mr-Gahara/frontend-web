"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { VERSI_SYARAT } from "@/features/legal/berlaku";
import { formatTanggal } from "@/features/langganan/data";
import { pesanError } from "@/lib/api/error";
import { useCatatPengingatSyarat, useSetujuiSyarat, useSyaratLayanan } from "./hooks";
import { RUTE_AKUN_TOKO, ruteBebasSyarat } from "./keadaan";
import { KotakPersetujuan } from "./kotak-persetujuan";
import { tundaSyarat } from "./tunda";

/** Centang dan kirim persetujuan; dipakai dialog dan kartu penahan. */
function usePersetujuan() {
  const [dicentang, setDicentang] = useState(false);
  const [galat, setGalat] = useState("");
  const setujui = useSetujuiSyarat();
  // mutateAsync, bukan callback mutate: begitu tersimpan dialog dan kartunya
  // dilepas, sehingga callback mutate tidak dijalankan.
  const kirim = async () => {
    if (!dicentang || !VERSI_SYARAT) return;
    setGalat("");
    try {
      await setujui.mutateAsync(VERSI_SYARAT);
      toast.success("Persetujuan syarat layanan tersimpan.");
    } catch (err) {
      setGalat(pesanError(err, "Persetujuan gagal disimpan. Coba lagi."));
    }
  };
  return { dicentang, setDicentang, galat, kirim, memuat: setujui.isPending };
}

function PesanGalat({ pesan }: { pesan: string }) {
  if (!pesan) return null;
  return (
    <p role="alert" className="text-kecil font-medium text-destructive">
      {pesan}
    </p>
  );
}

/** Pengingat saat masuk (SY2a). Hitungan 14 hari dimulai server saat dialog ini tampil. */
function DialogPengingat({ batasPada, onNanti }: { batasPada: string | null; onNanti: () => void }) {
  const p = usePersetujuan();
  const { mutate: catat } = useCatatPengingatSyarat();
  useEffect(() => catat(), [catat]);
  return (
    <Dialog open onOpenChange={(buka) => !buka && !p.memuat && onNanti()}>
      <DialogContent showCloseButton={false} onInteractOutside={(e) => e.preventDefault()} className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Syarat layanan Tachyon POS</DialogTitle>
          <DialogDescription>
            {batasPada
              ? `Setujui paling lambat ${formatTanggal(new Date(batasPada))}. `
              : "Setujui dalam 14 hari sejak pertama kali diingatkan. "}
            Sesudah itu dashboard Owner ditahan sampai syarat disetujui.
          </DialogDescription>
        </DialogHeader>
        <KotakPersetujuan id="pengingat-syarat" dicentang={p.dicentang} onUbah={p.setDicentang} disabled={p.memuat} />
        <PesanGalat pesan={p.galat} />
        <DialogFooter>
          <Button type="button" variant="outline" className="min-h-11 sm:min-h-10" onClick={onNanti} disabled={p.memuat}>
            Nanti saja
          </Button>
          <Button type="button" className="min-h-11 sm:min-h-10 bg-navy text-gading hover:bg-navy/90" onClick={p.kirim} disabled={!p.dicentang || p.memuat}>
            {p.memuat && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            Setujui
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Pengganti isi dashboard sesudah 14 hari (SY3a). Keluar tersedia di sidebar. */
function KartuPenahan() {
  const p = usePersetujuan();
  return (
    <section
      aria-labelledby="judul-penahan-syarat"
      className="mx-auto flex min-h-[50vh] w-full max-w-md flex-col items-center justify-center gap-4 py-10 text-center text-navy"
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-krem">
        <FileText className="h-5 w-5" aria-hidden="true" />
      </span>
      <h1 id="judul-penahan-syarat" className="text-subjudul font-bold">
        Setujui syarat layanan untuk melanjutkan
      </h1>
      <p className="text-isi text-navy/70">
        Batas 14 hari sudah lewat. Kasir dan pegawai Anda tetap dapat bekerja seperti biasa.
      </p>
      <KotakPersetujuan id="penahan-syarat" dicentang={p.dicentang} onUbah={p.setDicentang} disabled={p.memuat} />
      <PesanGalat pesan={p.galat} />
      <Button type="button" className="min-h-11 w-full bg-navy text-gading hover:bg-navy/90" onClick={p.kirim} disabled={!p.dicentang || p.memuat}>
        {p.memuat && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        Setujui dan lanjutkan
      </Button>
      <p className="text-kecil text-navy/70">
        Tidak setuju? Anda dapat{" "}
        <Link href={RUTE_AKUN_TOKO} className="font-semibold text-navy underline underline-offset-2">
          menghapus akun dan toko
        </Link>
        .
      </p>
    </section>
  );
}

/**
 * Persetujuan syarat layanan Owner toko lama, dipasang di luar GerbangRute
 * (PW109). Penahanan hanya di tampilan web, sesuai P99 backend: API, kasir,
 * dan aplikasi mobile tidak menolak apa pun.
 */
export function PenahanSyarat({ pathname, children }: { pathname: string; children: ReactNode }) {
  const { keadaan, status, penggunaId } = useSyaratLayanan();
  if (keadaan === "tahan" && !ruteBebasSyarat(pathname)) return <KartuPenahan />;
  return (
    <>
      {children}
      {keadaan === "ingatkan" && penggunaId && (
        <DialogPengingat batasPada={status?.batasPada ?? null} onNanti={() => tundaSyarat(penggunaId)} />
      )}
    </>
  );
}
