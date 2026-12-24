import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/error";
import type { StatusSyarat } from "@/features/syarat-layanan/api";
import { PenahanSyarat } from "@/features/syarat-layanan/penahan-syarat";
import { lupakanTundaSyarat } from "@/features/syarat-layanan/tunda";
import { keTanggalLokal } from "@/lib/waktu";

const V = "2027-01-10";
const sesi = vi.hoisted(() => ({ role: "Owner" }));
const api = vi.hoisted(() => ({ status: vi.fn(), catatPengingat: vi.fn(), setujui: vi.fn() }));
const toast = vi.hoisted(() => ({ success: vi.fn() }));
vi.mock("sonner", () => ({ toast }));
vi.mock("@/features/legal/berlaku", () => ({ VERSI_SYARAT: "2027-01-10" }));
vi.mock("@/features/syarat-layanan/api", () => ({ syaratApi: api }));
vi.mock("@/lib/auth/useSession", () => ({
  useSession: () => ({ sudahMasuk: true, pengguna: { id: "p1", role: sesi.role } }),
}));

const status = (u: Partial<StatusSyarat> = {}): StatusSyarat => ({
  versiBerlaku: V,
  perluPersetujuan: true,
  diingatkanPada: null,
  batasPada: null,
  lewatBatas: false,
  persetujuanTerakhir: null,
  ...u,
});
const DIINGATKAN = status({ diingatkanPada: "2027-01-10T03:00:00.000Z", batasPada: "2027-01-24T03:00:00.000Z" });
const SETUJU = status({ perluPersetujuan: false });

const pasang = (pathname = "/dashboard/outlet") =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <PenahanSyarat pathname={pathname}>
        <p>isi dashboard</p>
      </PenahanSyarat>
    </QueryClientProvider>,
  );

beforeEach(() => {
  sesi.role = "Owner";
  api.status.mockResolvedValue(status());
  api.catatPengingat.mockResolvedValue(DIINGATKAN);
  api.setujui.mockResolvedValue(SETUJU);
});
afterEach(() => {
  lupakanTundaSyarat();
  vi.clearAllMocks();
});

describe("PenahanSyarat (PW109)", () => {
  it("dialog mencatat pengingat, menyebut batasnya, dan menyetujui versi yang ditampilkan", async () => {
    pasang();
    expect(await screen.findByText(/Setujui paling lambat 24 Januari 2027/)).toBeTruthy();
    expect(screen.getByText("isi dashboard")).toBeTruthy();
    const kotak = screen.getByRole("checkbox");
    const tombol = screen.getByRole("button", { name: "Setujui" });
    expect(kotak.getAttribute("aria-checked"), "tidak tercentang dari awal").toBe("false");
    expect(tombol.hasAttribute("disabled")).toBe(true);
    expect(api.setujui).not.toHaveBeenCalled();
    fireEvent.click(kotak);
    fireEvent.click(tombol);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(api.setujui.mock.calls[0][0]).toBe(V);
    await waitFor(() => expect(toast.success).toHaveBeenCalledWith("Persetujuan syarat layanan tersimpan."));
  });

  it("Nanti saja menutup dialog, juga sesudah dimuat ulang", async () => {
    const { unmount } = pasang();
    fireEvent.click(await screen.findByRole("button", { name: "Nanti saja" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    unmount();
    pasang();
    await waitFor(() => expect(api.status).toHaveBeenCalledTimes(2));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("3 hari terakhir: dialog muncul lagi esok harinya walau sudah Nanti saja, dan sekali saja di hari yang sama (SY4a)", async () => {
    const HARI = 86_400_000;
    const batasPada = new Date(Date.now() + HARI).toISOString();
    api.status.mockResolvedValue(status({ diingatkanPada: new Date(Date.now() - 13 * HARI).toISOString(), batasPada }));
    api.catatPengingat.mockResolvedValue(status({ diingatkanPada: new Date(Date.now() - 13 * HARI).toISOString(), batasPada }));
    localStorage.setItem("tachyon.syarat.ditunda", `p1|${keTanggalLokal(new Date(Date.now() - HARI))}`);
    const { unmount } = pasang();
    fireEvent.click(await screen.findByRole("button", { name: "Nanti saja" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    unmount();
    pasang();
    await waitFor(() => expect(api.status).toHaveBeenCalledTimes(2));
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("jawaban pengingat yang terlambat tidak membatalkan persetujuan yang sudah tersimpan", async () => {
    let jawabPengingat: (s: StatusSyarat) => void = () => {};
    api.catatPengingat.mockReturnValue(new Promise<StatusSyarat>((r) => (jawabPengingat = r)));
    pasang();
    fireEvent.click(await screen.findByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: "Setujui" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    jawabPengingat(DIINGATKAN);
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("sesudah 14 hari isi diganti kartu, kembali sesudah disetujui, dan galat 409 ditampilkan", async () => {
    api.status.mockResolvedValue(status({ lewatBatas: true }));
    api.setujui.mockRejectedValueOnce(
      new ApiError(409, "Syarat layanan sudah berubah. Muat ulang halaman lalu baca versi terbarunya.", [], "SYARAT_VERSI_BERUBAH"),
    );
    pasang();
    await screen.findByRole("heading", { name: "Setujui syarat layanan untuk melanjutkan" });
    expect(screen.queryByText("isi dashboard")).toBeNull();
    expect(screen.getByRole("link", { name: "menghapus akun dan toko" }).getAttribute("href")).toBe("/dashboard/outlet/pengaturan/akun");
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: "Setujui dan lanjutkan" }));
    expect((await screen.findByRole("alert")).textContent).toMatch(/Muat ulang halaman/);
    fireEvent.click(screen.getByRole("button", { name: "Setujui dan lanjutkan" }));
    expect(await screen.findByText("isi dashboard")).toBeTruthy();
  });

  it("Akun Toko tetap terbuka selama ditahan", async () => {
    api.status.mockResolvedValue(status({ lewatBatas: true }));
    pasang("/dashboard/outlet/pengaturan/akun");
    await waitFor(() => expect(api.status).toHaveBeenCalled());
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.getByText("isi dashboard")).toBeTruthy();
  });

  it("selain Owner tidak ditahan dan tidak memanggil endpoint yang pasti 403", async () => {
    sesi.role = "Kasir";
    api.status.mockResolvedValue(status({ lewatBatas: true }));
    pasang();
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.getByText("isi dashboard")).toBeTruthy();
    expect(api.status).not.toHaveBeenCalled();
  });
});
