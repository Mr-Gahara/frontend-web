import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { HalamanUnduh } from "@/features/unduh-android/halaman-unduh";
import {
  KOMPONEN_SYARAT,
  SYARAT_SISTEM,
  teksSyaratAndroid,
  type NilaiSyarat,
  type SyaratSistem,
} from "@/features/unduh-android/syarat-sistem";
import { SYARAT_ANDROID } from "@/features/unduh-android/versi";

vi.mock("@/features/unduh-android/hooks", () => ({
  useVersiAndroid: () => ({
    isPending: false,
    isError: false,
    isSuccess: true,
    data: { versi: "1.0.0", apk: "https://contoh.test/a.apk", tanggal: null, ukuran: null, sha256: null, catatan: null },
  }),
}));

// Isi contoh, sengaja bukan angka: angka sah hanya dari MB41.
const nilai = (tingkat: string) =>
  Object.fromEntries(KOMPONEN_SYARAT.map((k) => [k.kunci, `${k.label} ${tingkat}`])) as NilaiSyarat;
const CONTOH: SyaratSistem = { minimum: nilai("minimum"), rekomendasi: nilai("rekomendasi"), catatan: ["Catatan contoh."] };

const teks = (induk: HTMLElement, tag: string) => [...induk.querySelectorAll(tag)].map((e) => e.textContent);
const syaratInfoVersi = () => screen.getByText("Syarat", { selector: "dt" }).nextElementSibling?.textContent;

describe("Syarat sistem di /unduh (PW103)", () => {
  it("tanpa tabel MB41: bagiannya tidak tampil dan info versi memakai batas pemasangan (SS2a)", () => {
    render(<HalamanUnduh syarat={null} />);
    expect(screen.queryByText("Syarat sistem")).toBeNull();
    expect(syaratInfoVersi()).toBe(SYARAT_ANDROID);
  });

  it("bawaan laman mengikuti konstanta", () => {
    render(<HalamanUnduh />);
    expect(screen.queryAllByText("Syarat sistem")).toHaveLength(SYARAT_SISTEM ? 1 : 0);
    expect(syaratInfoVersi()).toBe(teksSyaratAndroid(SYARAT_SISTEM));
  });

  it("dengan tabel: kedua kartu memuat setiap baris, catatan tampil, dan info versi memakai Android Minimum (SS1a)", () => {
    render(<HalamanUnduh syarat={CONTOH} />);
    for (const [nama, isi] of [
      ["Minimum", CONTOH.minimum],
      ["Rekomendasi", CONTOH.rekomendasi],
    ] as const) {
      const kartu = screen.getByRole("region", { name: nama });
      expect(teks(kartu, "dt")).toEqual(KOMPONEN_SYARAT.map((k) => k.label));
      expect(teks(kartu, "dd")).toEqual(KOMPONEN_SYARAT.map((k) => isi[k.kunci]));
    }
    expect(within(screen.getByRole("list", { name: "Catatan syarat sistem" })).getByText("Catatan contoh.")).toBeTruthy();
    expect(syaratInfoVersi()).toBe("Versi Android minimum");
  });

  it("tanpa catatan: daftar catatan tidak tampil", () => {
    render(<HalamanUnduh syarat={{ ...CONTOH, catatan: [] }} />);
    expect(screen.queryByRole("list", { name: "Catatan syarat sistem" })).toBeNull();
  });
});
