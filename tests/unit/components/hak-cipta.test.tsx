import { act } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HakCipta } from "@/components/hak-cipta";
import { KerangkaPublik } from "@/components/kerangka-publik";

/* Tahun hak cipta di kaki laman publik (PW142, frontend-web#128). */
const teks = (tahun: number) => `© ${tahun} Tachyon POS. Hak cipta dilindungi.`;

describe("HakCipta", () => {
  beforeEach(() => void vi.useFakeTimers({ toFake: ["Date"] }));
  afterEach(() => void vi.useRealTimers());

  it.each([
    ["2027-01-02T10:00:00", 2027],
    ["2031-06-15T10:00:00", 2031],
    ["2020-06-15T10:00:00", 2027], // jam perangkat salah: tidak mundur
  ])("pada %s menulis %i", (kini, tahun) => {
    vi.setSystemTime(new Date(kini));
    const { container } = render(<HakCipta />);
    expect(container.textContent).toBe(teks(tahun));
  });

  it("HTML build 2027 yang dibuka tahun 2028 menjadi 2028, tanpa galat hidrasi", async () => {
    const wadah = document.createElement("div");
    vi.setSystemTime(new Date("2027-12-31T10:00:00"));
    wadah.innerHTML = renderToString(<HakCipta />);
    expect(wadah.textContent).toBe(teks(2027));

    vi.setSystemTime(new Date("2028-01-01T10:00:00"));
    const galat = vi.fn();
    const akar = await act(async () => hydrateRoot(wadah, <HakCipta />, { onRecoverableError: galat }));
    expect(wadah.textContent).toBe(teks(2028));
    expect(galat).not.toHaveBeenCalled();
    await act(async () => akar.unmount());
  });

  it("dipakai kaki KerangkaPublik", () => {
    vi.setSystemTime(new Date("2029-03-01T10:00:00"));
    render(<KerangkaPublik>isi</KerangkaPublik>);
    expect(within(screen.getByRole("contentinfo")).getByText(teks(2029))).toBeTruthy();
  });
});
