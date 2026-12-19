"use client";

import { useState, type ComponentProps, type ComponentType } from "react";
import { cn } from "@/lib/utils";

type PropsIsian = ComponentProps<"input">;

type PropsIsianPassword = Omit<PropsIsian, "type" | "id"> & {
  id: string;
  /**
   * Nama kolom untuk pembaca layar, mis. "password baru". Wajib bila satu
   * layar punya lebih dari satu kolom password, agar setiap tombol bernama
   * menurut kolomnya (keputusan rancangan butir 41), lewat teks `sr-only`
   * sesudah teks terlihat. Bukan `aria-label`: `getByLabel` Playwright ikut
   * mencocokkan `aria-label`, sehingga tombol "Tampilkan ulangi password"
   * bentrok dengan isian berlabel "Ulangi password". Spasinya di luar span,
   * karena spasi di dalam span terbuang dari nama di jsdom.
   */
  namaKolom?: string;
  /** Elemen isian: `input` polos (bawaan) atau `Input` shadcn. */
  komponen?: ComponentType<PropsIsian> | "input";
};

/**
 * Kolom password dengan tombol Tampilkan / Sembunyikan di kanan dalam kolom
 * (PW102, diambil dari login akun). Tombol ikut nonaktif bersama isian.
 * Status tampil tidak disimpan di luar komponen, sehingga kolom kembali
 * tersembunyi begitu form atau dialognya dilepas.
 */
export function IsianPassword({ id, namaKolom, komponen = "input", className, disabled, ...props }: PropsIsianPassword) {
  const [tampil, setTampil] = useState(false);
  const Isian = komponen;
  const teks = tampil ? "Sembunyikan" : "Tampilkan";

  return (
    <div className="relative">
      <Isian
        {...props}
        id={id}
        type={tampil ? "text" : "password"}
        disabled={disabled}
        className={cn(className, "pr-32")}
      />
      <button
        type="button"
        onClick={() => setTampil((v) => !v)}
        aria-pressed={tampil}
        aria-controls={id}
        disabled={disabled}
        className="absolute inset-y-1.5 right-1.5 cursor-pointer rounded-md bg-krem px-3 text-isi font-semibold text-navy transition-colors hover:bg-krem/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-karamel disabled:opacity-50"
      >
        {teks}
        {namaKolom && (
          <>
            {" "}
            <span className="sr-only">{namaKolom}</span>
          </>
        )}
      </button>
    </div>
  );
}
