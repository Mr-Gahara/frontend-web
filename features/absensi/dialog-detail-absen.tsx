"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { pesanError } from "@/lib/api/error";
import type { Absensi, AbsensiDetail, EntriKoreksi } from "@/types/absensi";
import { useDetailAbsensi } from "./hooks";
import { PesanGalat } from "./isian-absen";
import { jamWIB } from "./ringkasan";
import { namaLokasi, namaStaf, tanggalWIB, teksDurasi, teksStatus } from "./riwayat";

const waktuLengkapWIB = (iso: string | null) => (iso ? `${tanggalWIB(iso)}, ${jamWIB(iso)}` : "Belum pulang");

/**
 * Detail satu absen beserta riwayat koreksinya (RA2a). Foto masuk dan pulang
 * menyusul sesudah backend menyajikannya di bawah /api (temuan butir 214).
 */
export function DialogDetailAbsen({
  absen,
  bolehKoreksi,
  onKoreksi,
  onTutup,
}: {
  absen: Absensi;
  bolehKoreksi: boolean;
  /** Menerima data detail terbaru, bukan baris daftar. */
  onKoreksi: (absen: AbsensiDetail) => void;
  onTutup: () => void;
}) {
  const detail = useDetailAbsensi(absen.id);
  return (
    <Dialog open onOpenChange={(buka) => !buka && onTutup()}>
      <DialogContent className="max-h-[92dvh] max-w-[92vw] overflow-y-auto border-navy/10 bg-gading sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-navy">Detail absen</DialogTitle>
          <DialogDescription className="font-medium text-navy/70">
            {namaStaf(absen)}, {tanggalWIB(absen.waktuMasuk)}
          </DialogDescription>
        </DialogHeader>
        {detail.isLoading ? (
          <Skeleton className="h-64 w-full rounded-xl bg-navy/10" />
        ) : detail.isError || !detail.data ? (
          <PesanGalat pesan={pesanError(detail.error, "Gagal memuat detail absen.")} />
        ) : (
          <IsiDetail a={detail.data} />
        )}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onTutup}>
            Tutup
          </Button>
          {/* Menunggu data terbaru, agar koreksi tidak menimpa jam pulang yang baru masuk. */}
          {bolehKoreksi && detail.isSuccess && (
            <Button
              type="button"
              onClick={() => onKoreksi(detail.data)}
              disabled={detail.isFetching}
              className="bg-navy text-gading hover:bg-navy/90"
            >
              Koreksi
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function IsiDetail({ a }: { a: AbsensiDetail }) {
  const koreksi = a.riwayatKoreksi ?? [];
  const baris = [
    ["Masuk", waktuLengkapWIB(a.waktuMasuk)],
    ["Pulang", waktuLengkapWIB(a.waktuSelesai)],
    ["Durasi", teksDurasi(a)],
    ["Status", teksStatus(a)],
    ["Pulang awal", a.menitPulangAwal > 0 ? `${a.menitPulangAwal} mnt` : "-"],
    ["Lokasi", namaLokasi(a)],
    ["Dicatat", a.manual ? "Manual oleh atasan" : "Lewat aplikasi"],
    ["Keterangan", a.keterangan || "-"],
  ];
  return (
    <>
      <dl className="divide-y divide-navy/10 rounded-xl border border-navy/10 bg-permukaan">
        {baris.map(([label, nilai]) => (
          <div key={label} className="flex items-start justify-between gap-4 px-4 py-2.5">
            <dt className="shrink-0 text-kecil font-semibold text-navy/70">{label}</dt>
            <dd className="min-w-0 text-right text-isi font-bold break-words text-navy">{nilai}</dd>
          </div>
        ))}
      </dl>
      {koreksi.length > 0 && (
        <section aria-label="Riwayat koreksi" className="flex flex-col gap-2">
          <h3 className="text-isi font-bold text-navy">Riwayat koreksi</h3>
          <ul className="flex flex-col gap-2">
            {[...koreksi].reverse().map((k, i) => (
              <BarisKoreksi key={`${k.pada}-${i}`} k={k} />
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function BarisKoreksi({ k }: { k: EntriKoreksi }) {
  const { sebelum, sesudah } = k;
  const perubahan: string[] = [];
  if (sebelum) {
    if (sebelum.waktuMasuk !== sesudah.waktuMasuk)
      perubahan.push(`Masuk: ${waktuLengkapWIB(sebelum.waktuMasuk)} menjadi ${waktuLengkapWIB(sesudah.waktuMasuk)}`);
    if (sebelum.waktuSelesai !== sesudah.waktuSelesai)
      perubahan.push(`Pulang: ${waktuLengkapWIB(sebelum.waktuSelesai)} menjadi ${waktuLengkapWIB(sesudah.waktuSelesai)}`);
    if ((sebelum.keterangan ?? "") !== (sesudah.keterangan ?? ""))
      perubahan.push(`Keterangan: ${sebelum.keterangan || "kosong"} menjadi ${sesudah.keterangan || "kosong"}`);
  } else {
    perubahan.push("Dicatat sebagai absen manual");
  }
  return (
    <li className="flex flex-col gap-1 rounded-xl border border-navy/10 bg-permukaan px-4 py-3 text-isi text-navy">
      <p className="text-kecil font-semibold text-navy/70">
        {k.oleh?.nama ?? "Akun sudah dihapus"}, {waktuLengkapWIB(k.pada)}
      </p>
      {perubahan.map((p) => (
        <p key={p} className="font-medium break-words">
          {p}
        </p>
      ))}
      <p className="font-medium break-words">Alasan: {k.alasan}</p>
    </li>
  );
}
