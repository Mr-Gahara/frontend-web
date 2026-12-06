import { expect, type Locator, type Page, type Response } from "@playwright/test";
import type { Rekaman } from "./peran-uji";

/*
 * Alat bersama skenario khusus per peran (PW66 dan sesudahnya): pencatat
 * hasil yang menulis setiap pemeriksaan ke rekaman, pembaca tombol dan menu
 * titik tiga, dan pengatur lebar layar 1280 dan 390 px.
 */

export const LEBAR = [1280, 390] as const;

/** Pencatat hasil: setiap pemeriksaan masuk rekaman, yang tidak cocok juga ke daftar salah. */
export class Catatan {
  readonly salah: string[] = [];
  constructor(
    private readonly page: Page,
    private readonly rekaman: Rekaman,
  ) {}

  foto(nama: string) {
    return this.rekaman.foto(this.page, nama);
  }

  cek(rute: string, alamat: string, harapan: string, hasil: string, cocok: boolean, foto = "") {
    this.rekaman.tambah({ jenis: "skenario", rute, alamat, harapan, hasil, cocok, catatan: "", foto });
    if (!cocok) this.salah.push(`${rute} (${alamat}): harapan ${harapan}; hasil ${hasil}`);
  }

  /** Daftar nama yang tampil dibandingkan dengan harapan, tanpa memedulikan urutan. */
  cekDaftar(rute: string, alamat: string, harapan: string[], hasil: string[], foto = "") {
    const urut = (x: string[]) => [...x].sort().join(", ") || "(tidak ada)";
    this.cek(rute, alamat, urut(harapan), urut(hasil), urut(harapan) === urut(hasil), foto);
  }

  /** Aksi tulis: status respons sukses (2xx) beserta keterangan bukti. */
  async cekRespons(rute: string, alamat: string, harapan: string, r: Response, bukti: { cocok: boolean; teks: string }) {
    const status = r.status();
    const body = status < 300 ? "" : (await r.text().catch(() => "")).slice(0, 200);
    const foto = await this.foto(alamat);
    this.cek(
      rute,
      alamat,
      harapan,
      `${r.request().method()} ${new URL(r.url()).pathname} ${status}${body ? " " + body : ""}; ${bukti.teks}`,
      status < 300 && bukti.cocok,
      foto,
    );
  }
}

export const tunggu = (page: Page, method: string, pola: RegExp) =>
  page.waitForResponse((r) => r.request().method() === method && pola.test(r.url()));

/** Nama kontrol yang tampil dari daftar calon (tombol maupun tautan). */
export async function yangTampil(lingkup: Page | Locator, calon: string[]): Promise<string[]> {
  const ada: string[] = [];
  for (const nama of calon) {
    const el = lingkup.getByRole("button", { name: nama, exact: true }).or(lingkup.getByRole("link", { name: nama, exact: true }));
    if (await el.first().isVisible()) ada.push(nama);
  }
  return ada;
}

/** Membuka menu titik tiga, membaca butirnya, lalu menutupnya tanpa memilih. */
export async function butirMenu(page: Page, pemicu: Locator): Promise<string[]> {
  await pemicu.click();
  const menu = page.getByRole("menu");
  await expect(menu).toBeVisible();
  const butir = (await menu.getByRole("menuitem").allInnerTexts()).map((t) => t.trim());
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
  return butir;
}

export async function aturLebar(page: Page, lebar: number) {
  await page.setViewportSize({ width: lebar, height: lebar > 768 ? 800 : 844 });
}
