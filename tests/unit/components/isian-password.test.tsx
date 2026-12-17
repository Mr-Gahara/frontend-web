import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { IsianPassword } from "@/components/isian-password";
import { Input } from "@/components/ui/input";

/**
 * Kolom password bertombol Tampilkan / Sembunyikan (PW102): dipakai login,
 * daftar, lupa password, Ubah password Akun Toko, dan Ubah akun admin.
 */
function Kolom(props: { disabled?: boolean; namaKolom?: string; id?: string }) {
  const id = props.id ?? "sandi";
  return (
    <>
      <label htmlFor={id}>Password</label>
      <IsianPassword id={id} namaKolom={props.namaKolom} disabled={props.disabled} autoComplete="new-password" />
    </>
  );
}

describe("IsianPassword", () => {
  it("tombol mengubah type password ke text dan aria-pressed, lalu kembali", () => {
    render(<Kolom />);
    const isian = screen.getByLabelText("Password");
    expect(isian.getAttribute("type")).toBe("password");
    expect(isian.getAttribute("autocomplete")).toBe("new-password");

    const tampilkan = screen.getByRole("button", { name: "Tampilkan" });
    expect(tampilkan.getAttribute("aria-pressed")).toBe("false");
    expect(tampilkan.getAttribute("aria-controls")).toBe("sandi");
    expect(tampilkan.getAttribute("type")).toBe("button");
    fireEvent.click(tampilkan);
    expect(isian.getAttribute("type")).toBe("text");

    const sembunyikan = screen.getByRole("button", { name: "Sembunyikan" });
    expect(sembunyikan.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(sembunyikan);
    expect(isian.getAttribute("type")).toBe("password");
  });

  it("tombol ikut nonaktif bersama isian", () => {
    render(<Kolom disabled />);
    expect((screen.getByLabelText("Password") as HTMLInputElement | HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: "Tampilkan" }) as HTMLInputElement | HTMLButtonElement).disabled).toBe(true);
  });

  it("namaKolom menamai tombol per kolom tanpa mengubah teks terlihat, dan setiap kolom berdiri sendiri", () => {
    render(
      <>
        <Kolom id="baru" namaKolom="password baru" />
        <Kolom id="ulang" namaKolom="ulangi password baru" />
      </>,
    );
    const baru = screen.getByRole("button", { name: "Tampilkan password baru" });
    const ulang = screen.getByRole("button", { name: "Tampilkan ulangi password baru" });
    expect(baru.firstChild?.textContent).toBe("Tampilkan");
    expect(baru.querySelector(".sr-only")?.textContent).toBe("password baru");

    fireEvent.click(baru);
    expect(document.getElementById("baru")?.getAttribute("type")).toBe("text");
    expect(document.getElementById("ulang")?.getAttribute("type")).toBe("password");
    expect(ulang.getAttribute("aria-pressed")).toBe("false");
  });

  it("kolom dilepas lalu dipasang lagi kembali tersembunyi", () => {
    const { unmount } = render(<Kolom />);
    fireEvent.click(screen.getByRole("button", { name: "Tampilkan" }));
    unmount();
    render(<Kolom />);
    expect(screen.getByLabelText("Password").getAttribute("type")).toBe("password");
  });

  it("komponen Input shadcn menerima ref dan kelas, dengan ruang kanan untuk tombol", () => {
    const ref = createRef<HTMLInputElement>();
    render(<IsianPassword id="admin" komponen={Input} ref={ref} className="h-11" />);
    expect(ref.current?.id).toBe("admin");
    expect(ref.current?.getAttribute("data-slot")).toBe("input");
    expect(ref.current?.className).toMatch(/\bh-11\b/);
    expect(ref.current?.className).toMatch(/\bpr-32\b/);
  });
});
