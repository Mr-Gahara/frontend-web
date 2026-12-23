import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, it, expect, vi } from "vitest";
import "@testing-library/jest-dom";
import type { Pemberitahuan } from "@/features/notifikasi/jenis";
import { AWALAN_KUNCI } from "@/lib/panduan";

// Delapan pemberitahuan contoh: satu penting, tiga perlu tindakan, empat info.
const DAFTAR: Pemberitahuan[] = [
  ...["p1"].map((id) => ({ id, tingkat: "penting" as const })),
  ...["t1", "t2", "t3"].map((id) => ({ id, tingkat: "tindakan" as const })),
  ...["i1", "i2", "i3", "i4"].map((id) => ({ id, tingkat: "info" as const })),
].map((p) => ({ ...p, judul: `Judul ${p.id}`, isi: `Isi ${p.id}`, tautan: [] }));

const layar = vi.hoisted(() => ({ pathname: "/dashboard/outlet/pelanggan", pemicu: null as string | null, syarat: "bebas" }));
vi.mock("next/navigation", () => ({ usePathname: () => layar.pathname }));
vi.mock("@/features/syarat-layanan/hooks", () => ({ useSyaratLayanan: () => ({ keadaan: layar.syarat }) }));
vi.mock("@/lib/auth/useSession", () => ({ useSession: () => ({ pengguna: { id: "u1" } }) }));
vi.mock("@/features/notifikasi/hooks", () => ({
  usePemberitahuan: () => ({ daftar: DAFTAR, segarkan: vi.fn() }),
  useStokProdukLonceng: () => ({ pemicu: layar.pemicu, pemberitahuan: null }),
}));

const { LoncengPemberitahuan } = await import("@/features/notifikasi/lonceng-pemberitahuan");

describe("Integration - LoncengPemberitahuan (LN19a)", () => {
  it("lima kartu teratas, Lihat semua membentangkan sisanya, dan panel yang dibuka ulang kembali ringkas", async () => {
    const user = userEvent.setup();
    render(<LoncengPemberitahuan />);
    const lonceng = screen.getByRole("button", { name: "Pemberitahuan, 8 baru" });

    await user.click(lonceng);
    let panel = screen.getByRole("dialog", { name: "Pemberitahuan" });
    expect(within(panel).getAllByRole("article").map((a) => a.getAttribute("data-pemberitahuan"))).toEqual([
      "p1", "t1", "t2", "t3", "i1",
    ]);

    await user.click(within(panel).getByRole("button", { name: "Lihat semua (3 lainnya)" }));
    expect(within(panel).getAllByRole("article")).toHaveLength(8);
    expect(within(panel).queryByRole("button", { name: /^Lihat semua/ })).toBeNull();

    await user.keyboard("{Escape}");
    await user.click(lonceng);
    panel = screen.getByRole("dialog", { name: "Pemberitahuan" });
    expect(within(panel).getAllByRole("article")).toHaveLength(5);
  });
});

describe("panel yang terbuka sendiri menunggu syarat layanan (SY2a, PW109)", () => {
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
    Object.assign(layar, { pathname: "/dashboard/outlet/pelanggan", pemicu: null, syarat: "bebas" });
  });

  it("tidak bertumpuk dengan dialog, dan terbuka sesudah dialognya selesai", () => {
    vi.useFakeTimers();
    localStorage.setItem(AWALAN_KUNCI + "dashboard.u1", "dilihat");
    Object.assign(layar, { pathname: "/dashboard/outlet", pemicu: "stok", syarat: "ingatkan" });
    const { rerender } = render(<LoncengPemberitahuan />);
    act(() => void vi.advanceTimersByTime(1000));
    expect(screen.queryByRole("dialog")).toBeNull();
    layar.syarat = "bebas";
    rerender(<LoncengPemberitahuan />);
    act(() => void vi.advanceTimersByTime(1000));
    expect(screen.getByRole("dialog", { name: "Pemberitahuan" })).toBeInTheDocument();
  });
});
