import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TombolAplikasi } from "@/features/setup/tombol-aplikasi";

/* Tombol aplikasi di setup selesai (PW91, keputusan Nizar di frontend-web#18). */
describe("TombolAplikasi", () => {
  it("menuju laman unduhan di semua perangkat, tanpa intent Buka aplikasi", () => {
    render(<TombolAplikasi />);
    expect(screen.getByRole("link", { name: "Unduh aplikasi Android" }).getAttribute("href")).toBe("/unduh");
    expect(screen.queryByRole("link", { name: "Buka aplikasi" })).toBeNull();
  });
});
