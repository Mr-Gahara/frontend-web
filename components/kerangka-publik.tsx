import type { ReactNode } from "react";
import Link from "next/link";
import { HakCipta } from "@/components/hak-cipta";
import { TandaTachyon } from "@/features/auth/tanda-tachyon";
import { VERSI_SYARAT } from "@/features/legal/berlaku";
import { cn } from "@/lib/utils";

/** Lebar isi laman publik, sama dengan /unduh (PW95). */
export const WADAH_PUBLIK = "mx-auto w-full max-w-[1280px] px-4 md:px-8 lg:px-16";

/** Alamat laman legal publik (PW87). */
export const URL_KEBIJAKAN_PRIVASI = "/kebijakan-privasi";
export const URL_HAPUS_AKUN = "/hapus-akun";
/** Ditautkan hanya bila VERSI_SYARAT terisi; selain itu lamannya 404 (PW109). */
export const URL_SYARAT_LAYANAN = "/syarat-layanan";

/**
 * Kerangka laman publik tanpa sesi: /unduh, /kebijakan-privasi, dan
 * /hapus-akun (PW87, keputusan Nizar 21 Desember 2026). Tanpa sidebar, data
 * toko, harga, plan, maupun tautan ke daftar atau langganan.
 */
export function KerangkaPublik({ children, lebarBaca = false }: { children: ReactNode; lebarBaca?: boolean }) {
  return (
    <div className="flex min-h-full flex-col bg-gading text-navy">
      <header className="bg-navy text-gading">
        <div className={cn(WADAH_PUBLIK, "flex items-center gap-2.5 py-3.5 md:py-5")}>
          <TandaTachyon ukuran={28} />
          <span className="text-besar font-extrabold sm:text-subjudul">Tachyon POS</span>
        </div>
      </header>
      <main
        className={cn(
          WADAH_PUBLIK,
          "flex flex-1 flex-col gap-6 py-8 md:gap-9 md:py-14",
          lebarBaca && "max-w-[860px]",
        )}
      >
        {children}
      </main>
      <footer className="bg-krem">
        <div className={cn(WADAH_PUBLIK, "flex flex-col gap-3 py-6 text-kecil md:text-isi")}>
          <nav aria-label="Informasi legal" className="flex flex-wrap gap-x-5 gap-y-1">
            {VERSI_SYARAT && (
              <Link href={URL_SYARAT_LAYANAN} className="font-semibold underline underline-offset-2 hover:text-navy/70">
                Syarat Layanan
              </Link>
            )}
            <Link href={URL_KEBIJAKAN_PRIVASI} className="font-semibold underline underline-offset-2 hover:text-navy/70">
              Kebijakan Privasi
            </Link>
            <Link href={URL_HAPUS_AKUN} className="font-semibold underline underline-offset-2 hover:text-navy/70">
              Hapus Akun dan Data
            </Link>
          </nav>
          <div className="flex flex-col gap-1 md:flex-row md:justify-between">
            <span>Tachyon POS dikembangkan dan diterbitkan oleh C.V. TACHYON TECH LABS.</span>
            <HakCipta />
          </div>
        </div>
      </footer>
    </div>
  );
}
