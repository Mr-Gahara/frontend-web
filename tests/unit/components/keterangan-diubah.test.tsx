import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { KeteranganDiubah } from "@/components/keterangan-diubah";
import { formatTanggal, keteranganDiubah } from "@/lib/format";

/* Keterangan pelaku perubahan PW104 (keputusan Nizar, frontend-web#47). */
const PADA = "2026-12-18T10:20:00.000Z";

describe("keteranganDiubah", () => {
  it("nama dan waktu pelaku", () => {
    expect(keteranganDiubah({ nama: "Ridho" }, PADA)).toBe(`Terakhir diubah oleh Ridho, ${formatTanggal(PADA)}`);
  });

  it("pelaku tanpa nama adalah pengguna yang sudah dihapus", () => {
    expect(keteranganDiubah({ nama: null }, PADA)).toBe(
      `Terakhir diubah oleh pengguna yang sudah dihapus, ${formatTanggal(PADA)}`,
    );
    expect(keteranganDiubah({ nama: "  " }, PADA)).toContain("pengguna yang sudah dihapus");
  });

  it("null bila pelaku atau waktu belum tercatat, tidak ada, atau tidak sah", () => {
    expect(keteranganDiubah(null, PADA)).toBeNull();
    expect(keteranganDiubah({ nama: "Ridho" }, null)).toBeNull();
    expect(keteranganDiubah(undefined, undefined)).toBeNull();
    expect(keteranganDiubah({ nama: "Ridho" }, "bukan tanggal")).toBeNull();
  });
});

describe("KeteranganDiubah", () => {
  it("menampilkan satu baris keterangan", () => {
    const { container } = render(<KeteranganDiubah oleh={{ nama: "Ridho" }} pada={PADA} />);
    expect(container.textContent).toBe(`Terakhir diubah oleh Ridho, ${formatTanggal(PADA)}`);
  });

  it("tidak menampilkan apa pun untuk data lama", () => {
    const { container } = render(<KeteranganDiubah oleh={null} pada={null} />);
    expect(container.innerHTML).toBe("");
  });
});
