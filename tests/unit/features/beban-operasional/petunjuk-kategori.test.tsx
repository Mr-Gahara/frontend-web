import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  ID_PETUNJUK_KATEGORI,
  PetunjukKategoriBeban,
  URL_BELANJA_STOK,
} from "@/features/beban-operasional/petunjuk-kategori";

describe("PetunjukKategoriBeban (BO8a, PW92)", () => {
  it("pemegang izin Belanja Stok: teks petunjuk lengkap dan tautan ke Belanja Stok", () => {
    const { container } = render(<PetunjukKategoriBeban bolehBelanjaStok />);
    const p = container.querySelector(`#${ID_PETUNJUK_KATEGORI}`);
    expect(p?.textContent).toBe(
      "Untuk biaya dan barang yang tidak dijual dan tidak dihitung stoknya (tagihan, gaji, bohlam, tisu, peralatan). Bahan untuk dijual atau dipakai resep dicatat di Belanja Stok.",
    );
    expect(screen.getByRole("link", { name: "Belanja Stok" }).getAttribute("href")).toBe(URL_BELANJA_STOK);
  });
  it("tanpa izin Belanja Stok: teks sama, tanpa tautan", () => {
    const { container } = render(<PetunjukKategoriBeban bolehBelanjaStok={false} />);
    expect(container.querySelector(`#${ID_PETUNJUK_KATEGORI}`)?.textContent).toMatch(/dicatat di Belanja Stok\.$/);
    expect(screen.queryByRole("link")).toBeNull();
  });
});
