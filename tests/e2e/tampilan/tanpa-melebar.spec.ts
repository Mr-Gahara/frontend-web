import fs from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { bacaPlanToken, bolehMenurutPlan } from "../../../lib/auth/fitur-plan";
import { ALASAN_TANPA_ADMIN, bukaDaftarAkun, kredensialAdmin, type AkunUji } from "../../helpers/admin-uji";
import { ambilIdNyata, ID_UJI } from "../../helpers/id-rute-uji";
import { AKUN_UJI, masuk, masukAkun } from "../../helpers/masuk-uji";
import { LEBAR_UJI, salahLebar, ukurLebar } from "../../helpers/tata-letak-uji";
import { BASIS, bukaDenganAuth } from "../../helpers/transfer-uji";

/*
 * Seluruh halaman tidak melebar di 390, 768, dan 1280 px (PW98, #37).
 * Pemeriksaan tampilan #30 (79 rute, 10 Desember 2026) dijalankan sekali di
 * lokal; spec ini menggantikannya agar halaman yang ditambah sesudahnya ikut
 * diperiksa. Rute diturunkan dari app/** /page.tsx, bukan daftar tulisan
 * tangan, sehingga halaman baru langsung tercakup.
 *
 * Keputusan Nizar (18 Desember 2026, komentar #37):
 * - Diukur dokumen dan wadah gulir dashboard (ukurLebar). Luberan di wadah
 *   gulir dashboard tidak menambah lebar dokumen.
 * - Rute di luar plan akun uji dilewati dan dicatat sebagai anotasi.
 * - Rute ber-[id] memakai id nyata (ambilIdNyata), selain itu ID_UJI.
 * - Satu berkas, satu test per kelompok, expect.soft per rute dan lebar.
 */

/** Rute setiap app/** /page.tsx; grup rute (nama) dan folder _privat atau @slot tidak menjadi segmen. */
function semuaRute(): string[] {
  const akar = path.resolve(process.cwd(), "app");
  const hasil: string[] = [];
  const telusuri = (dir: string, segmen: string[]) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory()) {
        if (e.name.startsWith("_") || e.name.startsWith("@")) continue;
        const grup = /^\(.+\)$/.test(e.name);
        telusuri(path.join(dir, e.name), grup ? segmen : [...segmen, e.name]);
      } else if (/^page\.(tsx|ts|jsx|js|mdx)$/.test(e.name)) {
        hasil.push("/" + segmen.join("/"));
      }
    }
  };
  telusuri(akar, []);
  return [...new Set(hasil)].sort();
}

const RUTE = semuaRute();
const diBawah = (r: string, awalan: string) => r === awalan || r.startsWith(awalan + "/");

const RUTE_ADMIN = RUTE.filter((r) => diBawah(r, "/admin"));
/** Butuh login pengguna: dashboard dan wizard setup. */
const RUTE_PENGGUNA = RUTE.filter((r) => diBawah(r, "/dashboard") || r === "/setup");
/** Butuh login akun saja, tanpa pengguna: tanpa login akun keduanya mengalihkan ke /login. */
const RUTE_AKUN: string[] = RUTE.filter((r) => r === "/login/pengguna" || r === "/lupa-pin");
const RUTE_PUBLIK = RUTE.filter(
  (r) => !RUTE_ADMIN.includes(r) && !RUTE_PENGGUNA.includes(r) && !RUTE_AKUN.includes(r),
);

/** Query yang dibutuhkan halaman agar tampil seperti dipakai, bukan keadaan kosongnya. */
const QUERY: Record<string, string> = {
  "/daftar/verifikasi": "?email=" + encodeURIComponent(AKUN_UJI.email),
};

/** Mengganti setiap segmen dinamis dengan id nyata rute itu, atau ID_UJI. */
function isiId(rute: string, idNyata: Map<string, string>): string {
  return rute.replace(/\[[^\]]+\]/g, idNyata.get(rute) ?? ID_UJI);
}

/** Payload JWT dari token "Bearer ...". */
function payloadToken(bearer: string): Record<string, unknown> {
  const bagian = bearer.replace(/^Bearer\s+/i, "").split(".")[1] ?? "";
  return JSON.parse(Buffer.from(bagian, "base64url").toString("utf8")) as Record<string, unknown>;
}

class Catatan {
  diperiksa = 0;
  dialihkan: string[] = [];
  luarPlan: string[] = [];
  idUji: string[] = [];

  tulis() {
    const a = test.info().annotations;
    a.push({ type: "rute diperiksa", description: String(this.diperiksa) });
    if (this.dialihkan.length) a.push({ type: "dialihkan", description: this.dialihkan.join(", ") });
    if (this.luarPlan.length) a.push({ type: "di luar plan akun uji", description: this.luarPlan.join(", ") });
    if (this.idUji.length) a.push({ type: "id uji", description: this.idUji.join(", ") });
  }
}

/**
 * Membuka rute di setiap LEBAR_UJI dan mencatat lebar yang salah lewat
 * expect.soft. Rute yang mengalihkan ke halaman lain tidak diukur: halaman
 * tujuannya diperiksa sebagai rutenya sendiri.
 */
async function periksaRute(page: Page, rute: string, url: string, catatan: Catatan) {
  const tujuan = new URL(url, BASIS).pathname;
  for (const l of LEBAR_UJI) {
    await page.setViewportSize({ width: l.width, height: l.height });
    await page.goto(url);
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    const kini = new URL(page.url()).pathname;
    if (kini !== tujuan) {
      catatan.dialihkan.push(`${rute} ke ${kini}`);
      return;
    }
    const ukuran = await ukurLebar(page);
    // Tanpa wadah terukur, rute dashboard lolos tanpa diperiksa.
    if (diBawah(tujuan, "/dashboard")) {
      expect.soft(ukuran.wadah.length, `${url} (${l.nama}): wadah gulir dashboard terbaca`).toBeGreaterThan(0);
    }
    const salah = salahLebar(ukuran);
    expect.soft(salah, `${url} (${l.nama} ${l.width} px)`).toEqual([]);
  }
  catatan.diperiksa++;
}

test("halaman publik dan login pengguna tidak melebar", async ({ page }) => {
  test.setTimeout(600_000);
  const catatan = new Catatan();
  for (const rute of RUTE_PUBLIK) await periksaRute(page, rute, rute + (QUERY[rute] ?? ""), catatan);
  await masukAkun(page);
  for (const rute of RUTE_AKUN) await periksaRute(page, rute, rute, catatan);
  catatan.tulis();
  expect(catatan.diperiksa, "rute publik terperiksa").toBeGreaterThan(0);
});

test("halaman dashboard dan setup tidak melebar", async ({ page }) => {
  test.setTimeout(1_800_000);
  await masuk(page);
  const token = await bukaDenganAuth(page, "/dashboard");
  const plan = bacaPlanToken(payloadToken(token()).plan);
  test.info().annotations.push({ type: "plan akun uji", description: plan });
  const idNyata = await ambilIdNyata(page, token);

  const catatan = new Catatan();
  for (const rute of RUTE_PENGGUNA) {
    if (!bolehMenurutPlan(rute, plan)) {
      catatan.luarPlan.push(rute);
      continue;
    }
    if (rute.includes("[") && !idNyata.has(rute)) catatan.idUji.push(rute);
    await periksaRute(page, rute, isiId(rute, idNyata), catatan);
  }
  catatan.tulis();
  expect(catatan.diperiksa, "rute dashboard terperiksa").toBeGreaterThan(0);
});

test("halaman panel admin tidak melebar", async ({ page }) => {
  test.skip(!kredensialAdmin(), ALASAN_TANPA_ADMIN);
  test.setTimeout(600_000);
  const akun = await bukaDaftarAkun<AkunUji>(page);
  const klien = akun.find((a) => a.role === "client");
  const idNyata = new Map<string, string>();
  for (const rute of RUTE_ADMIN.filter((r) => r.includes("["))) if (klien) idNyata.set(rute, klien.id);

  const catatan = new Catatan();
  for (const rute of RUTE_ADMIN) {
    if (rute.includes("[") && !idNyata.has(rute)) catatan.idUji.push(rute);
    await periksaRute(page, rute, isiId(rute, idNyata), catatan);
  }
  catatan.tulis();
  expect(catatan.diperiksa, "rute admin terperiksa").toBeGreaterThan(0);
});
