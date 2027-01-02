"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { PilihTanggal } from "@/components/pilih-tanggal";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDaftarPengguna } from "@/features/pengguna/hooks";
import { useDaftarRole, useLevelPenggunaAktif } from "@/features/role/hooks";
import { useTanggalHariIni } from "@/hooks/use-hari-ini";
import { isForbidden, pesanError } from "@/lib/api/error";
import { IZIN } from "@/lib/auth/permissions";
import { useSession } from "@/lib/auth/useSession";
import { cn } from "@/lib/utils";
import type { Absensi } from "@/types/absensi";
import { DialogAbsenManual } from "./dialog-absen-manual";
import { DialogDetailAbsen } from "./dialog-detail-absen";
import { DialogKoreksiAbsen } from "./dialog-koreksi-absen";
import { useRiwayatAbsensi } from "./hooks";
import { jamWIB } from "./ringkasan";
import { aksiAbsensi, namaStaf, periodeBawaan, petaLevelStaf, tanggalWIB, teksDurasi, teksStatus } from "./riwayat";

const SEMUA = "semua";
type DialogTerbuka = { jenis: "detail" | "koreksi"; absen: Absensi } | { jenis: "manual" } | null;

/**
 * Tab Riwayat laman absensi ruang outlet (RA1a, PW83): absen di lokasi ruang,
 * disaring server menurut rentang tanggal dan staf (B420), beserta koreksi
 * dan absen manual (B421).
 */
export function TabRiwayatAbsensi() {
  const hariIni = useTanggalHariIni();
  const { permissions, pengguna } = useSession();
  const karyawan = useDaftarPengguna("outlet", { enabled: permissions.includes(IZIN.pengguna) });
  const role = useDaftarRole({ enabled: permissions.includes(IZIN.role) });
  const level = useLevelPenggunaAktif(role.data);
  const levelStaf = useMemo(() => petaLevelStaf(karyawan.data ?? [], role.data ?? []), [karyawan.data, role.data]);
  const aksi = aksiAbsensi(permissions, pengguna?.id, level, levelStaf);
  // Sebelum level terbaca, tombol yang pasti ditolak akan tampil sekejap.
  const memuatLevel = karyawan.isLoading || role.isLoading;
  // null berarti periode bawaan, yang ikut berganti saat hari berganti.
  const [periode, setPeriode] = useState<{ dari: Date; sampai: Date } | null>(null);
  const { dari, sampai } = periode ?? periodeBawaan(hariIni);
  const [penggunaId, setPenggunaId] = useState<string | null>(null);
  const [halaman, setHalaman] = useState(1);
  const [dialog, setDialog] = useState<DialogTerbuka>(null);

  const stafManual = (karyawan.data ?? []).filter((s) => s.status === "aktif" && aksi.bolehUntuk(s.id));
  // Tanpa satu pun staf di bawahnya, absen manual pasti ditolak.
  const tampilManual = aksi.manual && (memuatLevel || !karyawan.data || stafManual.length > 0);
  const riwayat = useRiwayatAbsensi({ dari, sampai, penggunaId }, halaman, "outlet");
  const daftar = riwayat.data?.data ?? [];

  const aturPeriode = (baru: { dari: Date; sampai: Date }) => {
    setPeriode(baru);
    setHalaman(1);
  };
  const buka = (absen: Absensi) => setDialog({ jenis: "detail", absen });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label="Saring riwayat" className="grid grid-cols-2 gap-2 sm:flex sm:gap-3">
          <PilihTanggal
            label="Dari tanggal"
            value={dari}
            onChange={(t) => aturPeriode({ dari: t, sampai })}
            tanggalNonaktif={{ after: sampai }}
            formatTeks="pendek"
            className="h-[42px] sm:w-40"
          />
          <PilihTanggal
            label="Sampai tanggal"
            value={sampai}
            onChange={(t) => aturPeriode({ dari, sampai: t })}
            tanggalNonaktif={[{ before: dari }, { after: hariIni }]}
            formatTeks="pendek"
            className="h-[42px] sm:w-40"
          />
          {aksi.bacaStaf && (
            <Select
              value={penggunaId ?? SEMUA}
              onValueChange={(nilai) => {
                setPenggunaId(nilai === SEMUA ? null : nilai);
                setHalaman(1);
              }}
            >
              <SelectTrigger
                aria-label="Staf"
                className="col-span-2 h-[42px]! w-full border-navy/20 bg-gading font-bold text-navy sm:w-52"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={SEMUA}>Semua staf</SelectItem>
                {(karyawan.data ?? []).map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.nama}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
        {tampilManual && (
          <Button
            type="button"
            size="aksi"
            onClick={() => setDialog({ jenis: "manual" })}
            disabled={!riwayat.lokasiId || !karyawan.data || memuatLevel}
            className="w-full cursor-pointer bg-navy text-gading shadow-sm hover:bg-navy/90 lg:w-auto"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Absen manual
          </Button>
        )}
      </div>

      {riwayat.isLoading ? (
        <Skeleton className="h-64 w-full rounded-2xl bg-navy/5" />
      ) : riwayat.isError ? (
        <p role="alert" className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-8 text-center text-isi font-medium text-red-600">
          {isForbidden(riwayat.error)
            ? "Anda tidak memiliki izin melihat riwayat absensi."
            : pesanError(riwayat.error, "Gagal memuat riwayat absensi.")}
        </p>
      ) : (
        <div className="@container flex flex-col gap-4">
          {daftar.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-navy/20 bg-krem p-12 text-center">
              <p className="text-besar font-bold text-navy">
                {halaman > 1 ? "Tidak ada absen lagi" : "Tidak ada absen pada rentang ini"}
              </p>
              <p className="mx-auto max-w-md text-isi font-medium text-navy/70">
                {halaman > 1 ? "Kembali ke halaman sebelumnya." : "Ubah rentang tanggal atau pilih staf lain."}
              </p>
            </div>
          ) : (
            <>
              <div className="hidden @[52rem]:block">
                <TabelRiwayat daftar={daftar} onBuka={buka} />
              </div>
              <ul aria-label="Riwayat absen" className="flex flex-col gap-2 @[52rem]:hidden">
                {daftar.map((a) => (
                  <KartuAbsen key={a.id} a={a} onBuka={() => buka(a)} />
                ))}
              </ul>
            </>
          )}
          {(halaman > 1 || riwayat.data?.hasMore) && (
            <nav aria-label="Halaman riwayat" className="flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Halaman sebelumnya"
                disabled={halaman === 1 || riwayat.sibuk}
                onClick={() => setHalaman(halaman - 1)}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </Button>
              <span className="text-kecil font-semibold text-navy/70">Halaman {halaman}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Halaman berikutnya"
                disabled={!riwayat.data?.hasMore || riwayat.sibuk}
                onClick={() => setHalaman(halaman + 1)}
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </nav>
          )}
        </div>
      )}

      {dialog?.jenis === "detail" && (
        <DialogDetailAbsen
          absen={dialog.absen}
          bolehKoreksi={!memuatLevel && aksi.koreksi(dialog.absen)}
          onKoreksi={(absen) => setDialog({ jenis: "koreksi", absen })}
          onTutup={() => setDialog(null)}
        />
      )}
      {dialog?.jenis === "koreksi" && <DialogKoreksiAbsen absen={dialog.absen} onTutup={() => setDialog(null)} />}
      {dialog?.jenis === "manual" && riwayat.lokasiId && (
        <DialogAbsenManual staf={stafManual} lokasiId={riwayat.lokasiId} onTutup={() => setDialog(null)} />
      )}
    </div>
  );
}

/** "08:00 – 17:00 WIB", atau "08:00 WIB – belum pulang". */
const rentangJam = (a: Absensi) =>
  a.waktuSelesai
    ? `${jamWIB(a.waktuMasuk).replace(" WIB", "")} – ${jamWIB(a.waktuSelesai)}`
    : `${jamWIB(a.waktuMasuk)} – belum pulang`;

function LencanaAbsen({ a }: { a: Absensi }) {
  return (
    <span className="flex flex-wrap gap-1">
      <span
        className={cn(
          "rounded-full px-2 py-0.5 text-kecil font-bold",
          a.statusAbsensi === "Terlambat"
            ? "bg-rose-redup/10 text-rose-redup"
            : a.statusAbsensi === "Tepat Waktu"
              ? "bg-sage/15 text-sage-tua"
              : "bg-navy/10 text-navy",
        )}
      >
        {teksStatus(a)}
      </span>
      {a.manual && <span className="rounded-full bg-karamel/15 px-2 py-0.5 text-kecil font-bold text-navy">Manual</span>}
      {a.dikoreksi && <span className="rounded-full bg-karamel/15 px-2 py-0.5 text-kecil font-bold text-navy">Dikoreksi</span>}
    </span>
  );
}

function TabelRiwayat({ daftar, onBuka }: { daftar: Absensi[]; onBuka: (a: Absensi) => void }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Staf</TableHead>
          <TableHead>Tanggal</TableHead>
          <TableHead>Masuk – pulang</TableHead>
          <TableHead>Durasi</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {daftar.map((a) => (
          <TableRow key={a.id}>
            <TableCell className="max-w-56">
              <button
                type="button"
                onClick={() => onBuka(a)}
                aria-label={`Detail absen ${namaStaf(a)}, ${tanggalWIB(a.waktuMasuk)}, ${jamWIB(a.waktuMasuk)}`}
                className="block max-w-full cursor-pointer truncate text-left font-bold text-navy underline-offset-2 hover:underline"
              >
                {namaStaf(a)}
              </button>
            </TableCell>
            <TableCell>{tanggalWIB(a.waktuMasuk)}</TableCell>
            <TableCell>{rentangJam(a)}</TableCell>
            <TableCell>{teksDurasi(a)}</TableCell>
            <TableCell>
              <LencanaAbsen a={a} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function KartuAbsen({ a, onBuka }: { a: Absensi; onBuka: () => void }) {
  return (
    <li>
      <button
        type="button"
        onClick={onBuka}
        className="flex w-full cursor-pointer flex-col gap-2 rounded-2xl border border-navy/10 bg-permukaan px-3 py-3 text-left shadow-sm sm:px-4"
      >
        <span className="flex w-full items-baseline justify-between gap-3">
          <span className="min-w-0 truncate text-isi font-bold text-navy">{namaStaf(a)}</span>
          <span className="shrink-0 text-kecil font-semibold text-navy/70">{tanggalWIB(a.waktuMasuk)}</span>
        </span>
        <span className="text-kecil font-medium text-navy/75">
          {rentangJam(a)}
          {a.waktuSelesai && ` · ${teksDurasi(a)}`}
        </span>
        <LencanaAbsen a={a} />
      </button>
    </li>
  );
}
