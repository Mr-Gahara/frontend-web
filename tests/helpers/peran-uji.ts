import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { expect, type Page, type Response } from "@playwright/test";
import { IZIN, IZIN_HALAMAN, bolehBukaRute } from "../../lib/auth/permissions";
import { ROLE_TEMPLATES } from "../../lib/roleTemplates";
import { gudangMenus, outletMenus, type MenuGroup } from "../../components/sidebar-menu";
import { ambilIdNyata, ID_UJI } from "./id-rute-uji";
import { bukaDenganAuth, type Auth } from "./transfer-uji";
import { gantiKePenggunaUji, siapkanPeranDanPengguna, type PeranUji } from "./terkunci-uji";

/*
 * Kelompok pengujian per peran template bawaan (PW64,
 * docs/referensi/peta-uji-peran.md). Setiap template diuji dengan pengguna
 * "E2E Peran <Template>" yang izin dan levelnya persis template, sehingga
 * gerbang web dan izin route backend teruji bersama. Guest, Staff, dan Kasir
 * berlokasi kerja Outlet, seperti anjuran dialog pengguna bagi peran kelola
 * stok (TR3a); Supervisor ke atas tidak dibatasi. PW75 menguji varian lokasi
 * kerja lain dengan pengguna yang sama (lokasiKerja di peranTemplate), lalu
 * memulihkan bawaan ini.
 *
 * Harapan terbuka atau ditolak dihitung dari IZIN_HALAMAN lewat bolehBukaRute,
 * ditambah aturan di luar daftar itu: ruang gudang menuntut
 * read-dashboard-gudang (layout gudang, GD4a), ruang di luar lokasi kerja
 * ditolak bagi yang tidak memegang akses-lintas-outlet (LK3a), dan Akun Toko
 * hanya bagi level Owner (OA7). Jumlahnya
 * dicocokkan dengan peta PW61, sehingga perubahan template atau IZIN_HALAMAN
 * yang belum dipetakan ikut tertangkap.
 */

export type IdTemplate = "guest" | "staff" | "kasir" | "supervisor" | "manajer" | "general-manajer";

const PIN: Record<IdTemplate, string> = {
  guest: "864301",
  staff: "864302",
  kasir: "864303",
  supervisor: "864304",
  manajer: "864305",
  "general-manajer": "864306",
};

const LOKASI_OUTLET: readonly IdTemplate[] = ["guest", "staff", "kasir"];

export type LokasiUji = "Outlet" | "Gudang" | null;

/** Lokasi kerja bawaan kelompok per peran (PW64): Outlet bagi Guest, Staff, dan Kasir. */
export const lokasiBawaan = (id: IdTemplate): LokasiUji => (LOKASI_OUTLET.includes(id) ? "Outlet" : null);

/**
 * Jumlah rute terbuka menurut peta PW61 (docs/referensi/peta-uji-peran.md,
 * Ringkasan), sesudah keputusan 6 Desember 2026: GR11a (Guest hanya
 * Penjualan, detailnya, Ringkasan Laba/Rugi, Profil, dan /dashboard) dan
 * GR12a (Kasir: sesi booking, master reservasi, membership; Supervisor ke
 * atas: membership), dan TR8a (PW67: Supervisor ke atas membuka Mesin Kasir
 * dan Laporan Tutup Kasir beserta rinciannya). GR6b (PW135) menutup Aset,
 * Tarif, dan Tipe Aset bagi Staff dan Supervisor, dan Metode Pembayaran
 * bagi Staff.
 */
export const TERBUKA_PETA: Record<IdTemplate, number> = {
  guest: 5,
  staff: 18,
  kasir: 35,
  supervisor: 57,
  manajer: 101,
  "general-manajer": 104,
};

/** Tujuan /dashboard sesudah login (GR10a): Dashboard outlet, atau laman outlet pertama bagi Guest. */
export const TUJUAN_LOGIN: Record<IdTemplate, string> = {
  guest: "/dashboard/outlet/penjualan",
  staff: "/dashboard/outlet",
  kasir: "/dashboard/outlet",
  supervisor: "/dashboard/outlet",
  manajer: "/dashboard/outlet",
  "general-manajer": "/dashboard/outlet",
};

/**
 * Rekaman hasil untuk diperiksa manual oleh pemilik proyek (permintaan
 * 6 Desember 2026): setiap pemeriksaan dicatat dengan harapan, hasil nyata,
 * dan fotonya di PERAN_HASIL (bawaan test-results/peran-hasil), satu folder
 * per template, lalu hasil.json ditulis di akhir setiap test.
 */
export const DIR_HASIL = process.env.PERAN_HASIL ?? path.join("test-results", "peran-hasil");

export interface BarisHasil {
  peran: string;
  jenis: "rute" | "tujuan-login" | "sidebar" | "lonceng" | "crud" | "aksi" | "skenario" | "api";
  rute: string;
  alamat: string;
  harapan: string;
  hasil: string;
  cocok: boolean;
  catatan: string;
  foto: string;
}

export class Rekaman {
  readonly baris: BarisHasil[] = [];
  private readonly dir: string;
  private urut = 0;

  constructor(
    readonly peran: { id: IdTemplate | "owner" | "lintas" | "api"; nama: string },
    private readonly berkas: string,
  ) {
    this.dir = path.join(DIR_HASIL, peran.id);
    mkdirSync(path.join(this.dir, "foto"), { recursive: true });
  }

  /** Foto satu halaman penuh; mengembalikan path relatif terhadap folder template. */
  async foto(page: Page, nama: string): Promise<string> {
    const awalan = this.berkas.replace(/\.json$/, "");
    const berkas = `${awalan}-${String(++this.urut).padStart(3, "0")}-${nama.replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "")}.jpg`;
    await page.screenshot({ path: path.join(this.dir, "foto", berkas), fullPage: true, type: "jpeg", quality: 60 });
    return `foto/${berkas}`;
  }

  tambah(b: Omit<BarisHasil, "peran">) {
    this.baris.push({ peran: this.peran.nama, ...b });
  }

  simpan() {
    writeFileSync(path.join(this.dir, this.berkas), JSON.stringify(this.baris, null, 2));
  }
}

export interface PeranTemplate extends PeranUji {
  id: IdTemplate;
  izinDaftar: readonly string[];
  lokasiKerja: LokasiUji;
}

/**
 * Peran uji persis template. Lokasi kerja bawaan PW64 dipastikan setiap kali
 * (Supervisor ke atas dilepas lokasinya), sehingga varian PW75 yang terputus
 * tidak terbawa ke spec lain.
 */
export function peranTemplate(id: IdTemplate, lokasiKerja: LokasiUji = lokasiBawaan(id)): PeranTemplate {
  const t = ROLE_TEMPLATES.find((x) => x.id === id);
  if (!t) throw new Error(`template ${id} tidak ada`);
  const izin = new Set(t.permissions);
  return {
    id,
    nama: `E2E Peran ${t.namaRole}`,
    pin: PIN[id],
    deskripsi: `Peran uji kelompok per peran (PW64): izin persis template ${t.namaRole}`,
    izin: (n) => izin.has(n),
    level: t.level,
    izinDaftar: t.permissions,
    lokasiKerja,
  };
}

/** Ruang lokasi kerja peran (LK3a): null bila tanpa lokasi kerja atau memegang akses-lintas-outlet. */
export function ruangKerja(peran: PeranTemplate): "outlet" | "gudang" | null {
  if (!peran.lokasiKerja || peran.izinDaftar.includes("akses-lintas-outlet")) return null;
  return peran.lokasiKerja === "Outlet" ? "outlet" : "gudang";
}

/**
 * Tujuan /dashboard sesudah login (GR10a dan LK3a): ruang lokasi kerja
 * Gudang menuju Dashboard WMS bila dashboard gudang dipegang, selain itu
 * Profil; selebihnya seperti TUJUAN_LOGIN.
 */
export function tujuanLogin(peran: PeranTemplate): string {
  if (ruangKerja(peran) !== "gudang") return TUJUAN_LOGIN[peran.id];
  return peran.izinDaftar.includes(IZIN.dashboardGudang) ? "/dashboard/gudang" : "/dashboard/profil";
}

/**
 * Menu ruang yang diharapkan di sidebar sebuah laman (PW75; pemilik proyek,
 * 9 Desember 2026): berlokasi kerja Gudang, menu gudang di laman mana pun
 * bila dashboard gudang dipegang, selain itu tanpa menu ruang; selebihnya
 * menu gudang hanya di laman gudang yang boleh dimasuki, lainnya menu outlet.
 */
export function menuDiharapkan(peran: PeranTemplate, pathname: string): "outlet" | "gudang" | null {
  const bolehGudang = harapanTerbuka(peran, "/dashboard/gudang");
  if (ruangKerja(peran) === "gudang") return bolehGudang ? "gudang" : null;
  return pathname.startsWith("/dashboard/gudang") && bolehGudang ? "gudang" : "outlet";
}

/** Seluruh rute dashboard: entri IZIN_HALAMAN, termasuk /dashboard. */
export const SEMUA_RUTE = Object.keys(IZIN_HALAMAN);

/** Rute (pola, boleh ber-[id]) yang diharapkan terbuka bagi peran itu. */
export function harapanTerbuka(peran: PeranTemplate, rute: string): boolean {
  const izin = [...peran.izinDaftar];
  if (rute === "/dashboard/outlet/pengaturan/akun") return false;
  const ruang = ruangKerja(peran);
  if (rute.startsWith("/dashboard/gudang")) {
    if (!izin.includes(IZIN.dashboardGudang) || ruang === "outlet") return false;
  }
  if (rute.startsWith("/dashboard/outlet") && ruang === "gudang") return false;
  return bolehBukaRute(rute, izin);
}

/**
 * Dari halaman yang sudah login sebagai Owner: menyiapkan peran dan pengguna
 * uji, membaca id nyata rute ber-[id] dengan token Owner, lalu berpindah ke
 * pengguna uji. Token Owner dikembalikan untuk bacaan bukti, berlaku 1 jam.
 */
export async function masukPeran(page: Page, peran: PeranTemplate): Promise<{ owner: Auth; idNyata: Map<string, string> }> {
  await siapkanPeranDanPengguna(page, peran);
  const tokenOwner = (await bukaDenganAuth(page, "/dashboard"))();
  const owner = () => tokenOwner;
  const idNyata = await ambilIdNyata(page, owner);
  await gantiKePenggunaUji(page, peran);
  return { owner, idNyata };
}

/**
 * Penolakan gerbang rute: Akses ditolak karena izin, atau pesan ruang di luar
 * lokasi kerja (LK3a, components/gerbang-rute.tsx) bagi staf berlokasi kerja.
 */
const ditolak = (page: Page) =>
  page
    .getByRole("heading", { name: "Akses ditolak" })
    .or(page.getByText("Ruang ini di luar lokasi kerja Anda.", { exact: true }));

/**
 * Membuka sebuah alamat dan mengembalikan respons API 401 dan 403 selama
 * laman dimuat. Pencatat dipasang sesudah dokumen baru ter-commit, agar
 * respons susulan laman sebelumnya tidak terhitung.
 */
async function bukaDanCatat(page: Page, alamat: string): Promise<string[]> {
  const gagal: string[] = [];
  const catat = (r: Response) => {
    if ((r.status() === 401 || r.status() === 403) && r.url().includes("/api/")) {
      gagal.push(`${r.status()} ${r.request().method()} ${new URL(r.url()).pathname.replace("/api", "")}`);
    }
  };
  await page.goto(alamat, { waitUntil: "commit" });
  page.on("response", catat);
  await page.waitForLoadState("networkidle");
  page.off("response", catat);
  return [...new Set(gagal)];
}

/**
 * Skenario umum setiap rute selain /dashboard (peta PW61): rute terbuka
 * tampil tanpa Akses ditolak dan tanpa pengalihan; rute ditolak menampilkan
 * Akses ditolak atau dialihkan ke laman yang boleh dibuka; keduanya tanpa
 * respons 401 atau 403. Setiap rute difoto dan dicatat; seluruh pelanggaran
 * dikembalikan sekaligus.
 */
export async function periksaMatriksRute(
  page: Page,
  peran: PeranTemplate,
  idNyata: Map<string, string>,
  rekaman: Rekaman,
): Promise<{ salah: string[]; terbuka: number }> {
  const salah: string[] = [];
  let terbuka = 0;
  for (const rute of SEMUA_RUTE) {
    const harap = harapanTerbuka(peran, rute);
    if (harap) terbuka++;
    if (rute === "/dashboard") continue;
    const alamat = rute.replace("[id]", idNyata.get(rute) ?? ID_UJI);
    const gagal = await bukaDanCatat(page, alamat);
    // Jangkar sebelum menilai rute yang diharapkan ditolak: gerbang dapat
    // tampil sesaat sesudah networkidle, sehingga hitungan langsung keliru
    // membaca laman sebagai terbuka (kelompok utuh PW75, foto menampilkan 403).
    if (!harap) {
      await expect
        .poll(async () => (await ditolak(page).count()) > 0 || new URL(page.url()).pathname !== alamat, { timeout: 10_000 })
        .toBe(true)
        .catch(() => undefined);
    }
    const tolak = (await ditolak(page).count()) > 0;
    const tiba = new URL(page.url()).pathname;
    const sebelum = salah.length;
    if (harap) {
      if (tolak) salah.push(`${rute}: ditolak, padahal dijanjikan template`);
      if (tiba !== alamat) salah.push(`${rute}: dialihkan ke ${tiba}`);
    } else if (!tolak && tiba === alamat) {
      salah.push(`${rute}: terbuka, padahal template tidak memegang izinnya`);
    } else if (tiba !== alamat && !harapanTerbuka(peran, polaDari(tiba))) {
      salah.push(`${rute}: dialihkan ke ${tiba}, yang juga tidak boleh dibuka`);
    }
    if (gagal.length) salah.push(`${rute}: ${gagal.join(", ")}`);
    const hasil = tolak ? `ditolak (${await ditolak(page).first().innerText()})` : tiba !== alamat ? `dialihkan ke ${tiba}` : "terbuka";
    rekaman.tambah({
      jenis: "rute",
      rute,
      alamat,
      harapan: harap
        ? "terbuka tanpa Akses ditolak, tanpa pengalihan, tanpa 401/403"
        : "Akses ditolak atau dialihkan ke laman yang boleh, tanpa 401/403",
      hasil: hasil + (gagal.length ? `; ${gagal.join(", ")}` : "; tanpa 401/403"),
      cocok: salah.length === sebelum,
      catatan: [
        rute.includes("[id]") && !idNyata.has(rute) ? "id uji yang tidak ada (data kosong)" : "",
        ...salah.slice(sebelum),
      ]
        .filter(Boolean)
        .join("; "),
      foto: await rekaman.foto(page, rute),
    });
  }
  return { salah, terbuka };
}

/** Pola IZIN_HALAMAN untuk sebuah path nyata (segmen id diganti [id]). */
function polaDari(path: string): string {
  if (path in IZIN_HALAMAN) return path;
  const bagian = path.split("/");
  const cocok = SEMUA_RUTE.find((r) => {
    const p = r.split("/");
    return p.length === bagian.length && p.every((b, i) => (b === "[id]" ? bagian[i] !== "" : b === bagian[i]));
  });
  return cocok ?? path;
}

/**
 * Menu sidebar ruang itu tampil tepat untuk rute yang boleh dibuka: item
 * tunggal menurut rutenya, item bergrup bila salah satu anaknya boleh, dan
 * anak grup menurut rutenya. Grup yang tampil dibuka dulu bila tertutup.
 * Halaman ruang itu sudah terbuka sebelum dipanggil; di HP sidebar dibuka
 * lewat tombol Toggle Sidebar. Sidebar yang sudah dibuka seluruhnya difoto.
 */
export async function periksaSidebar(
  page: Page,
  peran: PeranTemplate,
  ruang: "outlet" | "gudang" | null,
  rekaman: Rekaman,
  konteks: string = ruang ?? "tanpa menu ruang",
): Promise<string[]> {
  const menus: MenuGroup[] = ruang === "gudang" ? gudangMenus : ruang === "outlet" ? outletMenus : [];
  const lebar = page.viewportSize()?.width ?? 1280;
  const label = `${konteks} ${lebar}px`;
  if (lebar < 768) await page.getByRole("button", { name: "Toggle Sidebar" }).first().click();
  const sidebar = page.locator('[data-sidebar="sidebar"]:visible');
  await expect(sidebar.first(), `sidebar ${label}`).toBeVisible();
  const salah: string[] = [];
  const harapTampil: string[] = [];
  for (const grup of menus) {
    for (const item of grup.items) {
      const anak = item.subItems ?? [];
      const harap = anak.length ? anak.some((s) => harapanTerbuka(peran, s.href)) : harapanTerbuka(peran, item.href);
      if (harap) harapTampil.push(item.label);
      const tombol = sidebar.getByRole("button", { name: item.label, exact: true });
      const tampil = (await tombol.count()) > 0;
      if (tampil !== harap) salah.push(`${label}: menu ${item.label} ${tampil ? "tampil" : "tidak tampil"}`);
      if (!harap || !tampil || !anak.length) continue;
      if ((await tombol.getAttribute("aria-expanded")) === "false") await tombol.click();
      for (const s of anak) {
        const harapAnak = harapanTerbuka(peran, s.href);
        if (harapAnak) harapTampil.push(`${item.label} > ${s.label}`);
        const tampilAnak = (await sidebar.getByRole("link", { name: s.label, exact: true }).count()) > 0;
        if (tampilAnak !== harapAnak) {
          salah.push(`${label}: menu ${item.label} > ${s.label} ${tampilAnak ? "tampil" : "tidak tampil"}`);
        }
      }
    }
  }
  // Menu tingkat atas ruang lain tidak tampil (labelnya yang tidak ada di ruang ini).
  const milikRuang = new Set(menus.flatMap((g) => g.items.map((i) => i.label)));
  const ruangLain = [...outletMenus, ...gudangMenus]
    .filter((g) => !menus.includes(g))
    .flatMap((g) => g.items.map((i) => i.label))
    .filter((l) => !milikRuang.has(l));
  for (const l of new Set(ruangLain)) {
    if ((await sidebar.getByRole("button", { name: l, exact: true }).count()) > 0) {
      salah.push(`${label}: menu ${l} dari ruang lain tampil`);
    }
  }
  rekaman.tambah({
    jenis: "sidebar",
    rute: new URL(page.url()).pathname,
    alamat: `sidebar ${label}`,
    harapan: `menu ${ruang ?? "tanpa ruang"} tampil hanya: ${harapTampil.join(", ") || "-"}`,
    hasil: salah.length ? salah.join("; ") : "sama dengan harapan",
    cocok: salah.length === 0,
    catatan: "",
    foto: await rekaman.foto(page, `sidebar-${konteks}-${lebar}`),
  });
  if (lebar < 768) await page.keyboard.press("Escape");
  return salah;
}

/**
 * Lonceng hanya berisi pemberitahuan yang tindakannya boleh dibuka: setiap
 * tautan di panel menuju rute yang diharapkan terbuka bagi peran itu.
 */
export async function periksaLonceng(page: Page, peran: PeranTemplate, rekaman: Rekaman): Promise<string[]> {
  await page.getByRole("button", { name: /^Pemberitahuan/ }).click();
  const panel = page.getByRole("dialog", { name: "Pemberitahuan" });
  await expect(panel).toBeVisible();
  await page.waitForLoadState("networkidle");
  const href = await panel.locator("a[href]").evaluateAll((a) => a.map((x) => x.getAttribute("href") ?? ""));
  const jalur = href.map((h) => new URL(h, "http://localhost").pathname).filter((p) => p.startsWith("/dashboard"));
  const salah = jalur
    .filter((p) => !harapanTerbuka(peran, polaDari(p)))
    .map((p) => `lonceng: tautan ke ${p} tidak boleh dibuka`);
  rekaman.tambah({
    jenis: "lonceng",
    rute: new URL(page.url()).pathname,
    alamat: "panel Pemberitahuan",
    harapan: "setiap tautan pemberitahuan menuju laman yang boleh dibuka peran ini",
    hasil: `${jalur.length} tautan${jalur.length ? ": " + [...new Set(jalur)].join(", ") : ""}`,
    cocok: salah.length === 0,
    catatan: salah.join("; "),
    foto: await rekaman.foto(page, "lonceng"),
  });
  await page.keyboard.press("Escape");
  return salah;
}
