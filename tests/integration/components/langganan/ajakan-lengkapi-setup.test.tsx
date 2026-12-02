import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import "@testing-library/jest-dom";
import { AjakanLengkapiSetup } from "@/features/langganan/ajakan-fitur";

const sesi = { permissions: [] as string[] };
vi.mock("@/lib/auth/useSession", () => ({ useSession: () => sesi }));

describe("Integration - AjakanLengkapiSetup (PF6a, PW43)", () => {
  beforeEach(() => {
    sesi.permissions = [];
  });

  it("pemegang izin setup gudang melihat tombol Lengkapi setup ke /setup", () => {
    sesi.permissions = ["create-location"];
    render(<AjakanLengkapiSetup fitur="wms" />);
    expect(screen.getByText("Setup Gudang belum selesai")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Lengkapi setup" })).toHaveAttribute("href", "/setup");
    expect(screen.queryByText(/Hubungi pemilik toko/)).not.toBeInTheDocument();
  });

  it("staf tanpa seluruh izin setup sesi booking diminta menghubungi pemilik, tanpa tombol", () => {
    sesi.permissions = ["create-aset", "create-tarif"];
    render(<AjakanLengkapiSetup fitur="sesi-booking" />);
    expect(screen.getByText("Setup Sesi Booking belum selesai")).toBeInTheDocument();
    expect(screen.getByText("Hubungi pemilik toko untuk melengkapi setup.")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Lengkapi setup" })).not.toBeInTheDocument();
  });
});
