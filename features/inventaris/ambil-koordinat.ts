"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Pencarian koordinat perangkat untuk tombol Ambil koordinat di Setup dan
 * Deteksi Otomatis di isian lokasi (PW101, `frontend-web#41`). Tanpa
 * `timeout`, browser dapat menunggu GPS selamanya dan tombol tertahan di
 * "Mencari lokasi..." sampai halaman dimuat ulang. Posisi harus segar dan
 * akurat karena menjadi acuan radius absensi (Nizar, 18 Desember 2026).
 */
export const BATAS_DETIK_LOKASI = 15;
export const OPSI_GEOLOKASI: PositionOptions = {
  enableHighAccuracy: true,
  timeout: BATAS_DETIK_LOKASI * 1000,
  maximumAge: 0,
};
/** Sesudah selama ini tanpa hasil, tampilkan petunjuk "Masih mencari". */
export const JEDA_PETUNJUK_MS = 8000;

export type SebabGagalLokasi = "ditolak" | "tidak-tersedia" | "habis-waktu" | "tidak-didukung";

export type StatusLokasi =
  | { tahap: "diam" }
  | { tahap: "mencari"; lama: boolean }
  | { tahap: "berhasil" }
  | { tahap: "gagal"; sebab: SebabGagalLokasi };

/** Kode `GeolocationPositionError`: 1 ditolak, 2 tidak tersedia, 3 lewat batas waktu. */
export function sebabGagalLokasi(kode: number): SebabGagalLokasi {
  if (kode === 1) return "ditolak";
  if (kode === 3) return "habis-waktu";
  return "tidak-tersedia";
}

/**
 * Pesan per sebab. `ulang` adalah nama tombol untuk mencoba lagi: "Coba lagi"
 * di Setup, "Deteksi Otomatis" di isian lokasi.
 */
export function pesanGagalLokasi(sebab: SebabGagalLokasi, ulang = "Coba lagi"): string {
  switch (sebab) {
    case "habis-waktu":
      return `Lokasi belum ditemukan dalam ${BATAS_DETIK_LOKASI} detik. Aktifkan lokasi (GPS) perangkat, coba di luar ruangan atau dekat jendela, lalu tekan ${ulang}. Anda juga dapat mengisi koordinat secara manual.`;
    case "ditolak":
      return `Akses lokasi ditolak. Izinkan lokasi untuk situs ini di pengaturan browser, lalu tekan ${ulang}, atau isi koordinat secara manual.`;
    case "tidak-tersedia":
      return `Lokasi perangkat tidak tersedia. Pastikan lokasi (GPS) perangkat aktif, lalu tekan ${ulang}, atau isi koordinat secara manual.`;
    case "tidak-didukung":
      return "Browser ini tidak dapat membaca lokasi. Isi koordinat secara manual.";
  }
}

export const TEKS_MENCARI_LOKASI = `Mencari lokasi perangkat. Ini bisa memakan waktu hingga ${BATAS_DETIK_LOKASI} detik.`;
export const TEKS_MASIH_MENCARI =
  "Masih mencari. Pastikan lokasi (GPS) perangkat aktif; di dalam gedung, coba dekat jendela.";

function hentikanTimer(timer: { current: ReturnType<typeof setTimeout> | null }) {
  if (timer.current) clearTimeout(timer.current);
  timer.current = null;
}

/** Geolocation hanya tersedia di konteks aman (HTTPS atau localhost). */
function geolokasiTersedia(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;
  return window.isSecureContext !== false && "geolocation" in navigator && Boolean(navigator.geolocation);
}

/**
 * Callback datang sesudah komponen dilepas, atau sesudah pencarian yang lebih
 * baru dimulai, diabaikan: tidak mengisi form dan tidak mengubah state.
 */
export function useAmbilKoordinat(onPosisi: (latitude: string, longitude: string) => void) {
  const [status, setStatus] = useState<StatusLokasi>({ tahap: "diam" });
  const putaran = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const terima = useRef(onPosisi);

  useEffect(() => {
    terima.current = onPosisi;
  }, [onPosisi]);

  useEffect(() => {
    const putaranKini = putaran;
    const timerKini = timer;
    return () => {
      putaranKini.current += 1;
      hentikanTimer(timerKini);
    };
  }, []);

  const ambil = useCallback(() => {
    hentikanTimer(timer);
    const ini = ++putaran.current;
    if (!geolokasiTersedia()) {
      setStatus({ tahap: "gagal", sebab: "tidak-didukung" });
      return;
    }
    setStatus({ tahap: "mencari", lama: false });
    timer.current = setTimeout(() => {
      if (ini === putaran.current) setStatus({ tahap: "mencari", lama: true });
    }, JEDA_PETUNJUK_MS);
    navigator.geolocation.getCurrentPosition(
      (posisi) => {
        if (ini !== putaran.current) return;
        hentikanTimer(timer);
        terima.current(posisi.coords.latitude.toString(), posisi.coords.longitude.toString());
        setStatus({ tahap: "berhasil" });
      },
      (galat) => {
        if (ini !== putaran.current) return;
        hentikanTimer(timer);
        setStatus({ tahap: "gagal", sebab: sebabGagalLokasi(galat.code) });
      },
      OPSI_GEOLOKASI,
    );
  }, []);

  return { status, ambil, mencari: status.tahap === "mencari" };
}
