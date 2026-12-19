import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  JEDA_PETUNJUK_MS,
  OPSI_GEOLOKASI,
  pesanGagalLokasi,
  sebabGagalLokasi,
  TEKS_MASIH_MENCARI,
  TEKS_MENCARI_LOKASI,
  useAmbilKoordinat,
} from "@/features/inventaris/ambil-koordinat";
import { LangkahLokasi } from "@/features/setup/langkah-lokasi";

/**
 * Pencarian koordinat Setup dan isian lokasi (PW101): batas waktu, pesan per
 * sebab, petunjuk sesudah 8 detik, dan callback terlambat yang diabaikan.
 */
type Sukses = (p: { coords: { latitude: number; longitude: number } }) => void;
type Gagal = (g: { code: number }) => void;

let sukses: Sukses | null;
let gagal: Gagal | null;
const getCurrentPosition = vi.fn((s: Sukses, g: Gagal, opsi?: PositionOptions) => {
  void opsi;
  sukses = s;
  gagal = g;
});
const geolocationAsli = Object.getOwnPropertyDescriptor(navigator, "geolocation");

function pasangGeolokasi(ada: boolean) {
  if (ada) {
    Object.defineProperty(navigator, "geolocation", { configurable: true, value: { getCurrentPosition } });
  } else {
    // `"geolocation" in navigator` harus false.
    delete (navigator as unknown as Record<string, unknown>).geolocation;
    Object.defineProperty(Navigator.prototype, "geolocation", { configurable: true, value: undefined });
    delete (Navigator.prototype as unknown as Record<string, unknown>).geolocation;
  }
}

beforeEach(() => {
  sukses = null;
  gagal = null;
  getCurrentPosition.mockClear();
  pasangGeolokasi(true);
});

afterEach(() => {
  vi.useRealTimers();
  delete (navigator as unknown as Record<string, unknown>).geolocation;
  if (geolocationAsli) Object.defineProperty(navigator, "geolocation", geolocationAsli);
});

describe("aturan murni", () => {
  it("kode GeolocationPositionError dipetakan ke sebabnya", () => {
    expect(sebabGagalLokasi(1)).toBe("ditolak");
    expect(sebabGagalLokasi(2)).toBe("tidak-tersedia");
    expect(sebabGagalLokasi(3)).toBe("habis-waktu");
  });

  it("pesan menyebut tombol pengulang, kecuali browser tanpa geolocation", () => {
    expect(pesanGagalLokasi("habis-waktu")).toBe(
      "Lokasi belum ditemukan dalam 15 detik. Aktifkan lokasi (GPS) perangkat, coba di luar ruangan atau dekat jendela, lalu tekan Coba lagi. Anda juga dapat mengisi koordinat secara manual.",
    );
    expect(pesanGagalLokasi("ditolak", "Deteksi Otomatis")).toContain("lalu tekan Deteksi Otomatis,");
    expect(pesanGagalLokasi("tidak-tersedia")).toContain("Lokasi perangkat tidak tersedia.");
    expect(pesanGagalLokasi("tidak-didukung")).toBe("Browser ini tidak dapat membaca lokasi. Isi koordinat secara manual.");
  });
});

describe("useAmbilKoordinat", () => {
  it("memanggil dengan batas waktu 15 detik dan akurasi tinggi, lalu mengisi koordinat", () => {
    const onPosisi = vi.fn();
    const { result } = renderHook(() => useAmbilKoordinat(onPosisi));
    act(() => result.current.ambil());
    expect(getCurrentPosition.mock.calls[0][2]).toEqual({ enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
    expect(OPSI_GEOLOKASI.timeout).toBe(15000);
    expect(result.current.status).toEqual({ tahap: "mencari", lama: false });

    act(() => sukses!({ coords: { latitude: -0.02633, longitude: 109.342503 } }));
    expect(onPosisi).toHaveBeenCalledWith("-0.02633", "109.342503");
    expect(result.current.status).toEqual({ tahap: "berhasil" });
    expect(result.current.mencari).toBe(false);
  });

  it.each([
    [1, "ditolak"],
    [2, "tidak-tersedia"],
    [3, "habis-waktu"],
  ] as const)("galat kode %i berhenti mencari dengan sebab %s tanpa mengisi koordinat", (kode, sebab) => {
    const onPosisi = vi.fn();
    const { result } = renderHook(() => useAmbilKoordinat(onPosisi));
    act(() => result.current.ambil());
    act(() => gagal!({ code: kode }));
    expect(result.current.status).toEqual({ tahap: "gagal", sebab });
    expect(onPosisi).not.toHaveBeenCalled();
  });

  it("browser tanpa geolocation langsung gagal tidak-didukung", () => {
    pasangGeolokasi(false);
    expect("geolocation" in navigator).toBe(false);
    const { result } = renderHook(() => useAmbilKoordinat(vi.fn()));
    act(() => result.current.ambil());
    expect(result.current.status).toEqual({ tahap: "gagal", sebab: "tidak-didukung" });
  });

  it("petunjuk Masih mencari muncul sesudah 8 detik, dan tidak sesudah hasil datang", () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useAmbilKoordinat(vi.fn()));
    act(() => result.current.ambil());
    act(() => vi.advanceTimersByTime(JEDA_PETUNJUK_MS - 1));
    expect(result.current.status).toEqual({ tahap: "mencari", lama: false });
    act(() => vi.advanceTimersByTime(1));
    expect(result.current.status).toEqual({ tahap: "mencari", lama: true });

    act(() => gagal!({ code: 3 }));
    act(() => result.current.ambil());
    act(() => sukses!({ coords: { latitude: 1, longitude: 2 } }));
    act(() => vi.advanceTimersByTime(JEDA_PETUNJUK_MS));
    expect(result.current.status).toEqual({ tahap: "berhasil" });
  });

  it("callback yang datang sesudah komponen dilepas tidak mengisi form", () => {
    const onPosisi = vi.fn();
    const { result, unmount } = renderHook(() => useAmbilKoordinat(onPosisi));
    act(() => result.current.ambil());
    const terlambat = sukses!;
    unmount();
    terlambat({ coords: { latitude: 1, longitude: 2 } });
    expect(onPosisi).not.toHaveBeenCalled();
  });
});

describe("tombol Ambil koordinat di Setup", () => {
  const props = {
    jenis: "outlet" as const,
    nomor: 1,
    total: 3,
    teksLanjut: "Lanjut",
    awal: { nama: "", alamat: "", latitude: "", longitude: "", radiusAbsen: "" },
    onLanjut: vi.fn(),
  };

  it("menampilkan ikon berputar dan status saat mencari, lalu Coba lagi dengan pesan sesudah gagal", () => {
    vi.useFakeTimers();
    render(<LangkahLokasi {...props} />);
    fireEvent.click(screen.getByRole("button", { name: "Ambil koordinat dari perangkat ini" }));

    const tombol = screen.getByRole("button", { name: "Mencari lokasi..." });
    expect((tombol as HTMLButtonElement).disabled).toBe(true);
    expect(tombol.getAttribute("aria-busy")).toBe("true");
    expect(tombol.querySelector("svg.animate-spin.motion-reduce\\:animate-none")).not.toBeNull();
    expect(screen.getByRole("status").textContent).toBe(TEKS_MENCARI_LOKASI);
    expect((screen.getByLabelText("Latitude") as HTMLInputElement).disabled).toBe(false);

    act(() => vi.advanceTimersByTime(JEDA_PETUNJUK_MS));
    expect(screen.getByRole("status").textContent).toContain(TEKS_MASIH_MENCARI);

    act(() => gagal!({ code: 3 }));
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.getByRole("alert").textContent).toBe(pesanGagalLokasi("habis-waktu"));
    const ulang = screen.getByRole("button", { name: "Coba lagi" });
    expect((ulang as HTMLButtonElement).disabled).toBe(false);
    expect(ulang.getAttribute("aria-busy")).toBeNull();
  });

  it("browser tanpa geolocation memberi pesan isi manual dan label tombol tetap", () => {
    pasangGeolokasi(false);
    render(<LangkahLokasi {...props} />);
    fireEvent.click(screen.getByRole("button", { name: "Ambil koordinat dari perangkat ini" }));
    expect(screen.getByRole("alert").textContent).toBe(pesanGagalLokasi("tidak-didukung"));
    expect(screen.getByRole("button", { name: "Ambil koordinat dari perangkat ini" })).toBeTruthy();
  });
});
