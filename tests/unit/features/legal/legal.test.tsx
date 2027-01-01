import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TANGGAL_BERLAKU, tanggalBerlaku } from "@/features/legal/berlaku";
import { HalamanHapusAkun } from "@/features/legal/halaman-hapus-akun";
import { HalamanKebijakanPrivasi } from "@/features/legal/halaman-kebijakan-privasi";

/* Laman legal publik PW87 (frontend-web#14). */
describe("tanggalBerlaku", () => {
  it("menulis tanggal Indonesia dari YYYY-MM-DD, dan null bila kosong atau tidak sah", () => {
    expect(tanggalBerlaku("2027-01-05")).toBe("5 Januari 2027");
    expect(tanggalBerlaku(null)).toBeNull();
    expect(tanggalBerlaku("2027-02-30")).toBeNull();
    expect(tanggalBerlaku("5 Januari 2027")).toBeNull();
  });

  // Pengingat tanpa membuat CI merah (keputusan Nizar, frontend-web#14).
  if (!TANGGAL_BERLAKU) it.todo("TANGGAL_BERLAKU belum diisi: isi lewat PR sebelum laporan siap dirilis (frontend-web#99)");
  else it("TANGGAL_BERLAKU sah", () => expect(tanggalBerlaku()).not.toBeNull());
});

describe.each([
  ["Kebijakan Privasi", () => <HalamanKebijakanPrivasi />, "Kebijakan Privasi Tachyon POS"],
  ["Hapus Akun", () => <HalamanHapusAkun />, "Hapus Akun dan Data Tachyon POS"],
])("laman %s", (_nama, laman, judul) => {
  it("berjudul, berkaki laman legal, tanpa harga maupun tautan daftar, langganan, atau dashboard", () => {
    const { container } = render(laman());
    expect(screen.getByRole("heading", { level: 1, name: judul })).toBeTruthy();
    const kaki = within(screen.getByRole("navigation", { name: "Informasi legal" }));
    expect(kaki.getByRole("link", { name: "Kebijakan Privasi" }).getAttribute("href")).toBe("/kebijakan-privasi");
    expect(kaki.getByRole("link", { name: "Hapus Akun dan Data" }).getAttribute("href")).toBe("/hapus-akun");
    const tujuan = [...container.querySelectorAll("a")].map((a) => a.getAttribute("href") ?? "");
    expect(tujuan.filter((h) => /^\/(daftar|dashboard|setup)|langganan/.test(h))).toEqual([]);
    expect(container.textContent).not.toMatch(/Rp\s?\d|\/bulan|Basic|Advanced|\bPro\b/);
  });
});

describe("isi teks sesuai koreksi Ridho 20 Desember 2026", () => {
  it("kebijakan privasi: tanpa gaji dan kalimat risiko, dengan sumber data dan masa simpan baru", () => {
    const { container } = render(<HalamanKebijakanPrivasi />);
    const teks = container.textContent ?? "";
    expect(teks).not.toMatch(/gaji|penggajian/i);
    expect(teks).not.toContain("Tidak ada sistem yang sepenuhnya bebas risiko.");
    expect(teks).toContain("Data ini kami peroleh dari pemilik toko");
    expect(teks).toContain("ID instalasi Firebase");
    expect(teks).toContain("Transfer ke luar Indonesia.");
    expect(teks).toContain("Laporan crash disimpan Firebase Crashlytics selama 90 hari");
    expect(teks).toContain("dihapus otomatis 6 bulan sesudah tanggal pembekuan");
    expect(teks).toContain("Sesudah data dihapus atas permintaan Anda, kami memberi tahu Anda paling lambat");
    expect(teks).toContain(TANGGAL_BERLAKU ? "Berlaku sejak:" : "Berlaku sejak tanggal rilis");
    const bagian6 = screen.getByRole("heading", { level: 2, name: "6. Penyimpanan" }).closest("section");
    expect(within(bagian6 as HTMLElement).getByRole("link", { name: "Hapus Akun dan Data" }).getAttribute("href")).toBe("/hapus-akun");
  });

  it("kebijakan privasi: bagian 6 menulis data yang dihapus toko benar-benar hilang (PW119, frontend-web#83)", () => {
    const { container } = render(<HalamanKebijakanPrivasi />);
    expect(container.textContent).toContain(
      "Bila toko menghapus pelanggan, nama, nomor HP, email, dan alamatnya dihapus; transaksinya tetap tersimpan " +
        "tanpa data itu. Data pegawai yang memiliki riwayat absensi dapat tetap tersimpan sampai akun toko dihapus, " +
        "sedangkan data kerja pegawai lain ikut terhapus bersama pegawainya. Data perangkat yang dicabut atau " +
        "kedaluwarsa dikosongkan sesudah 90 hari, kecuali ID dan status pencabutannya.",
    );
    expect(container.textContent).not.toContain("tidak lagi tampil sebagai pelanggan aktif");
  });

  it("kebijakan privasi: cadangan memuat foto absensi dan logo, beserta masa simpannya (PW126, frontend-web#98)", () => {
    const { container } = render(<HalamanKebijakanPrivasi />);
    const teks = container.textContent ?? "";
    expect(teks).toContain(
      "Backblaze B2, Amerika Serikat: menyimpan cadangan terenkripsi basis data, foto absensi, dan logo.",
    );
    expect(teks).toContain(
      "Cadangan basis data tersimpan paling lama sekitar 120 hari. Cadangan foto absensi dan logo dihapus sekitar " +
        "30 hari sesudah berkas aslinya dihapus.",
    );
    expect(teks).not.toContain("tidak ikut dicadangkan");
  });

  it("kebijakan privasi: alamat CV sama dengan yang terdaftar di OSS (PW112, frontend-web#66)", () => {
    const { container } = render(<HalamanKebijakanPrivasi />);
    expect(container.textContent).toContain(
      "C.V. TACHYON TECH LABS, Jalan Pancasila, Gg. Pancasila II, No. 32B, Kelurahan Sungaibangkong, " +
        "Kecamatan Pontianak Kota, Kota Pontianak, Kalimantan Barat 78113.",
    );
    expect(container.textContent).not.toContain("Gusti Hamzah");
  });

  it("hapus akun: tanpa gaji, dengan penghapusan otomatis dan pemberitahuan 3 x 24 jam", () => {
    const { container } = render(<HalamanHapusAkun />);
    const teks = container.textContent ?? "";
    expect(teks).not.toMatch(/gaji/i);
    expect(screen.getByRole("heading", { level: 2, name: "Penghapusan otomatis" })).toBeTruthy();
    expect(teks).toContain("memberi tahu Anda paling lambat 3 x 24 jam sesudah penghapusan selesai");
  });
});
