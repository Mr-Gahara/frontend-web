import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ReservasiNavTabs } from "@/app/dashboard/outlet/reservasi/components/reservasi-nav-tabs";
import { ROLE_TEMPLATES } from "@/lib/roleTemplates";

/* Tab reservasi mengikuti gerbang lamannya (PW135). */
const izin = vi.hoisted(() => ({ daftar: [] as string[] }));
vi.mock("@/lib/auth/useSession", () => ({ useSession: () => ({ permissions: izin.daftar }) }));
vi.mock("next/navigation", () => ({ usePathname: () => "/dashboard/outlet/reservasi/aset" }));

const MASTER = ["Aset (Meja/Unit)", "Kategori Aset", "Tarif Harga"];

function tabTampil(daftar: readonly string[]) {
  izin.daftar = [...daftar];
  render(<ReservasiNavTabs />);
  return screen.queryAllByRole("link").map((l) => l.textContent);
}

describe("tab navigasi reservasi", () => {
  it("Kasir melihat keempat tab", () => {
    expect(tabTampil(ROLE_TEMPLATES.find((t) => t.id === "kasir")!.permissions)).toEqual(["Dasbor Timeline", ...MASTER]);
  });

  it("pengelola aset tanpa read-booking tidak melihat Dasbor Timeline", () => {
    expect(tabTampil(["update-aset"])).toEqual(MASTER);
  });

  it("tanpa izin booking maupun pengelola tidak ada tab", () => {
    expect(tabTampil(ROLE_TEMPLATES.find((t) => t.id === "supervisor")!.permissions)).toEqual([]);
  });
});
