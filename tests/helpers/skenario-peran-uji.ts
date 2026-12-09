import { expect, type Locator, type Page, type Request, type Response } from "@playwright/test";
import { bolehBukaRute } from "../../lib/auth/permissions";
import { dariLonceng } from "./lonceng-uji";
import type { PeranTemplate, Rekaman } from "./peran-uji";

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

/** Pola IZIN_HALAMAN terbuka bagi peran (segmen [id] diganti id contoh). */
export function boleh(peran: PeranTemplate, rute: string) {
  return bolehBukaRute(rute.replace("[id]", "abc123"), [...peran.izinDaftar]);
}

/** Tombol dan tautan yang tampil di 1280 dan 390 px dibandingkan dengan harapan per nama. */
export async function tombolPerLebar(
  page: Page,
  c: Catatan,
  rute: string,
  alamat: string,
  calon: Record<string, boolean>,
  siap: () => Promise<void>,
) {
  for (const lebar of LEBAR) {
    await aturLebar(page, lebar);
    await siap();
    const tampil = await yangTampil(page, Object.keys(calon));
    c.cekDaftar(
      rute,
      `${alamat} ${lebar} px`,
      Object.entries(calon).filter(([, v]) => v).map(([k]) => k),
      tampil,
      await c.foto(`${rute} ${alamat} ${lebar}`),
    );
  }
  await aturLebar(page, 1280);
}

/**
 * Butir menu titik tiga di 1280 dan 390 px. Pemicu berupa nama tombol yang
 * unik di laman, atau fungsi yang mengembalikan pemicu di dalam barisnya
 * (tombol "Buka menu" yang sama di setiap baris). Tanpa pemicu, butirnya kosong.
 */
export async function menuPerLebar(
  page: Page,
  c: Catatan,
  rute: string,
  alamat: string,
  pemicu: string | (() => Locator),
  harapan: string[],
  siap?: () => Promise<void>,
) {
  for (const lebar of LEBAR) {
    await aturLebar(page, lebar);
    // Penanda siap (misalnya baris contoh tampil): tanpa itu ketiadaan menu tidak bermakna.
    if (siap) await siap();
    const tombol =
      typeof pemicu === "string" ? page.getByRole("button", { name: pemicu, exact: true }).first() : pemicu();
    const ada = await tombol.isVisible();
    const butir = ada ? await butirMenu(page, tombol) : [];
    c.cekDaftar(rute, `${alamat} ${lebar} px`, harapan, butir);
  }
  await aturLebar(page, 1280);
}

/** Menunggu GET pertama laman (bukan milik lonceng) sesudah navigasi ter-commit. */
export async function bukaLaman(page: Page, url: string, pola: RegExp): Promise<Response> {
  await page.goto(url, { waitUntil: "commit" });
  return page.waitForResponse((r) => r.request().method() === "GET" && pola.test(r.url()) && !dariLonceng(r.url()));
}

/** Dialog Unduh (DialogUnduhBulan): CSV bulan bawaan, atau tanpa bulan untuk potret. */
export async function unduhBulan(page: Page, c: Catatan, rute: string, namaData: string, pola: RegExp) {
  await page.getByRole("button", { name: "Unduh", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: `Unduh ${namaData}` });
  await expect(dialog).toBeVisible();
  await dialog.getByText("CSV", { exact: true }).click();
  const t = page.waitForResponse((r) => pola.test(r.url()) && new URL(r.url()).searchParams.get("format") === "csv");
  const tBerkas = page.waitForEvent("download").catch(() => null);
  await dialog.getByRole("button", { name: "Unduh", exact: true }).click();
  const res = await t;
  const harapan = "format=csv 200 dan berkas terunduh, atau 400 batas baris ekspor dengan pesan backend di dialog";
  if (res.status() === 400) {
    // Hasil sah kedua (pemilik proyek, PW69): data uji yang menumpuk sebulan dapat
    // melewati batas ekspor backend; web harus menyampaikan pesannya di dialog.
    const pesan = ((await res.json()) as { message?: string }).message ?? "";
    const batas = /paling banyak \d+ baris/i.test(pesan);
    const tampil = batas && (await dialog.getByText(pesan, { exact: false }).waitFor({ timeout: 10_000 }).then(() => true, () => false));
    c.cek(rute, `unduh ${namaData}`, harapan, `400 "${pesan}"; pesan di dialog ${tampil ? "tampil" : "tidak tampil"}`, batas && tampil, await c.foto(`${rute} unduh batas`));
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    return;
  }
  const berkas = await tBerkas;
  const nama = berkas?.suggestedFilename() ?? "tanpa berkas";
  c.cek(rute, `unduh ${namaData}`, harapan, `${res.status()} ${nama}`, res.status() === 200 && /\.csv$/i.test(nama));
  // Sesudah berhasil, dialog menutup sendiri (kirim → simpanBerkas → selesai).
  // Langkah berikutnya menunggu tutupnya selesai: selama animasi tutup, perangkap
  // fokus Radix masih aktif dan isian di luar dialog dapat kehilangan ketikan (PW79).
  await expect(dialog).toBeHidden();
}

/** Tanda permintaan: metode, path, dan query terurut. */
export function tandaPermintaan(r: Request): string {
  const u = new URL(r.url());
  const q = [...u.searchParams.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}=${v}`).join("&");
  return `${r.method()} ${u.pathname}?${q}`;
}

/**
 * Tanda permintaan berpola `pola` yang dikirim di setiap laman oleh komponen
 * global (lonceng: sumber kesiapan, staf, dan stok; features/notifikasi/hooks.ts),
 * yang kuerinya tidak selalu dapat dibedakan lewat dariLonceng. Diambil dari
 * laman Profil, yang tidak meminta data modul sendiri; laman yang ditolak
 * hanya dinilai atas permintaan di luar tanda ini (PW71).
 */
export async function tandaGlobal(page: Page, pola: RegExp): Promise<Set<string>> {
  const hasil = new Set<string>();
  const catat = (r: Request) => {
    if (pola.test(r.url())) hasil.add(tandaPermintaan(r));
  };
  await page.goto("/dashboard/profil", { waitUntil: "commit" });
  page.on("request", catat);
  await expect(page.getByLabel(/Nama Lengkap/)).toBeVisible({ timeout: 20_000 });
  await page.waitForLoadState("networkidle");
  page.off("request", catat);
  return hasil;
}
