"use client";

import Image from "next/image";
import { Download, RotateCw } from "lucide-react";
import { TandaTachyon } from "@/features/auth/tanda-tachyon";
import { cn } from "@/lib/utils";
import { useVersiAndroid } from "./hooks";
import { LANGKAH_PANDUAN } from "./panduan";
import { SYARAT_ANDROID, type VersiAndroid } from "./versi";

/**
 * Laman unduhan aplikasi Android di /unduh (PW95, frontend-web#26).
 *
 * Publik tanpa sesi: rute di luar /dashboard, sehingga tidak dibungkus
 * GerbangRute. Dibuka juga dari dialog pembaruan di aplikasi (MB18), jadi
 * tanpa harga, plan, ajakan upgrade, maupun tautan ke /daftar; tanda
 * Tachyon POS sengaja tidak menaut ke laman utama, yang memuat keduanya
 * (Nizar, 10 Desember 2026, UA4a). Gaya mengikuti laman utama (LU1a).
 */

const WADAH = "mx-auto w-full max-w-[1280px] px-4 md:px-8 lg:px-16";
const TOMBOL =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg px-5 text-isi font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50";

function RincianVersi({ versi }: { versi: VersiAndroid }) {
  const baris: { label: string; nilai: string; mono?: boolean }[] = [
    ...(versi.tanggal ? [{ label: "Tanggal rilis", nilai: versi.tanggal }] : []),
    ...(versi.ukuran ? [{ label: "Ukuran", nilai: versi.ukuran }] : []),
    { label: "Syarat", nilai: SYARAT_ANDROID },
    ...(versi.sha256 ? [{ label: "SHA-256", nilai: versi.sha256, mono: true }] : []),
  ];
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <span className="font-mono text-mikro uppercase tracking-[0.08em] text-cokelat">Versi terbaru</span>
        <h2 id="judul-versi" className="text-judul font-bold">
          Versi {versi.versi}
        </h2>
      </div>
      <dl className="flex flex-col border-b border-navy/15 text-isi">
        {baris.map((b) => (
          <div key={b.label} className="flex flex-col gap-1 border-t border-navy/15 py-2.5 sm:flex-row sm:gap-4">
            <dt className="shrink-0 font-semibold text-navy/70 sm:w-28">{b.label}</dt>
            <dd className={cn("min-w-0", b.mono && "font-mono text-kecil break-all")}>{b.nilai}</dd>
          </div>
        ))}
      </dl>
      {versi.catatan && (
        <div className="flex flex-col gap-1">
          <h3 className="text-isi font-bold">Catatan rilis</h3>
          <p className="text-isi leading-relaxed whitespace-pre-line text-navy/80">{versi.catatan}</p>
        </div>
      )}
      <a href={versi.apk} className={cn(TOMBOL, "w-full bg-navy text-gading outline-navy hover:bg-navy/90 sm:w-auto sm:self-start")}>
        <Download aria-hidden="true" className="size-4" />
        Unduh APK
      </a>
    </div>
  );
}

function KartuVersi() {
  const kueri = useVersiAndroid();
  return (
    <section
      aria-labelledby="judul-versi"
      aria-busy={kueri.isPending}
      className="rounded-2xl bg-krem p-4 sm:p-6"
    >
      {kueri.isPending && (
        <p id="judul-versi" className="text-isi text-navy/70">
          Memuat info versi…
        </p>
      )}
      {kueri.isError && (
        <div role="alert" className="flex flex-col items-start gap-3">
          <h2 id="judul-versi" className="text-subjudul font-bold">
            Info versi belum dapat dibaca
          </h2>
          <p className="text-isi leading-relaxed text-navy/80">
            Periksa koneksi internet Anda, lalu coba lagi. Bila tetap gagal, berkas aplikasi mungkin sedang
            diperbarui.
          </p>
          <button
            type="button"
            onClick={() => kueri.refetch()}
            disabled={kueri.isFetching}
            className={cn(TOMBOL, "border border-navy/40 text-navy outline-navy hover:bg-navy/5")}
          >
            <RotateCw aria-hidden="true" className={cn("size-4", kueri.isFetching && "animate-spin")} />
            Coba lagi
          </button>
        </div>
      )}
      {kueri.isSuccess && <RincianVersi versi={kueri.data} />}
    </section>
  );
}

function Panduan() {
  return (
    <section aria-labelledby="judul-panduan" className="flex flex-col gap-4">
      <h2 id="judul-panduan" className="text-subjudul font-bold">
        Cara memasang
      </h2>
      <p className="text-isi leading-relaxed text-navy/80">
        Aplikasi dipasang langsung dari berkas APK, bukan dari Google Play, sehingga Android dapat meminta izin
        atau menampilkan peringatan. Ikuti langkah yang muncul di ponsel Anda.
      </p>
      <ol className="flex flex-col">
        {LANGKAH_PANDUAN.map((l, i) => (
          <li key={l.judul} className="flex gap-3 border-t border-navy/15 py-4 sm:gap-4">
            <span
              aria-hidden="true"
              className="flex size-7 shrink-0 items-center justify-center rounded-full bg-navy font-mono text-kecil font-bold text-gading"
            >
              {i + 1}
            </span>
            <div className="flex min-w-0 flex-col gap-1.5">
              <h3 className="text-besar font-bold">{l.judul}</h3>
              {l.isi.map((p) => (
                <p key={p} className="text-isi leading-relaxed text-navy/80">
                  {p}
                </p>
              ))}
              {l.gambar && (
                <Image
                  src={l.gambar.src}
                  alt={l.gambar.alt}
                  width={360}
                  height={780}
                  className="mt-2 h-auto w-full max-w-[240px] rounded-xl border border-navy/15"
                />
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function HalamanUnduh() {
  return (
    <div className="flex min-h-full flex-col bg-gading text-navy">
      <header className="bg-navy text-gading">
        <div className={cn(WADAH, "flex items-center gap-2.5 py-3.5 md:py-5")}>
          <TandaTachyon ukuran={28} />
          <span className="text-besar font-extrabold sm:text-subjudul">Tachyon POS</span>
        </div>
      </header>
      <main className={cn(WADAH, "flex flex-1 flex-col gap-6 py-8 md:gap-9 md:py-14")}>
        <div className="flex flex-col gap-2 md:gap-3">
          <span className="font-mono text-mikro uppercase tracking-[0.08em] text-cokelat md:text-kecil">
            Aplikasi Android
          </span>
          <h1 className="text-judul font-bold md:text-tampilan">Unduh Tachyon POS untuk Android</h1>
          <p className="max-w-[38em] text-besar leading-relaxed text-navy/80">
            Aplikasi kasir Tachyon POS untuk ponsel dan tablet Android, dipasang langsung dari laman ini.
          </p>
        </div>
        <div className="grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:gap-12">
          <KartuVersi />
          <Panduan />
        </div>
      </main>
      <footer className="bg-krem">
        <div className={cn(WADAH, "flex flex-col gap-1 py-6 text-kecil md:flex-row md:justify-between md:text-isi")}>
          <span>Tachyon POS dikembangkan dan diterbitkan oleh C.V. TACHYON TECH LABS.</span>
          <span>© 2026 Tachyon POS. Hak cipta dilindungi.</span>
        </div>
      </footer>
    </div>
  );
}
