"use client";

import { InputWaktu } from "@/components/input-waktu";
import { PilihTanggal } from "@/components/pilih-tanggal";
import { Textarea } from "@/components/ui/textarea";
import type { NilaiWaktu } from "@/lib/waktu";
import { BATAS_TEKS, durasiIsian, gantiTanggalMasuk, type IsianAbsen } from "./riwayat";

const KELAS_LABEL = "text-isi font-bold text-navy";

/** Isian waktu, keterangan, dan alasan yang sama untuk koreksi dan absen manual. */
export function IsianWaktuAbsen({
  isian,
  onUbah,
  hariIni,
  pulangOpsional,
  memuat,
}: {
  isian: IsianAbsen;
  onUbah: (isian: IsianAbsen) => void;
  hariIni: Date;
  pulangOpsional: boolean;
  memuat: boolean;
}) {
  const atur = (sebagian: Partial<IsianAbsen>) => onUbah({ ...isian, ...sebagian });
  return (
    <>
      <BarisWaktu
        label="Masuk"
        tanggal={isian.masukTanggal}
        jam={isian.masukJam}
        hariIni={hariIni}
        memuat={memuat}
        onTanggal={(tanggal) => onUbah(gantiTanggalMasuk(isian, tanggal))}
        onJam={(masukJam) => atur({ masukJam })}
      />
      <BarisWaktu
        label="Pulang"
        catatan={pulangOpsional ? "Kosongkan jamnya bila staf belum pulang." : undefined}
        tanggal={isian.pulangTanggal}
        jam={isian.pulangJam}
        hariIni={hariIni}
        memuat={memuat}
        onTanggal={(pulangTanggal) => atur({ pulangTanggal })}
        onJam={(pulangJam) => atur({ pulangJam })}
      />
      <p role="status" className="text-isi font-bold text-navy">
        Durasi kerja: {durasiIsian(isian)}
      </p>
      <div className="flex flex-col gap-2">
        <label htmlFor="keterangan-absen" className={KELAS_LABEL}>
          Keterangan <span className="font-medium text-navy/70">(Opsional)</span>
        </label>
        <Textarea
          id="keterangan-absen"
          rows={2}
          maxLength={BATAS_TEKS}
          value={isian.keterangan}
          readOnly={memuat}
          onChange={(e) => atur({ keterangan: e.target.value })}
        />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="alasan-absen" className={KELAS_LABEL}>
          Alasan
        </label>
        <Textarea
          id="alasan-absen"
          rows={2}
          required
          maxLength={BATAS_TEKS}
          value={isian.alasan}
          readOnly={memuat}
          onChange={(e) => atur({ alasan: e.target.value })}
        />
      </div>
      <p className="text-kecil font-medium text-navy/70">
        Jam memakai WIB. Status terlambat dan durasi dihitung otomatis, dan alasan tersimpan di riwayat koreksi.
      </p>
    </>
  );
}

function BarisWaktu({
  label,
  catatan,
  tanggal,
  jam,
  hariIni,
  memuat,
  onTanggal,
  onJam,
}: {
  label: string;
  catatan?: string;
  tanggal: Date | undefined;
  jam: NilaiWaktu;
  hariIni: Date;
  memuat: boolean;
  onTanggal: (tanggal: Date) => void;
  onJam: (jam: NilaiWaktu) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className={KELAS_LABEL}>{label}</p>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <PilihTanggal
          label={`Tanggal ${label.toLowerCase()}`}
          value={tanggal}
          onChange={onTanggal}
          formatTeks="pendek"
          tanggalNonaktif={{ after: hariIni }}
          disabled={memuat}
        />
        <InputWaktu label={`Jam ${label.toLowerCase()}`} value={jam} onChange={onJam} disabled={memuat} />
      </div>
      {catatan && <p className="text-kecil font-medium text-navy/70">{catatan}</p>}
    </div>
  );
}

export function PesanGalat({ pesan }: { pesan: string }) {
  if (!pesan) return null;
  return (
    <p
      role="alert"
      className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-isi font-medium text-destructive"
    >
      {pesan}
    </p>
  );
}
