import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { inventoryApi } from "@/features/inventaris/api";
import { DialogHapusBarang } from "@/features/inventaris/dialog-hapus-barang";
import MenuAksiStok from "@/features/inventaris/menu-aksi-stok";
import { ApiError } from "@/lib/api/error";
import type { Inventory } from "@/types/inventory";

/* Hapus barang gudang yang salah dimasukkan (PW78, keputusan Nizar di frontend-web#3). */
const izin = vi.hoisted(() => ({ daftar: [] as string[] }));
vi.mock("@/lib/auth/useSession", () => ({ useSession: () => ({ permissions: izin.daftar }) }));

const barang = { id: "inv-1", stok: 0, item: { id: "b-1", nama: "Sirup Uji", satuan: "ml", tipeItem: "BAHAN_BAKU" } } as unknown as Inventory;
const PESAN_409 =
  "Stok ini tidak dapat dihapus karena sudah punya riwayat di lokasi ini: stock opname. Bila tidak dipakai lagi, biarkan stoknya 0.";

function pasangDialog() {
  const onTutup = vi.fn();
  const onTerhapus = vi.fn();
  const klien = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  const segarkan = vi.spyOn(klien, "invalidateQueries");
  render(
    <QueryClientProvider client={klien}>
      <DialogHapusBarang barang={barang} onTutup={onTutup} onTerhapus={onTerhapus} />
    </QueryClientProvider>,
  );
  return { onTutup, onTerhapus, segarkan };
}

beforeEach(() => {
  vi.restoreAllMocks();
  izin.daftar = [];
});

describe("MenuAksiStok: Hapus dari gudang", () => {
  const buka = async (onHapus?: () => void) => {
    render(<MenuAksiStok onUbahMinimum={() => {}} onSesuaikanStok={() => {}} onHapus={onHapus} />);
    const pemicu = screen.queryByRole("button", { name: "Buka menu" });
    if (pemicu) await userEvent.click(pemicu);
    return screen.queryAllByRole("menuitem").map((m) => m.textContent);
  };

  it("tampil bagi delete-inventory hanya di baris yang boleh dihapus", async () => {
    izin.daftar = ["delete-inventory", "opname-inventory"];
    expect(await buka(() => {})).toEqual(["Sesuaikan stok", "Hapus dari gudang"]);
  });

  it("tidak tampil di baris berstok (tanpa onHapus)", async () => {
    izin.daftar = ["delete-inventory", "opname-inventory"];
    expect(await buka()).toEqual(["Sesuaikan stok"]);
  });

  it("tidak tampil tanpa delete-inventory, dan menu tidak dipasang bila tidak ada aksi", async () => {
    izin.daftar = ["update-inventory-minimum"];
    expect(await buka(() => {})).toEqual(["Ubah batas minimum"]);
  });

  it("menu tidak dipasang bila baris berstok dan pengguna hanya memegang delete-inventory", async () => {
    izin.daftar = ["delete-inventory"];
    expect(await buka()).toEqual([]);
  });
});

describe("DialogHapusBarang", () => {
  it("berhasil: baris dihapus, stok dimuat ulang, dan dialog ditutup", async () => {
    const hapus = vi.spyOn(inventoryApi, "hapus").mockResolvedValue(undefined);
    const { onTutup, onTerhapus, segarkan } = pasangDialog();
    expect(screen.getByRole("alertdialog").textContent).toContain("Sirup Uji dihapus dari daftar barang gudang ini");
    fireEvent.click(screen.getByRole("button", { name: "Ya, Hapus" }));
    await waitFor(() => expect(onTutup).toHaveBeenCalledTimes(1));
    expect(hapus).toHaveBeenCalledWith("inv-1");
    expect(onTerhapus).toHaveBeenCalledTimes(1);
    expect(segarkan).toHaveBeenCalledWith({ queryKey: ["inventory"] });
  });

  it("409: alasan backend tampil di dialog, tombol hapus hilang, dialog tetap terbuka", async () => {
    vi.spyOn(inventoryApi, "hapus").mockRejectedValue(new ApiError(409, PESAN_409));
    const { onTutup, segarkan } = pasangDialog();
    fireEvent.click(screen.getByRole("button", { name: "Ya, Hapus" }));
    expect((await screen.findByRole("alert")).textContent).toBe(PESAN_409);
    expect(screen.queryByRole("button", { name: "Ya, Hapus" })).toBeNull();
    expect(screen.getByRole("button", { name: "Tutup" })).toBeTruthy();
    expect(onTutup).not.toHaveBeenCalled();
    expect(segarkan).toHaveBeenCalledWith({ queryKey: ["inventory"] });
  });

  it("galat lain: pesan tampil dan hapus dapat diulang", async () => {
    vi.spyOn(inventoryApi, "hapus").mockRejectedValue(new ApiError(500, "Server sibuk"));
    pasangDialog();
    fireEvent.click(screen.getByRole("button", { name: "Ya, Hapus" }));
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect((screen.getByRole("button", { name: "Ya, Hapus" }) as HTMLButtonElement).disabled).toBe(false);
  });
});
