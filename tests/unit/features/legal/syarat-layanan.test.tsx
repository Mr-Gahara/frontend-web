import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { KerangkaPublik } from "@/components/kerangka-publik";
import { tanggalBerlaku, VERSI_SYARAT } from "@/features/legal/berlaku";
import { TEKS_SYARAT_LAYANAN } from "@/features/legal/teks-syarat-layanan";

/* Saklar versi Syarat Layanan (PW109, SY1a). */
describe("versi dan teks syarat layanan", () => {
  it("terisi bersama atau kosong bersama, agar kotak persetujuan tidak menautkan laman 404", () => {
    expect(VERSI_SYARAT === null).toBe(TEKS_SYARAT_LAYANAN === null);
  });

  if (!VERSI_SYARAT) it.todo("VERSI_SYARAT dan TEKS_SYARAT_LAYANAN belum diisi: menunggu teks final Ridho (frontend-web#57)");
  else it("VERSI_SYARAT tanggal yang sah", () => expect(tanggalBerlaku(VERSI_SYARAT)).not.toBeNull());

  it("kaki laman publik menautkannya hanya bila versinya terisi", () => {
    render(<KerangkaPublik>isi</KerangkaPublik>);
    expect(screen.queryAllByRole("link", { name: "Syarat Layanan" })).toHaveLength(VERSI_SYARAT ? 1 : 0);
  });
});
