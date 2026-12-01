import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PilihanPeriode } from "@/components/filter/panel-filter";
import type { RentangTanggal } from "@/lib/filter";

/**
 * Tombol Periode cepat menyala menurut yang diklik pengguna (FL21a, PW42):
 * pada tanggal 1 Bulan ini berentang sama dengan Hari ini, dan pada
 * tanggal 7 sama dengan 7 hari.
 */
function Uji({ hariIni, awal, onUbah }: { hariIni: Date; awal: RentangTanggal; onUbah?: (r: RentangTanggal) => void }) {
  const [rentang, setRentang] = useState<RentangTanggal>(awal);
  return (
    <PilihanPeriode
      idAwalan="uji"
      hariIni={hariIni}
      rentang={rentang}
      onUbah={(r) => {
        onUbah?.(r);
        setRentang(r);
      }}
    />
  );
}

const tombol = (nama: string) => screen.getByRole("button", { name: nama });
const KOSONG: RentangTanggal = { dari: undefined, sampai: undefined };

describe("PilihanPeriode periode cepat (FL21a)", () => {
  it("tanggal 1: Bulan ini yang diklik yang menyala, bukan Hari ini", () => {
    const onUbah = vi.fn();
    render(<Uji hariIni={new Date(2026, 11, 1)} awal={KOSONG} onUbah={onUbah} />);
    fireEvent.click(tombol("Bulan ini"));
    expect(onUbah).toHaveBeenLastCalledWith({ dari: new Date(2026, 11, 1), sampai: new Date(2026, 11, 1), periodeCepat: "bulan-ini" });
    expect(tombol("Bulan ini").getAttribute("aria-pressed")).toBe("true");
    expect(tombol("Hari ini").getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(tombol("Hari ini"));
    expect(tombol("Hari ini").getAttribute("aria-pressed")).toBe("true");
    expect(tombol("Bulan ini").getAttribute("aria-pressed")).toBe("false");
  });

  it("tanggal 7: Bulan ini yang diklik yang menyala, bukan 7 hari", () => {
    render(<Uji hariIni={new Date(2026, 11, 7)} awal={KOSONG} />);
    fireEvent.click(tombol("Bulan ini"));
    expect(tombol("Bulan ini").getAttribute("aria-pressed")).toBe("true");
    expect(tombol("7 hari").getAttribute("aria-pressed")).toBe("false");
  });

  it("mengosongkan tanggal manual menghapus periode cepat yang tersimpan", () => {
    const onUbah = vi.fn();
    const hariIni = new Date(2026, 11, 1);
    render(<Uji hariIni={hariIni} awal={{ dari: hariIni, sampai: hariIni, periodeCepat: "bulan-ini" }} onUbah={onUbah} />);
    fireEvent.click(screen.getByRole("button", { name: /^Dari tanggal/ }));
    fireEvent.click(screen.getByRole("button", { name: "Kosongkan" }));
    expect(onUbah).toHaveBeenLastCalledWith({ dari: undefined, sampai: hariIni });
  });
});
