"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeftRight, ChevronDown, Landmark, Pencil, Plus, Wallet } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { akunKasAktif, akunKasNonAktif } from "@/features/akun-kas/filter";
import { DialogStatusAkun } from "@/features/akun-kas/dialog-status-akun";
import { useDaftarAkunKas } from "@/features/akun-kas/hooks";
import { aksiAkunKas } from "@/features/akun-kas/izin";
import { urlUbahAkunKas } from "@/features/akun-kas/ubah";
import { aksiTransfer } from "@/features/jurnal-transfer/izin";
import { URL_PINDAH_DANA } from "@/features/jurnal-transfer/payload";
import { useSession } from "@/lib/auth/useSession";
import type { AkunKas } from "@/types/akunKas";
import { formatRupiah } from "@/lib/format";

function AkunKasCardSkeleton() {
  return (
    <div className="rounded-2xl border border-navy/10 bg-krem p-5 sm:p-6 flex flex-col justify-between min-h-45 shadow-sm">
      <div>
        <div className="flex justify-between items-start mb-4">
          <Skeleton className="h-12 w-12 rounded-lg bg-navy/10" />
          <Skeleton className="h-5 w-20 rounded-full bg-navy/10" />
        </div>
        <Skeleton className="h-5 w-40 mb-2 bg-navy/10" />
        <Skeleton className="h-4 w-28 bg-navy/10" />
      </div>
      <div>
        <div className="h-px w-full bg-navy/10 my-4" />
        <Skeleton className="h-3 w-24 mb-2 bg-navy/10" />
        <Skeleton className="h-8 w-36 bg-navy/10" />
      </div>
    </div>
  );
}

export default function AkunKasPage() {
  const { data: akunKasList = [], isLoading, isError } = useDaftarAkunKas();
  // Kartu hanya untuk akun aktif; akun non-aktif di bagian lipat di bawahnya
  // (keputusan AK1a), karena akun kas tidak dapat dihapus dan terus bertambah.
  const [bukaNonAktif, setBukaNonAktif] = useState(false);
  const akunAktif = akunKasAktif(akunKasList);
  const akunNonAktif = akunKasNonAktif(akunKasList);
  // Ubah dan aktifkan kembali hanya bagi pemegang update-akunkas (keputusan
  // UA1a dan UA2a); pengguna lain melihat daftar tanpa tombol aksi. Tambah
  // Akun hanya bagi pemegang create-akunkas (keputusan rancangan butir 14).
  const { permissions } = useSession();
  const aksi = aksiAkunKas(permissions);
  const [akunDiaktifkan, setAkunDiaktifkan] = useState<AkunKas | null>(null);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 sm:px-4 sm:py-8">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div className="w-full sm:w-auto">
          <h2 className="text-subjudul font-bold tracking-tight text-navy">
            Daftar Akun Kas & Bank
          </h2>
          <p className="text-isi font-medium text-navy/60 mt-1">
            Kelola rekening dan kas fisik yang terhubung ke sistem POS.
          </p>
        </div>

        {/* 
          Tombol aksi: di HP baris tombol selebar penuh dan kedua tombol
          berbagi lebar sama rata; mulai sm lebarnya mengikuti teks (pemilik
          proyek, 19 November 2026). Tautan tanpa w-full: di dalam baris
          sm:w-auto, w-full membuat setiap tautan selebar baris sehingga
          Tambah Akun keluar dari halaman mulai 640 px (PW49).
        */}
        <div className="flex w-full items-center gap-2 sm:w-auto sm:gap-3">
          {aksiTransfer(permissions).buat || aksiTransfer(permissions).baca ? (
            <Button
              asChild
              variant="outline"
              size="aksi"
              className="min-w-0 flex-1 sm:flex-none border-navy/20 text-navy cursor-pointer"
            >
              <Link href={URL_PINDAH_DANA}>
                <ArrowLeftRight className="h-4 w-4" />
                <span className="truncate">
                  Pindah Dana
                </span>
              </Link>
            </Button>
          ) : (
            <Button
              variant="outline"
              disabled
              title="Anda tidak memiliki izin Pindah Dana"
              size="aksi"
              className="min-w-0 flex-1 sm:flex-none border-navy/20 text-navy"
            >
              <ArrowLeftRight className="h-4 w-4" />
              <span className="truncate">
                Pindah Dana
              </span>
            </Button>
          )}

          {aksi.buat && (
            <Button
              asChild
              size="aksi"
              className="min-w-0 flex-1 sm:flex-none bg-navy text-gading hover:bg-navy/90 border-navy shadow-sm cursor-pointer"
            >
              <Link href="/dashboard/outlet/keuangan/akunkas/buatAkunKas">
                <Plus className="h-4 w-4" />
                <span className="truncate">
                  Tambah Akun
                </span>
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* Grid kartu akun kas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 w-full">
        {isLoading ? (
          <>
            <AkunKasCardSkeleton />
            <AkunKasCardSkeleton />
            <AkunKasCardSkeleton />
            <AkunKasCardSkeleton />
          </>
        ) : isError ? (
          <div className="col-span-full rounded-2xl border border-dashed border-rose-300 bg-krem p-12 sm:p-16 text-center">
            <p className="text-besar font-bold text-rose-600 mb-1">
              Gagal memuat daftar akun kas
            </p>
            <p className="text-isi font-medium text-navy/60 max-w-md mx-auto">
              Periksa koneksi lalu muat ulang halaman.
            </p>
          </div>
        ) : akunKasList.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-dashed border-navy/20 bg-krem p-12 sm:p-16 text-center shadow-sm">
            <Wallet className="w-10 h-10 text-karamel mx-auto mb-4" />
            <p className="text-besar font-bold text-navy mb-1">
              Belum ada Akun Kas
            </p>
            <p className="text-isi font-medium text-navy/60 mb-6 max-w-md mx-auto">
              Tambahkan rekening bank atau kas fisik pertama Anda untuk mulai
              mencatat arus keuangan.
            </p>
          </div>
        ) : akunAktif.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-dashed border-navy/20 bg-krem p-12 sm:p-16 text-center shadow-sm">
            <Wallet className="w-10 h-10 text-karamel mx-auto mb-4" />
            <p className="text-besar font-bold text-navy mb-1">
              Belum ada akun kas aktif
            </p>
            <p className="text-isi font-medium text-navy/60 max-w-md mx-auto">
              Seluruh akun kas berstatus non-aktif. Tambahkan akun baru untuk
              mulai mencatat arus keuangan.
            </p>
          </div>
        ) : (
          akunAktif.map((akun) => {
            const Icon = akun.tipeAkun === "Rekening Bank" ? Landmark : Wallet;

            return (
              <div
                key={akun.id}
                className="rounded-2xl border border-navy/10 bg-krem p-5 sm:p-6 flex flex-col justify-between min-h-45 shadow-sm hover:border-navy/30 transition-colors"
              >
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-gading rounded-lg shadow-sm">
                      <Icon className="w-6 h-6 text-karamel" />
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="secondary"
                        className="bg-sage text-gading hover:bg-sage/90 border-none shadow-sm"
                      >
                        {akun.tipeAkun}
                      </Badge>
                      {aksi.ubah && (
                        <Link
                          href={urlUbahAkunKas(akun.id)}
                          aria-label={`Ubah ${akun.namaAkun}`}
                          className="inline-flex items-center gap-1 rounded-md border border-navy/20 bg-gading px-2 py-1 text-kecil font-bold text-navy hover:bg-navy/5"
                        >
                          <Pencil className="w-3 h-3" />
                          Ubah
                        </Link>
                      )}
                    </div>
                  </div>
                  <h3 className="text-subjudul font-bold tracking-tight text-navy">
                    {akun.namaAkun}
                  </h3>
                  <p className="text-isi font-medium text-navy/70 mt-1">
                    {akun.nomorAkun || "-"}
                  </p>
                  {akun.keterangan && (
                    <p className="text-kecil font-medium text-navy/50 mt-1.5 line-clamp-2">
                      {akun.keterangan}
                    </p>
                  )}
                </div>
                <div>
                  <div className="h-px w-full bg-navy/10 my-4" />
                  <p className="text-mikro font-bold text-karamel mb-1 tracking-wider uppercase">
                    Saldo Saat Ini
                  </p>
                  <p className="text-judul sm:text-tampilan font-black tracking-tight text-navy">
                    {formatRupiah(akun.saldo ?? 0)}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {akunNonAktif.length > 0 && (
        <section className="w-full">
          <button
            type="button"
            onClick={() => setBukaNonAktif((buka) => !buka)}
            aria-expanded={bukaNonAktif}
            aria-controls="daftar-akun-non-aktif"
            className="flex w-full items-center justify-between rounded-xl border border-navy/10 bg-krem px-4 py-3 text-isi font-bold text-navy cursor-pointer hover:border-navy/30 transition-colors"
          >
            <span>Akun non-aktif ({akunNonAktif.length})</span>
            <ChevronDown
              className={`w-4 h-4 transition-transform ${bukaNonAktif ? "rotate-180" : ""}`}
            />
          </button>
          {bukaNonAktif && (
            <ul
              id="daftar-akun-non-aktif"
              className="mt-2 divide-y divide-navy/10 rounded-xl border border-navy/10 bg-gading"
            >
              {akunNonAktif.map((akun) => (
                <li
                  key={akun.id}
                  className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3 text-isi"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-navy/80 truncate">{akun.namaAkun}</p>
                    <p className="text-kecil font-medium text-navy/50">
                      {akun.tipeAkun}, {akun.nomorAkun || "-"}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="font-mono font-bold text-navy/70">
                      {formatRupiah(akun.saldo ?? 0)}
                    </p>
                    {aksi.ubah && (
                      <>
                        <Link
                          href={urlUbahAkunKas(akun.id)}
                          aria-label={`Ubah ${akun.namaAkun}`}
                          className="inline-flex items-center gap-1 rounded-md border border-navy/20 bg-krem px-2 py-1 text-kecil font-bold text-navy hover:bg-navy/5"
                        >
                          <Pencil className="w-3 h-3" />
                          Ubah
                        </Link>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          aria-label={`Aktifkan kembali ${akun.namaAkun}`}
                          onClick={() => setAkunDiaktifkan(akun)}
                          className="border-navy/20 text-navy text-kecil font-bold"
                        >
                          Aktifkan kembali
                        </Button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
      {akunDiaktifkan && (
        <DialogStatusAkun
          akun={akunDiaktifkan}
          tujuan="aktif"
          onTutup={() => setAkunDiaktifkan(null)}
        />
      )}
    </div>
  );
}