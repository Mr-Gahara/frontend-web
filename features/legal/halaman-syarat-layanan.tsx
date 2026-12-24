import type { ReactNode } from "react";
import { KerangkaPublik } from "@/components/kerangka-publik";
import { NOMOR_VERSI_SYARAT, tanggalBerlaku } from "./berlaku";
import { JudulLaman } from "./teks-legal";

/** Syarat Layanan di /syarat-layanan (PW109, frontend-web#57). */
export function HalamanSyaratLayanan({ versi, children }: { versi: string; children: ReactNode }) {
  return (
    <KerangkaPublik lebarBaca>
      <JudulLaman judul="Syarat Layanan Tachyon POS">
        <p className="text-isi font-semibold text-navy/70">
          Versi: {NOMOR_VERSI_SYARAT}. Berlaku sejak: {tanggalBerlaku(versi)}
        </p>
      </JudulLaman>
      {children}
    </KerangkaPublik>
  );
}
