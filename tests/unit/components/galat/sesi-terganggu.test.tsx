import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PenahanSesiTerganggu } from "@/components/galat/sesi-terganggu";
import { pulihkanSesi } from "@/lib/auth/pemulihan-sesi";
import { akhiriSesi, tandaiKeluar, tandaiTerganggu } from "@/lib/auth/session";

vi.mock("next/navigation", () => ({ useRouter: () => ({ back: vi.fn(), push: vi.fn() }) }));
vi.mock("@/lib/auth/pemulihan-sesi", () => ({ pulihkanSesi: vi.fn() }));

describe("PenahanSesiTerganggu (PW134)", () => {
  beforeEach(() => akhiriSesi());

  it("menahan isi selama terganggu, dan menampilkannya lagi begitu statusnya pasti", () => {
    render(<PenahanSesiTerganggu>isi halaman</PenahanSesiTerganggu>);
    expect(screen.getByText("isi halaman")).toBeTruthy();
    act(() => tandaiTerganggu());
    expect(screen.queryByText("isi halaman")).toBeNull();
    expect(screen.getByRole("heading", { level: 1, name: "Server sedang terganggu" })).toBeTruthy();
    expect(screen.getByText(/tidak perlu login ulang/)).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Ke dashboard" })).toBeNull();
    act(() => tandaiKeluar());
    expect(screen.getByText("isi halaman")).toBeTruthy();
  });

  it("Coba lagi memulihkan sesi, dan tombolnya mati selama mencoba", async () => {
    let selesai = () => {};
    vi.mocked(pulihkanSesi).mockReturnValue(new Promise<void>((r) => (selesai = r)));
    tandaiTerganggu();
    render(<PenahanSesiTerganggu>isi</PenahanSesiTerganggu>);
    fireEvent.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(pulihkanSesi).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Mencoba..." })).toHaveProperty("disabled", true);
    await act(async () => selesai());
    expect(screen.getByRole("button", { name: "Coba lagi" })).toHaveProperty("disabled", false);
  });
});
