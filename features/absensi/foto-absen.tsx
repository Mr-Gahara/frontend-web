"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useUrlObjek } from "@/hooks/use-url-objek";
import { isApiError, pesanError } from "@/lib/api/error";
import type { AbsensiDetail, JenisFotoAbsen } from "@/types/absensi";
import { useFotoAbsensi } from "./hooks";
import { jalurFoto, keteranganTanpaFoto, namaStaf, tanggalWIB } from "./riwayat";

const JENIS = [
  ["masuk", "Foto masuk"],
  ["selesai", "Foto pulang"],
] as const;

/** Foto masuk dan pulang berdampingan; diketuk untuk melihat ukuran penuh (RA2a, PW122). */
export function FotoAbsen({ a }: { a: AbsensiDetail }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {JENIS.map(([jenis, label]) => (
        <SatuFoto key={jenis} a={a} jenis={jenis} label={label} />
      ))}
    </div>
  );
}

function SatuFoto({ a, jenis, label }: { a: AbsensiDetail; jenis: JenisFotoAbsen; label: string }) {
  const [besar, setBesar] = useState(false);
  const jalur = jalurFoto(a, jenis);
  const foto = useFotoAbsensi(a.id, jenis, jalur);
  const url = useUrlObjek(foto.data);
  const alt = `${label} ${namaStaf(a)}, ${tanggalWIB(a.waktuMasuk)}`;

  return (
    <figure className="flex min-w-0 flex-col gap-1.5">
      <div className="flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-navy/10 bg-permukaan">
        {!jalur ? (
          <Keterangan teks={keteranganTanpaFoto(a, jenis)} />
        ) : url ? (
          <button
            type="button"
            aria-label={`Perbesar ${label.toLowerCase()}`}
            onClick={() => setBesar(true)}
            className="size-full cursor-zoom-in rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-navy/50 focus-visible:ring-inset"
          >
            <Gambar url={url} alt={alt} kelas="size-full object-cover" />
          </button>
        ) : foto.isError ? (
          // Path tetap terisi sesudah berkasnya dihapus otomatis, sehingga 404 bukan galat (W21).
          isApiError(foto.error) && foto.error.status === 404 ? (
            <Keterangan teks="Foto tidak tersedia lagi. Foto absen dihapus otomatis sesudah 6 bulan." />
          ) : (
            <div role="alert" className="flex flex-col items-center gap-2 p-3 text-center">
              <p className="text-kecil font-medium break-words text-destructive">
                {pesanError(foto.error, "Gagal memuat foto.")}
              </p>
              <Button type="button" variant="outline" size="sm" onClick={() => foto.refetch()} disabled={foto.isFetching}>
                Coba lagi
              </Button>
            </div>
          )
        ) : (
          <Skeleton aria-label={`Memuat ${label.toLowerCase()}`} className="size-full rounded-xl bg-navy/10" />
        )}
      </div>
      <figcaption className="text-center text-kecil font-semibold text-navy/70">{label}</figcaption>
      {url && (
        <Dialog open={besar} onOpenChange={setBesar}>
          <DialogContent className="max-h-[92dvh] max-w-[92vw] overflow-y-auto border-navy/10 bg-gading sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-navy">{label}</DialogTitle>
              <DialogDescription className="font-medium text-navy/70">
                {namaStaf(a)}, {tanggalWIB(a.waktuMasuk)}
              </DialogDescription>
            </DialogHeader>
            <Gambar url={url} alt={alt} kelas="max-h-[70dvh] w-full rounded-xl object-contain" />
          </DialogContent>
        </Dialog>
      )}
    </figure>
  );
}

const Keterangan = ({ teks }: { teks: string }) => (
  <p className="p-3 text-center text-kecil font-medium text-navy/70">{teks}</p>
);

function Gambar({ url, alt, kelas }: { url: string; alt: string; kelas: string }) {
  // Blob lokal dari URL objek; next/image tidak menangani blob: URL.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt={alt} className={kelas} />;
}
