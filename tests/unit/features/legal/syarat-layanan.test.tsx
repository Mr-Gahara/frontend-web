import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import "@testing-library/jest-dom";
import { KerangkaPublik } from "@/components/kerangka-publik";
import { VERSI_SYARAT } from "@/features/legal/berlaku";
import { HalamanSyaratLayanan } from "@/features/legal/halaman-syarat-layanan";
import { TEKS_SYARAT_LAYANAN } from "@/features/legal/teks-syarat-layanan";

/* Saklar versi Syarat Layanan (PW109, SY1a). */
describe("versi dan teks syarat layanan", () => {
  it("terisi bersama atau kosong bersama, agar kotak persetujuan tidak menautkan laman 404", () => {
    expect(VERSI_SYARAT === null).toBe(TEKS_SYARAT_LAYANAN === null);
  });

  it("versi 1.0 berlaku 16 Januari 2027, dengan 15 bagian berurutan", () => {
    expect(VERSI_SYARAT).toBe("2027-01-16");
    render(<HalamanSyaratLayanan versi={VERSI_SYARAT!}>{TEKS_SYARAT_LAYANAN}</HalamanSyaratLayanan>);
    screen.getByText("Versi: 1.0. Berlaku sejak: 16 Januari 2027");
    const nomor = screen.getAllByRole("heading", { level: 2 }).map((h) => parseInt(h.textContent ?? "", 10));
    expect(nomor).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
  });

  it("setiap baris tabel berisi sel sebanyak kepalanya, termasuk lokasi keempat penyedia", () => {
    render(<>{TEKS_SYARAT_LAYANAN}</>);
    const ukuran = screen.getAllByRole("table").map((t) => {
      const [kepala, ...baris] = within(t).getAllByRole("row");
      const kolom = within(kepala).getAllByRole("columnheader").length;
      for (const b of baris) expect(within(b).getAllByRole("cell")).toHaveLength(kolom);
      return [kolom, baris.length];
    });
    expect(ukuran).toEqual([
      [2, 5],
      [3, 4],
    ]);
  });

  it("cadangan foto dan logo merujuk Kebijakan Privasi, tanpa pernyataan sendiri (Ridho, 27 Desember 2026)", () => {
    const { container } = render(<>{TEKS_SYARAT_LAYANAN}</>);
    const kalimat = screen.getByText(/Cadangan foto absensi dan logo mengikuti/);
    expect(kalimat).toHaveTextContent(/Cadangan foto absensi dan logo mengikuti Kebijakan Privasi\.$/);
    expect(within(kalimat).getByRole("link", { name: "Kebijakan Privasi" })).toHaveAttribute("href", "/kebijakan-privasi");
    expect(screen.getByRole("row", { name: "Backblaze Cadangan data terenkripsi Amerika Serikat" })).toBeInTheDocument();
    expect(container).not.toHaveTextContent("tidak termasuk cadangan");
  });

  it("kaki laman publik menautkannya hanya bila versinya terisi", () => {
    render(<KerangkaPublik>isi</KerangkaPublik>);
    expect(screen.queryAllByRole("link", { name: "Syarat Layanan" })).toHaveLength(VERSI_SYARAT ? 1 : 0);
  });
});
