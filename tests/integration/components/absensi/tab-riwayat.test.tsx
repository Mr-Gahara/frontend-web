import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "@testing-library/jest-dom";
import { TabRiwayatAbsensi } from "@/features/absensi/tab-riwayat";
import { ApiError } from "@/lib/api/error";
import type { AbsensiDetail } from "@/types/absensi";

const { api, sesi, roleApi } = vi.hoisted(() => ({
  roleApi: { daftar: vi.fn() },
  api: { riwayat: vi.fn(), detail: vi.fn(), koreksi: vi.fn(), manual: vi.fn(), foto: vi.fn() },
  sesi: { permissions: [] as string[], pengguna: { id: "atasan", role: "Manajer" } },
}));
vi.mock("@/features/absensi/api", () => ({ absensiApi: api }));
vi.mock("@/features/role/api", () => ({ roleApi, permissionApi: {} }));
vi.mock("@/lib/auth/useSession", () => ({ useSession: () => sesi }));
vi.mock("@/features/inventaris/hooks", () => ({
  useLokasiRuang: () => ({ lokasiId: "l1", memuat: false, gagal: false }),
}));
vi.mock("@/features/pengguna/hooks", () => ({
  useDaftarPengguna: () => ({
    data: [
      { id: "u1", nama: "Sari", status: "aktif", roleID: "r-kasir" },
      { id: "u3", nama: "Rina", status: "aktif", roleID: "r-manajer" },
      { id: "atasan", nama: "Budi", status: "aktif", roleID: "r-manajer" },
    ],
  }),
}));

const absen = (id: string, staf: { id: string; nama: string }): AbsensiDetail => ({
  id,
  penggunaID: staf,
  lokasiID: { id: "l1", nama: "Outlet Pusat" },
  statusAbsensi: "Terlambat",
  menitTerlambat: 12,
  menitPulangAwal: 0,
  waktuMasuk: "2026-12-01T01:12:00.000Z",
  waktuSelesai: "2026-12-01T10:00:00.000Z",
  durasiKerja: 8.8,
  keterangan: null,
  manual: false,
  dikoreksi: true,
  riwayatKoreksi: [
    {
      oleh: null,
      pada: "2026-12-02T01:00:00.000Z",
      alasan: "Lupa absen pulang",
      sebelum: { waktuMasuk: "2026-12-01T01:12:00.000Z", waktuSelesai: null, keterangan: null },
      sesudah: { waktuMasuk: "2026-12-01T01:12:00.000Z", waktuSelesai: "2026-12-01T10:00:00.000Z", keterangan: null },
    },
  ],
});
const SARI = absen("a1", { id: "u1", nama: "Sari" });
const BUDI = absen("a2", { id: "atasan", nama: "Budi" });
const RINA = absen("a3", { id: "u3", nama: "Rina" });
const ROLE = [
  { id: "r-kasir", namaRole: "Kasir", level: 40 },
  { id: "r-manajer", namaRole: "Manajer", level: 50 },
];

function pasang() {
  const klien = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={klien}>
      <TabRiwayatAbsensi />
    </QueryClientProvider>,
  );
  return userEvent.setup();
}
/** Tanggal "20 Des 2026" dipilih di kalender bulan yang sedang tampil. */
async function pilihTanggal(user: ReturnType<typeof userEvent.setup>, dialog: HTMLElement, label: string, hari: number) {
  await user.click(within(dialog).getByRole("button", { name: new RegExp(`^${label}, `) }));
  const kotak = (await screen.findAllByRole("gridcell")).filter((k) => k.textContent === String(hari));
  await user.click(within(kotak[0]).getByRole("button"));
}
const bukaDetail = async (user: ReturnType<typeof userEvent.setup>, nama: string) => {
  await user.click(await screen.findByRole("button", { name: new RegExp(`Detail absen ${nama}`) }));
  return screen.findByRole("dialog", { name: "Detail absen" });
};

describe("tab Riwayat absensi (PW83)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sesi.permissions = ["read-absensi", "create-absensi", "update-absensi", "read-pengguna", "read-role"];
    roleApi.daftar.mockResolvedValue(ROLE);
    api.riwayat.mockResolvedValue({ page: 1, limit: 20, hasMore: false, data: [SARI, BUDI, RINA] });
    api.detail.mockImplementation(async (id: string) => [SARI, BUDI, RINA].find((a) => a.id === id));
  });

  it("detail memuat riwayat koreksi, lalu koreksi mengirim yang berubah saja", async () => {
    api.koreksi.mockResolvedValue(SARI);
    const user = pasang();
    const detail = await bukaDetail(user, "Sari");
    expect(await within(detail).findByText("Alasan: Lupa absen pulang")).toBeInTheDocument();
    expect(within(detail).getByText(/Pulang: Belum pulang menjadi/)).toBeInTheDocument();

    await user.click(within(detail).getByRole("button", { name: "Koreksi" }));
    const dialog = await screen.findByRole("dialog", { name: "Koreksi absen" });
    const jam = within(dialog).getByRole("textbox", { name: "Jam masuk (jam)" });
    expect(jam).toHaveValue("08");
    await user.clear(within(dialog).getByRole("textbox", { name: "Jam masuk (menit)" }));
    await user.type(within(dialog).getByRole("textbox", { name: "Jam masuk (menit)" }), "00");
    await user.click(within(dialog).getByRole("button", { name: "Simpan koreksi" }));
    expect(within(dialog).getByRole("alert")).toHaveTextContent("Alasan wajib diisi.");
    expect(api.koreksi).not.toHaveBeenCalled();

    await user.type(within(dialog).getByRole("textbox", { name: "Alasan" }), "Mesin absen macet");
    await user.click(within(dialog).getByRole("button", { name: "Simpan koreksi" }));
    await waitFor(() =>
      expect(api.koreksi).toHaveBeenCalledWith("a1", {
        waktuMasuk: "2026-12-01T08:00:00+07:00",
        alasan: "Mesin absen macet",
      }),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(api.riwayat).toHaveBeenCalledTimes(2);
  });

  it("mengganti tanggal masuk ikut menggeser tanggal pulang, dan durasinya tampil", async () => {
    api.koreksi.mockResolvedValue(SARI);
    const user = pasang();
    const detail = await bukaDetail(user, "Sari");
    await user.click(await within(detail).findByRole("button", { name: "Koreksi" }));
    const dialog = await screen.findByRole("dialog", { name: "Koreksi absen" });
    expect(within(dialog).getByText("Durasi kerja: 8 jam 48 mnt")).toBeInTheDocument();
    await pilihTanggal(user, dialog, "Tanggal masuk", 3);
    expect(within(dialog).getByRole("button", { name: "Tanggal pulang, 03 Des 2026" })).toBeInTheDocument();
    expect(within(dialog).getByText("Durasi kerja: 8 jam 48 mnt")).toBeInTheDocument();
    // Tanggal pulang yang diganti sendiri tidak menggeser tanggal masuk.
    await pilihTanggal(user, dialog, "Tanggal pulang", 4);
    expect(within(dialog).getByRole("button", { name: "Tanggal masuk, 03 Des 2026" })).toBeInTheDocument();
    expect(within(dialog).getByText("Durasi kerja: 32 jam 48 mnt")).toBeInTheDocument();
  });

  it("detail yang dibuka ulang mengambil data terbaru sebelum dapat dikoreksi", async () => {
    const user = pasang();
    const terbuka = { ...SARI, waktuSelesai: null, durasiKerja: 0 };
    api.detail.mockResolvedValueOnce(terbuka);
    const detail = await bukaDetail(user, "Sari");
    expect(await within(detail).findByText("Belum pulang")).toBeInTheDocument();
    await user.click(within(detail).getByRole("button", { name: "Tutup" }));

    let jawab: (a: AbsensiDetail) => void = () => {};
    api.detail.mockImplementationOnce(() => new Promise((r) => (jawab = r)));
    const lagi = await bukaDetail(user, "Sari");
    expect(within(lagi).getByRole("button", { name: "Koreksi" })).toBeDisabled();
    jawab(SARI);
    await waitFor(() => expect(within(lagi).getByRole("button", { name: "Koreksi" })).toBeEnabled());
    await user.click(within(lagi).getByRole("button", { name: "Koreksi" }));
    const dialog = await screen.findByRole("dialog", { name: "Koreksi absen" });
    expect(within(dialog).getByRole("textbox", { name: "Jam pulang (jam)" })).toHaveValue("17");
  });

  describe("foto absen (RA2a, PW122)", () => {
    const JALUR = "/uploads/absensi/t1/2026-12/u1-masuk.webp";
    const denganFoto = { ...SARI, fotoMasuk: JALUR, fotoSelesai: JALUR.replace("masuk", "selesai") };
    beforeEach(() => {
      URL.createObjectURL = vi.fn((b: Blob) => `blob:${b.size}`);
      URL.revokeObjectURL = vi.fn();
    });

    it("foto masuk dan pulang tampil, dan dapat diperbesar", async () => {
      api.detail.mockResolvedValue(denganFoto);
      api.foto.mockImplementation(async (_id: string, jenis: string) => new Blob([jenis]));
      const user = pasang();
      const detail = await bukaDetail(user, "Sari");
      expect(await within(detail).findByRole("img", { name: /^Foto masuk Sari/ })).toHaveAttribute("src", "blob:5");
      expect(await within(detail).findByRole("img", { name: /^Foto pulang Sari/ })).toHaveAttribute("src", "blob:7");
      expect(api.foto.mock.calls).toEqual([["a1", "masuk"], ["a1", "selesai"]]);

      await user.click(within(detail).getByRole("button", { name: "Perbesar foto pulang" }));
      const besar = await screen.findByRole("dialog", { name: "Foto pulang" });
      expect(within(besar).getByRole("img")).toHaveAttribute("src", "blob:7");
      await user.keyboard("{Escape}");
      await waitFor(() => expect(screen.queryByRole("dialog", { name: "Foto pulang" })).not.toBeInTheDocument());
      expect(screen.getByRole("dialog", { name: "Detail absen" })).toBeInTheDocument();
    });

    it("tanpa foto: alasannya tampil dan backend tidak diminta", async () => {
      api.detail.mockResolvedValue({ ...SARI, manual: true, waktuSelesai: null, fotoMasuk: null, fotoSelesai: null });
      const user = pasang();
      const detail = await bukaDetail(user, "Sari");
      expect(await within(detail).findByText("Absen manual, tanpa foto")).toBeInTheDocument();
      expect(api.foto).not.toHaveBeenCalled();
    });

    it("foto yang sudah dihapus otomatis dijelaskan, bukan galat", async () => {
      api.detail.mockResolvedValue({ ...denganFoto, fotoSelesai: null });
      api.foto.mockRejectedValue(new ApiError(404, "Foto tidak ditemukan."));
      const user = pasang();
      const detail = await bukaDetail(user, "Sari");
      expect(await within(detail).findByText(/dihapus otomatis sesudah 6 bulan/)).toBeInTheDocument();
      expect(within(detail).queryByRole("alert")).not.toBeInTheDocument();
      expect(within(detail).getByRole("button", { name: "Koreksi" })).toBeEnabled();
    });

    it("penolakan izin tampil, dan Coba lagi memuat ulang fotonya", async () => {
      api.detail.mockResolvedValue({ ...denganFoto, fotoSelesai: null });
      api.foto.mockRejectedValueOnce(new ApiError(403, "Anda tidak memiliki akses."));
      const user = pasang();
      const detail = await bukaDetail(user, "Sari");
      expect(await within(detail).findByRole("alert")).toHaveTextContent("Anda tidak memiliki akses.");
      api.foto.mockResolvedValue(new Blob(["x"]));
      await user.click(within(detail).getByRole("button", { name: "Coba lagi" }));
      expect(await within(detail).findByRole("img", { name: /^Foto masuk/ })).toBeInTheDocument();
    });
  });

  it("penolakan backend tampil di dialog koreksi, isian tetap ada", async () => {
    api.koreksi.mockRejectedValue(new ApiError(400, "Waktu absen tumpang tindih dengan sesi absen lain."));
    const user = pasang();
    const detail = await bukaDetail(user, "Sari");
    await user.click(await within(detail).findByRole("button", { name: "Koreksi" }));
    const dialog = await screen.findByRole("dialog", { name: "Koreksi absen" });
    await user.type(within(dialog).getByRole("textbox", { name: /Keterangan/ }), "Lembur");
    await user.type(within(dialog).getByRole("textbox", { name: "Alasan" }), "Uji");
    await user.click(within(dialog).getByRole("button", { name: "Simpan koreksi" }));
    expect(await within(dialog).findByRole("alert")).toHaveTextContent("tumpang tindih");
    expect(within(dialog).getByRole("textbox", { name: "Alasan" })).toHaveValue("Uji");
  });

  it("absen sendiri tanpa tombol Koreksi bagi selain Owner", async () => {
    const user = pasang();
    const detail = await bukaDetail(user, "Budi");
    expect(await within(detail).findByText("Riwayat koreksi")).toBeInTheDocument();
    expect(within(detail).queryByRole("button", { name: "Koreksi" })).not.toBeInTheDocument();
  });

  it("rekan selevel tanpa tombol Koreksi dan tidak ditawarkan di absen manual (B422)", async () => {
    const user = pasang();
    const detail = await bukaDetail(user, "Rina");
    expect(await within(detail).findByText("Riwayat koreksi")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText("Absen manual").closest("button")).toBeEnabled());
    expect(within(detail).queryByRole("button", { name: "Koreksi" })).not.toBeInTheDocument();
    await user.click(within(detail).getByRole("button", { name: "Tutup" }));

    await user.click(await screen.findByRole("button", { name: "Absen manual" }));
    const dialog = await screen.findByRole("dialog", { name: "Absen manual" });
    // Klik pilihan Radix menuntut pointer capture, yang tidak ada di jsdom.
    Element.prototype.scrollIntoView ??= () => {};
    within(dialog).getByRole("combobox", { name: "Staf" }).focus();
    await user.keyboard("{Enter}");
    expect((await screen.findAllByRole("option")).map((o) => o.textContent)).toEqual(["Sari"]);
  });

  it("tanpa read-role: daftar role tidak diminta, dan penolakan 403 tampil di dialog", async () => {
    sesi.permissions = ["read-absensi", "update-absensi", "read-pengguna"];
    api.koreksi.mockRejectedValue(new ApiError(403, "Absensi pengguna dengan role setara atau lebih tinggi"));
    const user = pasang();
    const detail = await bukaDetail(user, "Rina");
    await user.click(await within(detail).findByRole("button", { name: "Koreksi" }));
    const dialog = await screen.findByRole("dialog", { name: "Koreksi absen" });
    await user.type(within(dialog).getByRole("textbox", { name: /Keterangan/ }), "Lembur");
    await user.type(within(dialog).getByRole("textbox", { name: "Alasan" }), "Uji");
    await user.click(within(dialog).getByRole("button", { name: "Simpan koreksi" }));
    expect(await within(dialog).findByRole("alert")).toHaveTextContent("role setara atau lebih tinggi");
    expect(roleApi.daftar).not.toHaveBeenCalled();
  });

  it("tanpa staf di bawahnya, tombol Absen manual hilang sesudah level terbaca", async () => {
    roleApi.daftar.mockResolvedValue(ROLE.map((r) => ({ ...r, level: 50 })));
    pasang();
    await screen.findByRole("button", { name: /Detail absen Sari/ });
    await waitFor(() => expect(screen.queryByRole("button", { name: "Absen manual" })).not.toBeInTheDocument());
  });

  it("hanya read-absensi: tanpa absen manual, koreksi, dan saringan staf", async () => {
    sesi.permissions = ["read-absensi"];
    const user = pasang();
    const detail = await bukaDetail(user, "Sari");
    await within(detail).findByText("Riwayat koreksi");
    expect(within(detail).queryByRole("button", { name: "Koreksi" })).not.toBeInTheDocument();
    await user.click(within(detail).getByRole("button", { name: "Tutup" }));
    expect(screen.queryByRole("button", { name: "Absen manual" })).not.toBeInTheDocument();
    expect(screen.queryByRole("combobox", { name: "Staf" })).not.toBeInTheDocument();
  });

  it("halaman berikutnya yang kosong tetap dapat kembali (hasMore saat halaman tepat penuh)", async () => {
    api.riwayat.mockImplementation(async (p: { page: string }) =>
      p.page === "1"
        ? { page: 1, limit: 20, hasMore: true, data: [SARI] }
        : { page: 2, limit: 20, hasMore: false, data: [] },
    );
    const user = pasang();
    await user.click(await screen.findByRole("button", { name: "Halaman berikutnya" }));
    expect(await screen.findByText("Tidak ada absen lagi")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Halaman sebelumnya" }));
    expect(await screen.findByRole("button", { name: /Detail absen Sari/ })).toBeInTheDocument();
  });

  it("absen manual menuntut staf dan jam masuk", async () => {
    const user = pasang();
    await screen.findByRole("button", { name: /Detail absen Sari/ });
    await user.click(screen.getByRole("button", { name: "Absen manual" }));
    const dialog = await screen.findByRole("dialog", { name: "Absen manual" });
    await user.click(within(dialog).getByRole("button", { name: "Simpan absen" }));
    expect(within(dialog).getByRole("alert")).toHaveTextContent("Pilih staf.");
    expect(api.manual).not.toHaveBeenCalled();
  });

  describe("absen manual hari sebelumnya", () => {
    // Contoh tinjauan PR #91: 24 Desember 18.00 WIB mencatat absen 20 Desember.
    beforeEach(() => void vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-24T11:00:00.000Z") }));
    afterEach(() => void vi.useRealTimers());

    it("tanggal pulang mengikuti tanggal masuk", async () => {
      api.manual.mockResolvedValue(SARI);
      const user = pasang();
      await screen.findByRole("button", { name: /Detail absen Sari/ });
      await user.click(screen.getByRole("button", { name: "Absen manual" }));
      const dialog = await screen.findByRole("dialog", { name: "Absen manual" });
      Element.prototype.scrollIntoView ??= () => {};
      within(dialog).getByRole("combobox", { name: "Staf" }).focus();
      await user.keyboard("{Enter}");
      (await screen.findByRole("option", { name: "Sari" })).focus();
      await user.keyboard("{Enter}");
      expect(within(dialog).getByText("Durasi kerja: -")).toBeInTheDocument();

      await pilihTanggal(user, dialog, "Tanggal masuk", 20);
      const isi = (nama: string, teks: string) => user.type(within(dialog).getByRole("textbox", { name: nama }), teks);
      await isi("Jam masuk (jam)", "08");
      await isi("Jam masuk (menit)", "00");
      await isi("Jam pulang (jam)", "17");
      await isi("Jam pulang (menit)", "00");
      await isi("Alasan", "HP rusak");
      expect(within(dialog).getByText("Durasi kerja: 9 jam")).toBeInTheDocument();
      await user.click(within(dialog).getByRole("button", { name: "Simpan absen" }));
      await waitFor(() =>
        expect(api.manual).toHaveBeenCalledWith({
          penggunaID: "u1",
          lokasiID: "l1",
          waktuMasuk: "2026-12-20T08:00:00+07:00",
          waktuSelesai: "2026-12-20T17:00:00+07:00",
          alasan: "HP rusak",
        }),
      );
    });
  });
});
