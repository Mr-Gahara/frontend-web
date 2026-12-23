"use client";

import type { ReactNode } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { URL_KEBIJAKAN_PRIVASI, URL_SYARAT_LAYANAN } from "@/components/kerangka-publik";

/** Tautan legal di tab baru, agar isian dan sesi di halaman ini tidak hilang. */
export function TautanLegal({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="rounded-sm font-semibold text-navy underline decoration-karamel decoration-2 underline-offset-[3px] hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-karamel"
    >
      {children}
    </a>
  );
}

/** Kotak persetujuan di /daftar, dialog pengingat, dan kartu penahan; tidak pernah tercentang dari awal (PW109). */
export function KotakPersetujuan({
  id,
  dicentang,
  onUbah,
  disabled,
}: {
  id: string;
  dicentang: boolean;
  onUbah: (nilai: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-start gap-3 text-left">
      <Checkbox
        id={id}
        checked={dicentang}
        onCheckedChange={(v) => onUbah(v === true)}
        disabled={disabled}
        className="mt-0.5 size-5 cursor-pointer border-navy/50"
      />
      <label htmlFor={id} className="cursor-pointer text-isi leading-normal text-navy">
        Saya menyetujui <TautanLegal href={URL_SYARAT_LAYANAN}>Syarat Layanan</TautanLegal> dan telah membaca{" "}
        <TautanLegal href={URL_KEBIJAKAN_PRIVASI}>Kebijakan Privasi</TautanLegal>.
      </label>
    </div>
  );
}
