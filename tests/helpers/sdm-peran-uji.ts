import { expect, type Locator, type Page, type Request } from "@playwright/test";
import { panelDashboard } from "../../features/dashboard-outlet/izin";
import { aksiJadwal } from "../../features/jadwal/izin";
import { aksiPengguna } from "../../features/pengguna/izin";
import { aksiPolaRoster } from "../../features/pola-roster/izin";
import { aksiRole } from "../../features/role/izin";
import { aksiShift } from "../../features/shift/izin";
import { ROLE_TEMPLATES } from "../../lib/roleTemplates";
import {
  NAMA_PENGGUNA,
  NAMA_POLA,
  NAMA_SHIFT_PAGI,
  POLA_BULK_JADWAL,
  POLA_BUAT_JADWAL,
  bersihkanHari,
  bulanUji,
  idLokasiRuang,
  itemSel,
  jadwalRentang,
  keBulanUji,
  pilihShift,
  pilihTanggalKalender,
  selHari,
  siapkanFixtureJadwal,
  tanggalUji,
  type BulanUji,
  type FixtureJadwal,
  type Ruang,
} from "./jadwal-uji";
import { dariLonceng } from "./lonceng-uji";
import { isiLoginPengguna, masukUlang } from "./masuk-uji";
import { TUJUAN_LOGIN, harapanTerbuka, masukPeran, type IdTemplate, type PeranTemplate, type Rekaman } from "./peran-uji";
import { unik } from "./reservasi-uji";
import { Catatan, aturLebar, menuPerLebar, tombolPerLebar, tunggu } from "./skenario-peran-uji";
import { api, bukaDenganAuth, type Auth } from "./transfer-uji";

/*
 * Skenario khusus per peran PW71: SDM dan akses (jadwal, Generate, shift, pola
 * roster, rekap absensi, posisi, pengguna) di ruang outlet dan gudang,
 * Dashboard outlet, Profil, dan Ganti pengguna (18 rute;
 * referensi/peta-uji-peran.md, Skenario PW71). Keputusan pemilik proyek lewat
 * dialog PW71 (8 Desember 2026):
 *
 * - Peta penuh: Manajer dan GM menambah, mengubah, dan menonaktifkan shift;
 *   menambah, mengubah, dan menghapus pola roster; mengisi, mengubah, dan
 *   menghapus sel jadwal; dan Generate jadwal sampai tersimpan, lewat UI di
 *   ruang outlet dan gudang. GM juga membuat posisi dari template dan posisi
 *   kostum, mengubah izin posisi, menghapus posisi, serta menambah, mengubah,
 *   dan menghapus pengguna (outlet dan gudang). Supervisor: daftar dan
 *   kalender tanpa tombol tulis. Supervisor ke atas: rekap absensi dan Unduh.
 *   Semua template: panel Dashboard outlet sesuai panelDashboard, tanpa
 *   permintaan untuk panel yang tidak dipasang. Owner menghapus sisa data
 *   lewat API sesudahnya.
 * - Keenam template mengubah PIN-nya sendiri lewat Profil, masuk ulang dengan
 *   PIN baru, lalu mengembalikan PIN lama lewat Profil; Owner memulihkan PIN
 *   lewat API di finally. Nama, peran, dan toko diri sendiri tampil, dan Ganti
 *   pengguna kembali ke "Siapa yang bertugas?" dengan akun toko tetap masuk.
 * - Shift uji bernama unik berawalan "E2E Peran PW71" menumpuk sebagai shift
 *   nonaktif (DELETE /shift adalah soft delete).
 *
 * Jadwal memakai baris Ridho dengan shift dan pola fixture jadwal (dibuat
 * Owner lewat API bila belum ada, seperti spec jadwal), pada hari bulan uji
 * yang tidak dipakai spec jadwal lain. Harapan dihitung dari
 * features/<modul>/izin.ts dan harapanTerbuka.
 */

const O = "/dashboard/outlet";
const G = "/dashboard/gudang";
const R = {
  profil: "/dashboard/profil",
  outlet: O,
  roles: `${O}/pengaturan/roles`,
  buatRole: `${O}/pengaturan/roles/buatRole`,
  kostum: `${O}/pengaturan/roles/buatRole/kostum`,
  ubahRole: `${O}/pengaturan/roles/[id]/edit`,
  penggunaO: `${O}/pengguna`,
  jadwalO: `${O}/jadwal`,
  generateO: `${O}/jadwal/generate`,
  polaO: `${O}/pola-roster`,
  shiftO: `${O}/shift`,
  rekap: `${O}/rekap-absensi`,
  jadwalG: `${G}/jadwal`,
  generateG: `${G}/jadwal/generate`,
  shiftG: `${G}/shift`,
  polaG: `${G}/pola-roster`,
  penggunaG: `${G}/pengguna`,
} as const;

const RUANG: Record<Ruang, { jadwal: string; generate: string; shift: string; pola: string; pengguna: string }> = {
  outlet: { jadwal: R.jadwalO, generate: R.generateO, shift: R.shiftO, pola: R.polaO, pengguna: R.penggunaO },
  gudang: { jadwal: R.jadwalG, generate: R.generateG, shift: R.shiftG, pola: R.polaG, pengguna: R.penggunaG },
};

const singkat = (url: string) => url.replace("/dashboard/outlet", "O").replace("/dashboard/gudang", "G").replace("/dashboard", "D");
const AWALAN = "E2E Peran PW71";
const JUDUL_RUANG: Record<Ruang, string> = { outlet: "Outlet", gudang: "Gudang" };

/** Endpoint data laman PW71; lonceng, sidebar, dan detail pengguna sendiri tidak dihitung. */
const DATA_LAMAN = /\/api\/(role|pengguna(?=\?|$)|jadwalshift|shift|polaroster|absensi|laporan|izincuti)(\/|\?|$)/i;

/**
 * Hari bulan uji per template dan ruang: sel diisi, diubah, lalu dihapus pada
 * hari pertama; Generate dua hari berikutnya. Tidak bersinggungan dengan hari
 * spec jadwal lain (10 sampai 14, 16, 20 sampai 28), dan berbeda per ruang
 * agar jadwal ruang lain tidak menjadi "Lokasi lain" di sel yang diuji.
 */
const HARI: Partial<Record<IdTemplate, Record<Ruang, { sel: number; dari: number }>>> = {
  manajer: { outlet: { sel: 1, dari: 2 }, gudang: { sel: 4, dari: 5 } },
  "general-manajer": { outlet: { sel: 7, dari: 8 }, gudang: { sel: 15, dari: 17 } },
};

type Mentah = { id?: string; _id?: string } & Record<string, unknown>;
const idDari = (x: Mentah | null | undefined) => String(x?.id ?? x?._id ?? "");

interface Data {
  fx: Record<Ruang, FixtureJadwal>;
  lokasi: Record<Ruang, string>;
  namaToko: string;
  idPengguna: string;
  /** Posisi dari template yang dibuat GM, dihapus Owner bila tersisa. */
  roleTemplate: string[];
}

// --- Persiapan dan pembersihan Owner ---

async function daftarDari<T>(page: Page, owner: Auth, jalur: string): Promise<T[]> {
  const r = await api<T[]>(page, owner, "GET", jalur);
  expect(r.status, `GET ${jalur}: ${r.pesan}`).toBe(200);
  return Array.isArray(r.data) ? r.data : [];
}

async function siapkanData(page: Page, owner: Auth, peran: PeranTemplate): Promise<Data> {
  const fx = { outlet: await siapkanFixtureJadwal(page, owner, "outlet"), gudang: await siapkanFixtureJadwal(page, owner, "gudang") };
  const lokasi = { outlet: await idLokasiRuang(page, owner, "outlet"), gudang: await idLokasiRuang(page, owner, "gudang") };
  const lok = await daftarDari<Mentah & { tipe: string; tenantID: string }>(page, owner, "/location");
  const outlet = lok.find((l) => l.tipe === "Outlet");
  const tenant = await api<{ namaToko: string }>(page, owner, "GET", "/tenant/" + String(outlet?.tenantID));
  expect(tenant.status, "baca tenant: " + tenant.pesan).toBe(200);
  const pengguna = (await daftarDari<Mentah & { nama: string }>(page, owner, "/pengguna")).find((p) => p.nama === peran.nama);
  expect(pengguna, `pengguna uji ${peran.nama} ada`).toBeTruthy();
  await bersihkanSisa(page, owner, peran, { roleTemplate: [] } as unknown as Data, fx);
  return { fx, lokasi, namaToko: tenant.data.namaToko, idPengguna: idDari(pengguna), roleTemplate: [] };
}

async function bersihkanSisa(page: Page, owner: Auth, peran: PeranTemplate, d: Pick<Data, "roleTemplate">, fx: Record<Ruang, FixtureJadwal>) {
  const b = bulanUji();
  for (const ruang of ["outlet", "gudang"] as const) {
    const h = HARI[peran.id]?.[ruang];
    if (h) await bersihkanHari(page, owner, fx[ruang], tanggalUji(b, h.sel), tanggalUji(b, h.dari + 1));
  }
  for (const p of await daftarDari<Mentah & { nama: string }>(page, owner, "/pengguna")) {
    if (!p.nama.startsWith(AWALAN)) continue;
    const r = await api(page, owner, "DELETE", "/pengguna/" + idDari(p));
    expect.soft(r.status, `hapus pengguna uji ${p.nama}: ${r.pesan}`).toBeLessThan(300);
  }
  for (const x of await daftarDari<Mentah & { namaRole: string }>(page, owner, "/role")) {
    if (!x.namaRole.startsWith(AWALAN) && !d.roleTemplate.includes(x.namaRole)) continue;
    const r = await api(page, owner, "DELETE", "/role/" + idDari(x));
    expect.soft(r.status, `hapus posisi uji ${x.namaRole}: ${r.pesan}`).toBeLessThan(300);
  }
  for (const ruang of ["outlet", "gudang"] as const) {
    const lok = await idLokasiRuang(page, owner, ruang);
    for (const x of await daftarDari<Mentah & { namaPola: string }>(page, owner, `/polaroster?locationID=${lok}`)) {
      if (!x.namaPola.startsWith(AWALAN)) continue;
      const r = await api(page, owner, "DELETE", "/polaroster/" + idDari(x));
      expect.soft(r.status, `hapus pola uji ${x.namaPola}: ${r.pesan}`).toBeLessThan(300);
    }
    // Shift uji yang masih aktif (run yang berhenti di tengah) dinonaktifkan; yang nonaktif menumpuk (dialog PW71).
    for (const x of await daftarDari<Mentah & { namaShift: string }>(page, owner, `/shift?status=Aktif&locationID=${lok}`)) {
      if (!x.namaShift.startsWith(AWALAN)) continue;
      const r = await api(page, owner, "DELETE", "/shift/" + idDari(x));
      expect.soft(r.status, `nonaktifkan shift uji ${x.namaShift}: ${r.pesan}`).toBeLessThan(300);
    }
  }
}

// --- Rute ditolak ---

const ditolak = (page: Page) =>
  page.getByRole("heading", { name: "Akses ditolak" }).or(page.getByText("Ruang ini di luar lokasi kerja Anda.", { exact: true }));

/** Tanda permintaan: metode, path, dan query terurut. */
function tanda(r: Request): string {
  const u = new URL(r.url());
  const q = [...u.searchParams.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}=${v}`).join("&");
  return `${r.method()} ${u.pathname}?${q}`;
}

/**
 * Permintaan data SDM yang dikirim lonceng di setiap laman (sumber kesiapan
 * dan staf, features/notifikasi/hooks.ts: pengguna, shift, pola roster,
 * jadwal, monitoring absensi, posisi). Kuerinya tidak dapat dibedakan lewat
 * dariLonceng, sehingga tandanya diambil dari laman Profil, yang tidak
 * meminta data SDM sendiri; laman yang ditolak hanya dinilai atas permintaan
 * di luar tanda ini.
 */
async function tandaGlobal(page: Page): Promise<Set<string>> {
  const hasil = new Set<string>();
  const catat = (r: Request) => {
    if (DATA_LAMAN.test(r.url())) hasil.add(tanda(r));
  };
  await page.goto(R.profil, { waitUntil: "commit" });
  page.on("request", catat);
  await expect(page.getByLabel(/Nama Lengkap/)).toBeVisible({ timeout: 20_000 });
  await page.waitForLoadState("networkidle");
  page.off("request", catat);
  return hasil;
}

async function ujiDitolak(page: Page, peran: PeranTemplate, rute: string, idNyata: Map<string, string>, global: Set<string>, c: Catatan) {
  const alamat = rute.replace("[id]", idNyata.get(rute) ?? "000000000000000000000000");
  const diminta: string[] = [];
  const catat = (r: Request) => {
    if (DATA_LAMAN.test(r.url()) && !dariLonceng(r.url()) && !global.has(tanda(r))) diminta.push(`${r.method()} ${new URL(r.url()).pathname}`);
  };
  await page.goto(alamat, { waitUntil: "commit" });
  page.on("request", catat);
  await expect(async () => {
    const keluar = !new URL(page.url()).pathname.startsWith(rute.replace(/\/\[id\].*$/, ""));
    expect(keluar || (await ditolak(page).first().isVisible())).toBe(true);
  }).toPass({ timeout: 20_000 });
  await page.waitForLoadState("networkidle");
  page.off("request", catat);
  const tiba = new URL(page.url()).pathname;
  const tolak = (await ditolak(page).first().isVisible()) ? await ditolak(page).first().innerText() : `dialihkan ke ${tiba}`;
  c.cek(
    singkat(rute),
    `dibuka ${peran.nama}`,
    "ditolak atau dialihkan, tanpa permintaan data laman",
    `${tolak}; ${diminta.length ? "meminta " + [...new Set(diminta)].join(", ") : "tanpa permintaan data"}`,
    diminta.length === 0,
    await c.foto(`${singkat(rute)} ditolak`),
  );
}

// --- Tujuan sesudah login dan Dashboard outlet ---

async function ujiTujuan(page: Page, peran: PeranTemplate, c: Catatan) {
  await page.goto("/dashboard");
  await page.waitForURL((u) => u.pathname !== "/dashboard");
  const tiba = new URL(page.url()).pathname;
  c.cek("D", "tujuan /dashboard", `dialihkan ke ${TUJUAN_LOGIN[peran.id]}`, `dialihkan ke ${tiba}`, tiba === TUJUAN_LOGIN[peran.id]);
}

async function ujiDashboard(page: Page, peran: PeranTemplate, c: Catatan) {
  const p = panelDashboard(peran.izinDaftar);
  const minta = { laporan: 0, transaksi: 0, staf: 0, izinCuti: 0, venue: 0 };
  const tolak: string[] = [];
  const catat = (r: Request) => {
    const u = r.url();
    if (r.method() !== "GET") return;
    const path = new URL(u).pathname;
    if (path === "/api/sesibooking") {
      // Booking hari ini panel venue dan lonceng berkunci sama: satu permintaan.
      minta.venue++;
      return;
    }
    if (dariLonceng(u)) return;
    if (path === "/api/laporan/laba-rugi") minta.laporan++;
    else if (path === "/api/penjualan") minta.transaksi++;
    else if (path === "/api/absensi/monitoring") minta.staf++;
    else if (path === "/api/izincuti") minta.izinCuti++;
  };
  page.on("request", catat);
  const catatTolak = (r: import("@playwright/test").Response) => {
    if ([401, 403].includes(r.status()) && r.url().includes("/api/")) tolak.push(`${r.status()} ${new URL(r.url()).pathname}`);
  };
  page.on("response", catatTolak);
  await page.goto(R.outlet);
  await expect(page.getByRole("heading", { name: "Dashboard Outlet" })).toBeAttached({ timeout: 20_000 });
  await page.waitForLoadState("networkidle");
  page.off("request", catat);
  page.off("response", catatTolak);
  const region = (nama: string) => page.getByRole("region", { name: nama, exact: true });
  const harapan: [string, boolean][] = [
    ["Omzet Hari Ini", p.laporan],
    ["Transaksi Hari Ini", p.transaksi],
    ["Laba Bersih (Kemarin)", p.laporan],
    ["HPP (Kemarin)", p.laporan],
    ["Pendapatan Bulan Ini", p.laporan],
    ["Status Venue", true],
    ["Status Staf", p.staf],
  ];
  const tampil: string[] = [];
  for (const [nama] of harapan) if (await region(nama).isVisible()) tampil.push(nama);
  c.cekDaftar("O", "panel yang tampil", harapan.filter(([, v]) => v).map(([k]) => k), tampil, await c.foto("O panel"));
  const salahMinta = (Object.entries({ laporan: p.laporan, transaksi: p.transaksi, staf: p.staf, izinCuti: p.izinCuti, venue: p.rincianVenue }) as [
    keyof typeof minta,
    boolean,
  ][])
    .filter(([k, boleh]) => (minta[k] > 0) !== boleh)
    .map(([k, boleh]) => `${k} ${boleh ? "tidak diminta" : `diminta ${minta[k]} kali`}`);
  c.cek("O", "permintaan per panel", "hanya panel yang dipasang meminta data", salahMinta.join("; ") || "sesuai", salahMinta.length === 0);
  c.cek("O", "tanpa 401 dan 403", "tidak ada", tolak.join(", ") || "tidak ada", tolak.length === 0);
}

// --- Posisi & Akses ---

// Kartu posisi: div terdalam yang memuat nama dan penghitung "n / m Akses"
// sekaligus (kepala kartu beserta tombolnya). Deskripsi juga dapat memuat
// kata "Akses" (template Guest), sehingga penandanya penghitung, bukan kata itu.
const kartuRole = (page: Page, nama: string): Locator =>
  page
    .locator("div")
    .filter({ has: page.getByText(nama, { exact: true }) })
    .filter({ has: page.getByText(/^\d+ \/ \d+ Akses$/) })
    .last();

async function bacaRole(page: Page, owner: Auth, nama: string) {
  return (await daftarDari<Mentah & { namaRole: string; permissions: unknown[]; level: number }>(page, owner, "/role")).find(
    (r) => r.namaRole === nama,
  );
}

const namaIzin = (p: unknown) => (typeof p === "object" && p ? String((p as { nama?: string }).nama ?? "") : String(p));

async function ujiRoles(page: Page, peran: PeranTemplate, owner: Auth, d: Data, c: Catatan) {
  const aksi = aksiRole(peran.izinDaftar);
  const rute = singkat(R.roles);
  await page.goto(R.roles, { waitUntil: "commit" });
  const res = await page.waitForResponse((r) => r.request().method() === "GET" && /\/api\/role(\?|$)/i.test(r.url()));
  c.cek(rute, "daftar", "GET 200", String(res.status()), res.status() === 200);
  await tombolPerLebar(page, c, rute, "tombol kepala", { "Tambah Posisi": aksi.tambah }, async () => {
    await expect(kartuRole(page, peran.nama)).toBeVisible({ timeout: 20_000 });
  });
  // Posisi berlevel lebih rendah (E2E Peran Guest) dan setara (posisi peran sendiri).
  const bawah = kartuRole(page, "E2E Peran Guest");
  const setara = kartuRole(page, peran.nama);
  for (const [label, kartu, aktif] of [
    ["posisi lebih rendah", bawah, true],
    ["posisi sendiri (setara)", setara, false],
  ] as const) {
    const harapan = [...(aksi.ubah ? ["Edit"] : []), ...(aksi.hapus ? ["Hapus"] : [])];
    const tampil: string[] = [];
    const salahAktif: string[] = [];
    for (const nama of ["Edit", "Hapus"]) {
      const b = kartu.getByRole("button", { name: nama, exact: true });
      if (await b.isVisible()) {
        tampil.push(nama);
        if ((await b.isEnabled()) !== aktif) salahAktif.push(nama);
      }
    }
    c.cekDaftar(rute, `tombol ${label}`, harapan, tampil);
    c.cek(rute, `tombol ${label} ${aktif ? "aktif" : "nonaktif"}`, aktif ? "aktif" : "nonaktif", salahAktif.length ? `salah: ${salahAktif.join(", ")}` : "sesuai", salahAktif.length === 0);
  }
  if (!aksi.tambah) return;

  // Posisi dari template: template berlevel di bawah peran yang namanya belum dipakai toko.
  const dipakai = new Set((await daftarDari<Mentah & { namaRole: string }>(page, owner, "/role")).map((r) => r.namaRole));
  const levelPeran = (await bacaRole(page, owner, peran.nama))?.level ?? 0;
  const template = ROLE_TEMPLATES.filter((t) => t.level < levelPeran && !dipakai.has(t.namaRole)).sort((a, b) => a.level - b.level)[0];
  const ruteBuat = singkat(R.buatRole);
  if (!template) {
    c.cek(ruteBuat, "posisi dari template", "ada template berlevel lebih rendah yang namanya belum dipakai", `semua sudah dipakai: ${[...dipakai].join(", ")}`, false);
  } else {
    d.roleTemplate.push(template.namaRole);
    await page.goto(R.buatRole);
    const kartu = page
      .locator("div")
      .filter({ has: page.getByText(template.namaRole, { exact: true }) })
      .filter({ has: page.getByRole("button", { name: /gunakan/i }) })
      .last();
    const tombol = kartu.getByRole("button", { name: /gunakan/i });
    await expect(tombol).toBeEnabled({ timeout: 20_000 });
    const t = tunggu(page, "POST", /\/api\/role$/i);
    await tombol.click();
    const r = await t;
    await page.waitForURL(new RegExp(`${R.roles}$`), { timeout: 20_000 });
    const baca = await bacaRole(page, owner, template.namaRole);
    await c.cekRespons(ruteBuat, `posisi dari template ${template.namaRole}`, "POST 201, izin sama dengan template", r, {
      cocok: !!baca && baca.permissions.length === template.permissions.length,
      teks: `tersimpan ${baca ? baca.permissions.length : 0} dari ${template.permissions.length} izin`,
    });
  }

  // Posisi kostum berlevel 1 dengan wewenang dasar bawaan form.
  const namaKostum = `${AWALAN} Kostum ${unik()}`;
  const ruteKostum = singkat(R.kostum);
  await page.goto(R.kostum);
  await page.getByLabel(/nama posisi/i).fill(namaKostum);
  await page.getByLabel(/level otoritas/i).fill("1");
  const tBuat = tunggu(page, "POST", /\/api\/role$/i);
  await page.getByRole("button", { name: "Buat Posisi", exact: true }).click();
  const rBuat = await tBuat;
  await page.waitForURL(new RegExp(`${R.roles}$`), { timeout: 20_000 });
  const kostum = await bacaRole(page, owner, namaKostum);
  await c.cekRespons(ruteKostum, "buat posisi kostum", "POST 201, posisi terbaca ulang", rBuat, { cocok: !!kostum, teks: kostum ? `level ${kostum.level}` : "tidak ada" });
  if (!kostum) return;

  // Ubah izin: menambah read-pelanggan lewat kotak centangnya.
  const ruteUbah = singkat(R.ubahRole);
  await kartuRole(page, namaKostum).getByRole("button", { name: "Edit", exact: true }).click();
  await page.waitForURL(/\/edit$/, { timeout: 20_000 });
  await expect(page.getByLabel(/nama posisi/i)).toHaveValue(namaKostum, { timeout: 20_000 });
  await page.getByText("read-pelanggan", { exact: true }).locator("xpath=../..").getByRole("checkbox").click();
  const tUbah = tunggu(page, "PUT", /\/api\/role\/[0-9a-f]{24}$/i);
  await page.getByRole("button", { name: "Simpan Perubahan", exact: true }).click();
  const rUbah = await tUbah;
  await page.waitForURL(new RegExp(`${R.roles}$`), { timeout: 20_000 });
  const diubah = await bacaRole(page, owner, namaKostum);
  const izinBaru = (diubah?.permissions ?? []).map(namaIzin);
  await c.cekRespons(ruteUbah, "ubah izin posisi", "PUT 200, read-pelanggan tersimpan", rUbah, {
    cocok: izinBaru.includes("read-pelanggan") || (diubah?.permissions.length ?? 0) === kostum.permissions.length + 1,
    teks: `${diubah?.permissions.length ?? 0} izin (sebelumnya ${kostum.permissions.length})`,
  });

  // Hapus kedua posisi lewat tombol Hapus kartunya.
  for (const nama of [namaKostum, ...(template ? [template.namaRole] : [])]) {
    await page.goto(R.roles);
    const hapus = kartuRole(page, nama).getByRole("button", { name: "Hapus", exact: true });
    await expect(hapus).toBeEnabled({ timeout: 20_000 });
    await hapus.click();
    const t = tunggu(page, "DELETE", /\/api\/role\/[0-9a-f]{24}$/i);
    await page.getByRole("alertdialog").getByRole("button", { name: "Hapus Posisi", exact: true }).click();
    const r = await t;
    const sisa = await bacaRole(page, owner, nama);
    await c.cekRespons(rute, `hapus posisi ${nama}`, "DELETE 200, posisi tidak ada lagi", r, { cocok: !sisa, teks: sisa ? "masih ada" : "terhapus" });
  }
}

// --- Kelola Pengguna ---

const barisNama = (page: Page, nama: string) =>
  page.locator("tbody tr").filter({ has: page.getByText(nama, { exact: true }) }).first();

async function cariPengguna(page: Page, nama: string) {
  await page.getByPlaceholder(/cari nama pengguna/i).fill(nama);
  await expect(barisNama(page, nama)).toBeVisible({ timeout: 20_000 });
}

async function ujiPengguna(page: Page, peran: PeranTemplate, owner: Auth, d: Data, ruang: Ruang, c: Catatan) {
  const url = RUANG[ruang].pengguna;
  const rute = singkat(url);
  const aksi = aksiPengguna(peran.izinDaftar);
  await page.goto(url, { waitUntil: "commit" });
  const res = await page.waitForResponse(
    (r) => r.request().method() === "GET" && /\/api\/pengguna(\?|$)/i.test(r.url()) && new URL(r.url()).searchParams.get("workspace") === ruang,
  );
  c.cek(rute, "daftar", "GET 200", String(res.status()), res.status() === 200);
  await tombolPerLebar(page, c, rute, "tombol kepala", { "Tambah Pengguna": aksi.buat }, async () => {
    await expect(page.getByRole("heading", { name: /kelola pengguna/i })).toBeVisible({ timeout: 20_000 });
  });
  await page.waitForLoadState("networkidle");
  const galatAbsensi = page.getByText(/tidak memiliki izin melihat (lokasi ruang|absensi staf)|Gagal memuat data absensi/);
  c.cek(rute, "absensi staf", "tampil tanpa pesan izin atau galat", (await galatAbsensi.count()) ? await galatAbsensi.first().innerText() : "tampil", (await galatAbsensi.count()) === 0);

  // Baris sendiri: Edit (diri sendiri), Hapus nonaktif bila memegang delete-pengguna.
  await cariPengguna(page, peran.nama);
  await menuPerLebar(page, c, rute, "menu baris sendiri", () => barisNama(page, peran.nama).getByRole("button", { name: "Buka menu" }), [
    "Edit",
    ...(aksi.hapus ? ["Hapus"] : []),
  ], () => expect(barisNama(page, peran.nama)).toBeVisible({ timeout: 20_000 }));
  // Ridho (Owner, level lebih tinggi): tanpa menu, atau Edit dan Hapus nonaktif.
  await cariPengguna(page, NAMA_PENGGUNA);
  const pemicuOwner = barisNama(page, NAMA_PENGGUNA).getByRole("button", { name: "Buka menu" });
  const adaMenuOwner = await pemicuOwner.isVisible();
  let teksOwner = "tanpa menu";
  let cocokOwner = !(aksi.ubah || aksi.hapus) ? !adaMenuOwner : adaMenuOwner;
  if (adaMenuOwner) {
    await pemicuOwner.click();
    const butir = page.getByRole("menu").getByRole("menuitem");
    const nonaktif = await butir.evaluateAll((els) => els.map((e) => `${e.textContent?.trim()}:${e.getAttribute("aria-disabled") === "true" || e.hasAttribute("data-disabled") ? "nonaktif" : "aktif"}`));
    teksOwner = nonaktif.join(", ");
    cocokOwner = cocokOwner && nonaktif.every((x) => x.endsWith(":nonaktif"));
    await page.keyboard.press("Escape");
  }
  c.cek(rute, "menu baris Owner (level lebih tinggi)", aksi.ubah || aksi.hapus ? "Edit dan Hapus nonaktif" : "tanpa menu", teksOwner, cocokOwner);

  if (!aksi.buat) {
    // Pembaca saja: Edit baris sendiri membuka form diri sendiri, Lokasi Kerja tampil terkunci.
    await cariPengguna(page, peran.nama);
    await barisNama(page, peran.nama).getByRole("button", { name: "Buka menu" }).click();
    await page.getByRole("menuitem", { name: "Edit", exact: true }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    const lokasi = dialog.locator("#lokasi-kerja");
    const tampil = await lokasi.isVisible();
    const terkunci = tampil && (await lokasi.isDisabled());
    c.cek(rute, "Edit diri sendiri", "form tampil; Lokasi Kerja tampil terkunci", `Lokasi Kerja ${tampil ? (terkunci ? "tampil terkunci" : "tampil dapat diubah") : "tidak tampil"}`, terkunci, await c.foto(`${rute} edit diri`));
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    return;
  }

  // Tambah, ubah, dan hapus pengguna berlokasi kerja ruang ini dengan posisi E2E Peran Guest.
  const nama = `${AWALAN} ${JUDUL_RUANG[ruang]} ${unik()}`;
  const namaUbah = `${nama} Ubah`;
  await page.getByRole("button", { name: "Tambah Pengguna", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByLabel(/nama lengkap/i).fill(nama);
  await dialog.getByLabel(/nomor hp/i).fill(`0813${Date.now().toString().slice(-8)}`);
  await dialog.getByLabel(/pin keamanan/i).fill("864399");
  await dialog.locator("#peran-pengguna").click();
  await page.getByRole("option", { name: "E2E Peran Guest", exact: true }).click();
  await dialog.locator("#lokasi-kerja").click();
  await page.getByRole("option", { name: new RegExp(`\\(${JUDUL_RUANG[ruang]}\\)$`) }).first().click();
  const tBuat = tunggu(page, "POST", /\/api\/pengguna\/register-pengguna$/i);
  await dialog.getByRole("button", { name: /simpan/i }).click();
  const rBuat = await tBuat;
  await expect(dialog).toBeHidden({ timeout: 20_000 });
  const dibuat = (await daftarDari<Mentah & { nama: string; locationID?: unknown }>(page, owner, `/pengguna?workspace=${ruang}`)).find((p) => p.nama === nama);
  await c.cekRespons(rute, "tambah pengguna", `POST 201, terbaca di ruang ${ruang}`, rBuat, { cocok: !!dibuat, teks: dibuat ? "terbaca" : "tidak ada di ruang ini" });
  if (!dibuat) return;

  await cariPengguna(page, nama);
  await barisNama(page, nama).getByRole("button", { name: "Buka menu" }).click();
  await page.getByRole("menuitem", { name: "Edit", exact: true }).click();
  await expect(dialog).toBeVisible();
  await dialog.getByLabel(/nama lengkap/i).fill(namaUbah);
  const tUbah = tunggu(page, "PUT", /\/api\/pengguna\/[0-9a-f]{24}$/i);
  await dialog.getByRole("button", { name: /simpan/i }).click();
  const rUbah = await tUbah;
  await expect(dialog).toBeHidden({ timeout: 20_000 });
  const baca = await api<Mentah & { nama: string }>(page, owner, "GET", "/pengguna/" + idDari(dibuat));
  await c.cekRespons(rute, "ubah pengguna", "PUT 200, nama tersimpan", rUbah, { cocok: baca.data?.nama === namaUbah, teks: `nama ${baca.data?.nama}` });

  await cariPengguna(page, namaUbah);
  await barisNama(page, namaUbah).getByRole("button", { name: "Buka menu" }).click();
  await page.getByRole("menuitem", { name: "Hapus", exact: true }).click();
  const tHapus = tunggu(page, "DELETE", /\/api\/pengguna\/[0-9a-f]{24}$/i);
  await page.getByRole("alertdialog").getByRole("button", { name: /^hapus$/i }).click();
  const rHapus = await tHapus;
  const sisa = (await daftarDari<Mentah & { nama: string }>(page, owner, "/pengguna")).some((p) => p.nama === namaUbah);
  await c.cekRespons(rute, "hapus pengguna", "DELETE 200, tidak ada lagi di daftar", rHapus, { cocok: !sisa, teks: sisa ? "masih ada" : "terhapus" });
}

// --- Shift ---

const barisTeks = (page: Page, nama: string) =>
  page.locator("tbody tr").filter({ has: page.getByText(nama, { exact: true }) }).first();

async function isiJam(dialog: Locator, masuk: string, pulang: string) {
  const isian = dialog.locator('input[type="text"]');
  const [mj, mm] = masuk.split(":");
  const [pj, pm] = pulang.split(":");
  await isian.nth(0).fill(mj);
  await isian.nth(1).fill(mm);
  await isian.nth(2).fill(pj);
  await isian.nth(3).fill(pm);
}

async function ujiShift(page: Page, peran: PeranTemplate, owner: Auth, d: Data, ruang: Ruang, c: Catatan) {
  const url = RUANG[ruang].shift;
  const rute = singkat(url);
  const aksi = aksiShift([...peran.izinDaftar]);
  await page.goto(url, { waitUntil: "commit" });
  const res = await page.waitForResponse((r) => r.request().method() === "GET" && /\/api\/shift(\?|$)/i.test(r.url()));
  c.cek(rute, "daftar", "GET 200", String(res.status()), res.status() === 200);
  await tombolPerLebar(page, c, rute, "tombol kepala", { "Tambah Master Shift": aksi.buat }, async () => {
    await expect(page.getByRole("heading", { name: `Master Shift ${JUDUL_RUANG[ruang]}` })).toBeVisible({ timeout: 20_000 });
  });
  const cari = page.getByPlaceholder(/cari nama shift/i);
  await cari.fill(NAMA_SHIFT_PAGI);
  await menuPerLebar(page, c, rute, "menu baris shift fixture", () => barisTeks(page, NAMA_SHIFT_PAGI).getByRole("button", { name: "Buka menu" }), [
    ...(aksi.ubah ? ["Edit Shift"] : []),
    ...(aksi.nonaktifkan ? ["Non-Aktifkan"] : []),
  ], () => expect(barisTeks(page, NAMA_SHIFT_PAGI)).toBeVisible({ timeout: 20_000 }));
  if (!aksi.buat) return;

  const nama = `${AWALAN} Shift ${unik()}`;
  await page.getByRole("button", { name: "Tambah Master Shift", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByPlaceholder(/contoh: shift pagi/i).fill(nama);
  await isiJam(dialog, "08:00", "16:00");
  await dialog.locator('input[type="number"]').fill("15");
  const tBuat = tunggu(page, "POST", /\/api\/shift$/i);
  await dialog.getByRole("button", { name: /simpan master shift/i }).click();
  const rBuat = await tBuat;
  await expect(dialog).toBeHidden({ timeout: 20_000 });
  const id = idDari(((await rBuat.json().catch(() => ({}))) as { data?: Mentah }).data);
  const baca = async () => (await api<Mentah & { jamMasuk: string; status: string; locationID: unknown }>(page, owner, "GET", "/shift/" + id)).data;
  const awal = await baca();
  await c.cekRespons(rute, "tambah shift", `POST 201, lokasi ${ruang}`, rBuat, {
    cocok: !!awal && String((awal.locationID as Mentah)?.id ?? awal.locationID) === d.lokasi[ruang],
    teks: awal ? `jam ${awal.jamMasuk}, lokasi ${String((awal.locationID as Mentah)?.id ?? awal.locationID)}` : "tidak terbaca",
  });

  await cari.fill(nama);
  await barisTeks(page, nama).getByRole("button", { name: "Buka menu" }).click();
  await page.getByRole("menuitem", { name: "Edit Shift" }).click();
  await isiJam(dialog, "09:00", "17:00");
  const tUbah = tunggu(page, "PUT", /\/api\/shift\/[0-9a-f]{24}$/i);
  await dialog.getByRole("button", { name: /simpan master shift/i }).click();
  const rUbah = await tUbah;
  await expect(dialog).toBeHidden({ timeout: 20_000 });
  const diubah = await baca();
  await c.cekRespons(rute, "ubah shift", "PUT 200, jam masuk 09:00", rUbah, { cocok: diubah?.jamMasuk === "09:00", teks: `jam ${diubah?.jamMasuk}` });

  await cari.fill(nama);
  await barisTeks(page, nama).getByRole("button", { name: "Buka menu" }).click();
  await page.getByRole("menuitem", { name: "Non-Aktifkan" }).click();
  const tHapus = tunggu(page, "DELETE", /\/api\/shift\/[0-9a-f]{24}$/i);
  await page.getByRole("alertdialog").getByRole("button", { name: /ya, non-aktifkan/i }).click();
  const rHapus = await tHapus;
  const akhir = await baca();
  await c.cekRespons(rute, "nonaktifkan shift", "DELETE 200, status Non-Aktif", rHapus, { cocok: akhir?.status === "Non-Aktif", teks: `status ${akhir?.status}` });
}

// --- Pola roster ---

async function ujiPola(page: Page, peran: PeranTemplate, owner: Auth, d: Data, ruang: Ruang, c: Catatan) {
  const url = RUANG[ruang].pola;
  const rute = singkat(url);
  const aksi = aksiPolaRoster([...peran.izinDaftar]);
  await page.goto(url, { waitUntil: "commit" });
  const res = await page.waitForResponse((r) => r.request().method() === "GET" && /\/api\/polaroster(\?|$)/i.test(r.url()));
  c.cek(rute, "daftar", "GET 200", String(res.status()), res.status() === 200);
  await tombolPerLebar(page, c, rute, "tombol kepala", { "Buat Pola Roster": aksi.buat }, async () => {
    await expect(page.getByRole("heading", { name: `Pola Roster ${JUDUL_RUANG[ruang]}` })).toBeVisible({ timeout: 20_000 });
  });
  const cari = page.getByPlaceholder(/cari nama pola/i);
  await cari.fill(NAMA_POLA);
  await menuPerLebar(page, c, rute, "menu baris pola fixture", () => barisTeks(page, NAMA_POLA).getByRole("button", { name: "Buka menu" }), [
    ...(aksi.ubah ? ["Edit Pola"] : []),
    ...(aksi.hapus ? ["Hapus Pola"] : []),
  ], () => expect(barisTeks(page, NAMA_POLA)).toBeVisible({ timeout: 20_000 }));
  if (!aksi.buat) return;

  const nama = `${AWALAN} Pola ${unik()}`;
  await page.getByRole("button", { name: "Buat Pola Roster", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Nama Pola Roster").fill(nama);
  await dialog.locator('input[type="text"]').last().fill("2");
  await dialog.getByRole("combobox").nth(0).click();
  await page.getByRole("option", { name: new RegExp("^" + NAMA_SHIFT_PAGI) }).click();
  const tBuat = tunggu(page, "POST", /\/api\/polaroster$/i);
  await dialog.getByRole("button", { name: /simpan pola roster/i }).click();
  const rBuat = await tBuat;
  await expect(dialog).toBeHidden({ timeout: 20_000 });
  const id = idDari(((await rBuat.json().catch(() => ({}))) as { data?: Mentah }).data);
  const baca = () => api<Mentah & { siklusHari: number; detailSiklus: { hariKe: number; shiftID: unknown }[] }>(page, owner, "GET", "/polaroster/" + id);
  const awal = (await baca()).data;
  const shiftHari1 = awal?.detailSiklus?.find((x) => x.hariKe === 1)?.shiftID;
  await c.cekRespons(rute, "buat pola", "POST 201, 2 hari, hari 1 shift fixture", rBuat, {
    cocok: awal?.siklusHari === 2 && String((shiftHari1 as Mentah)?.id ?? shiftHari1) === d.fx[ruang].shiftPagi,
    teks: `siklus ${awal?.siklusHari}`,
  });

  await cari.fill(nama);
  await barisTeks(page, nama).getByRole("button", { name: "Buka menu" }).click();
  await page.getByRole("menuitem", { name: "Edit Pola" }).click();
  await dialog.locator('input[type="text"]').last().fill("3");
  const tUbah = tunggu(page, "PUT", /\/api\/polaroster\/[0-9a-f]{24}$/i);
  await dialog.getByRole("button", { name: /simpan pola roster/i }).click();
  const rUbah = await tUbah;
  await expect(dialog).toBeHidden({ timeout: 20_000 });
  const diubah = (await baca()).data;
  await c.cekRespons(rute, "ubah pola", "PUT 200, siklus 3 hari", rUbah, { cocok: diubah?.siklusHari === 3, teks: `siklus ${diubah?.siklusHari}` });

  await cari.fill(nama);
  await barisTeks(page, nama).getByRole("button", { name: "Buka menu" }).click();
  await page.getByRole("menuitem", { name: "Hapus Pola" }).click();
  const tHapus = tunggu(page, "DELETE", /\/api\/polaroster\/[0-9a-f]{24}$/i);
  await page.getByRole("alertdialog").getByRole("button", { name: /ya, hapus permanen/i }).click();
  const rHapus = await tHapus;
  const akhir = await baca();
  await c.cekRespons(rute, "hapus pola", "DELETE 200, GET 404", rHapus, { cocok: akhir.status === 404, teks: `GET ${akhir.status}` });
}

// --- Jadwal dan Generate ---

async function ujiJadwal(page: Page, peran: PeranTemplate, owner: Auth, d: Data, ruang: Ruang, c: Catatan) {
  const url = RUANG[ruang].jadwal;
  const rute = singkat(url);
  const aksi = aksiJadwal([...peran.izinDaftar], RUANG[ruang].generate);
  const b = bulanUji();
  const fx = d.fx[ruang];
  await page.goto(url, { waitUntil: "commit" });
  const res = await page.waitForResponse((r) => r.request().method() === "GET" && /\/api\/jadwalshift\?/i.test(r.url()));
  c.cek(rute, "kalender", "GET 200", String(res.status()), res.status() === 200);
  await tombolPerLebar(page, c, rute, "tombol toolbar", { "Tambah Manual": aksi.buat, "Auto-Generate": aksi.generate }, async () => {
    await expect(page.locator("tbody tr").filter({ has: page.getByText(NAMA_PENGGUNA, { exact: true }) })).toBeVisible({ timeout: 20_000 });
  });
  const h = HARI[peran.id]?.[ruang] ?? { sel: 9, dari: 9 };
  await keBulanUji(page, b);
  const tgl = tanggalUji(b, h.sel);
  const dialog = page.getByRole("dialog");
  await itemSel(page, h.sel).click();
  if (!aksi.buat) {
    // Hari uji tanpa jadwal: sel kosong tidak membuka form tanpa create-jadwal-shift.
    await page.waitForTimeout(500);
    c.cek(rute, "klik sel kosong", "form tidak terbuka", (await dialog.count()) ? "form terbuka" : "form tidak terbuka", (await dialog.count()) === 0);
    return;
  }

  // Isi sel kosong dengan shift fixture, ubah menjadi libur, lalu hapus.
  await expect(dialog).toContainText("Kelola Jadwal");
  await pilihShift(page, NAMA_SHIFT_PAGI);
  const tBuat = tunggu(page, "POST", POLA_BUAT_JADWAL);
  await dialog.getByRole("button", { name: "Simpan Jadwal" }).click();
  const rBuat = await tBuat;
  await expect(dialog).toHaveCount(0, { timeout: 20_000 });
  const dibuat = (await jadwalRentang(page, owner, fx, tgl, tgl))[0];
  await c.cekRespons(rute, "isi sel jadwal", "POST 201 tanpa ditolak, jadwal shift fixture", rBuat, {
    cocok: dibuat?.shift?.id === fx.shiftPagi,
    teks: dibuat ? `shift ${dibuat.shift?.id === fx.shiftPagi ? "fixture" : String(dibuat.shift?.id)}` : "tidak terbaca",
  });
  if (!dibuat) return;
  await expect(selHari(page, h.sel)).toContainText(NAMA_SHIFT_PAGI, { timeout: 20_000 });

  await itemSel(page, h.sel).click();
  await expect(dialog).toContainText("Ubah Jadwal");
  await dialog.getByText("Libur / Off", { exact: true }).click();
  const tUbah = tunggu(page, "PUT", new RegExp(`/api/jadwalshift/${dibuat.id}$`, "i"));
  await dialog.getByRole("button", { name: "Simpan Perubahan" }).click();
  const rUbah = await tUbah;
  await expect(dialog).toHaveCount(0, { timeout: 20_000 });
  const diubah = (await jadwalRentang(page, owner, fx, tgl, tgl))[0];
  await c.cekRespons(rute, "ubah sel menjadi libur", "PUT 200, isLibur", rUbah, { cocok: diubah?.isLibur === true, teks: `isLibur ${diubah?.isLibur}` });

  await itemSel(page, h.sel).click();
  await expect(dialog).toContainText("Ubah Jadwal");
  await dialog.getByRole("button", { name: "Hapus" }).click();
  const tHapus = tunggu(page, "DELETE", new RegExp(`/api/jadwalshift/${dibuat.id}$`, "i"));
  await page.getByRole("alertdialog").getByRole("button", { name: "Hapus" }).click();
  const rHapus = await tHapus;
  const sisa = await jadwalRentang(page, owner, fx, tgl, tgl);
  await c.cekRespons(rute, "hapus jadwal", "DELETE 200, hari kosong", rHapus, { cocok: sisa.length === 0, teks: `${sisa.length} jadwal tersisa` });
}

async function pilihTanggalBerlabel(page: Page, label: string, b: BulanUji, hari: number) {
  await page.getByText(label, { exact: true }).locator("xpath=..").getByRole("button").click();
  await pilihTanggalKalender(page, b.selisih, hari);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("grid")).toHaveCount(0);
}

async function ujiGenerate(page: Page, peran: PeranTemplate, owner: Auth, d: Data, ruang: Ruang, c: Catatan) {
  const url = RUANG[ruang].generate;
  const rute = singkat(url);
  const h = HARI[peran.id]?.[ruang];
  if (!h) return;
  const b = bulanUji();
  const fx = d.fx[ruang];
  const dari = tanggalUji(b, h.dari);
  const sampai = tanggalUji(b, h.dari + 1);
  await page.goto(url);
  await page.getByRole("combobox").filter({ hasText: "Pilih pola yang sudah dibuat..." }).click();
  await page.getByPlaceholder("Cari pola roster...").fill(NAMA_POLA);
  await page.getByRole("option", { name: new RegExp(NAMA_POLA) }).click();
  await pilihTanggalBerlabel(page, "Mulai Tanggal", b, h.dari);
  await pilihTanggalBerlabel(page, "Sampai Tanggal", b, h.dari + 1);
  await page.getByRole("main").getByText(NAMA_PENGGUNA, { exact: true }).click();
  await expect(page.getByText("1 Dipilih", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Lanjut Pratinjau" }).click();
  await expect(page.getByText("Langkah 2: Pratinjau Jadwal")).toBeVisible();
  const t = tunggu(page, "POST", POLA_BULK_JADWAL);
  await page.getByRole("button", { name: /Simpan & Terapkan Jadwal/ }).click();
  const r = await t;
  const body = (await r.json().catch(() => ({}))) as { data?: { ditolak?: number } };
  await page.waitForURL(new RegExp(`${RUANG[ruang].jadwal}$`), { timeout: 20_000 });
  const tersimpan = (await jadwalRentang(page, owner, fx, dari, sampai))
    .map((j) => [j.tanggalKerja, j.isLibur, j.shift?.id ?? null])
    .sort((x, y) => String(x[0]).localeCompare(String(y[0])));
  const harapan = [
    [dari, false, fx.shiftPagi],
    [sampai, true, null],
  ];
  await c.cekRespons(rute, "generate dua hari", "POST bulk 200 tanpa ditolak; hari 1 shift fixture, hari 2 libur", r, {
    cocok: body.data?.ditolak === 0 && JSON.stringify(tersimpan) === JSON.stringify(harapan),
    teks: `ditolak ${body.data?.ditolak}; tersimpan ${JSON.stringify(tersimpan)}`,
  });
}

// --- Rekap absensi ---

async function ujiRekap(page: Page, c: Catatan) {
  const rute = singkat(R.rekap);
  const pola = /\/api\/absensi\/rekap(\?|$)/i;
  await page.goto(R.rekap, { waitUntil: "commit" });
  const res = await page.waitForResponse((r) => r.request().method() === "GET" && pola.test(r.url()) && !new URL(r.url()).searchParams.has("format"));
  c.cek(rute, "rekap bulan berjalan", "GET 200", String(res.status()), res.status() === 200);
  for (const [label, format] of [
    ["Excel", "xlsx"],
    ["CSV", "csv"],
  ] as const) {
    const tRes = page.waitForResponse((r) => pola.test(r.url()) && new URL(r.url()).searchParams.get("format") === format);
    const tBerkas = page.waitForEvent("download");
    await page.getByRole("button", { name: "Unduh", exact: true }).click();
    await page.getByRole("menuitem", { name: label, exact: true }).click();
    const r = await tRes;
    const nama = (await tBerkas).suggestedFilename();
    c.cek(rute, `unduh ${label}`, `${format} 200 dan berkas .${format}`, `${r.status()} ${nama}`, r.status() === 200 && nama.endsWith(`.${format}`));
  }
}

// --- Profil, Ganti pengguna, dan Ubah PIN ---

const PIN_SEMENTARA: Record<IdTemplate, string> = {
  guest: "864391",
  staff: "864392",
  kasir: "864393",
  supervisor: "864394",
  manajer: "864395",
  "general-manajer": "864396",
};

async function gantiPin(page: Page, lama: string, baru: string) {
  await page.goto(R.profil);
  await page.getByRole("tab", { name: "Keamanan PIN" }).click();
  await page.getByLabel("PIN Lama", { exact: true }).fill(lama);
  await page.getByLabel("PIN Baru", { exact: true }).fill(baru);
  const t = page.waitForResponse((r) => r.request().method() === "PUT" && /\/api\/pengguna\/[0-9a-f]{24}$/i.test(r.url()));
  await page.getByRole("button", { name: "Ganti PIN" }).click();
  return t;
}

async function ujiProfil(page: Page, peran: PeranTemplate, d: Data, c: Catatan) {
  const rute = singkat(R.profil);
  await page.goto(R.profil);
  await expect(page.getByLabel(/Nama Lengkap/)).toHaveValue(peran.nama, { timeout: 20_000 });
  const teks = `${peran.nama} · ${d.namaToko}`;
  const ada = await page.getByText(teks, { exact: true }).first().isVisible();
  c.cek(rute, "data diri", `nama ${peran.nama}; "${teks}"`, ada ? "tampil" : "peran atau toko tidak tampil", ada, await c.foto(`${rute} data diri`));

  // Ganti pengguna: sesi PIN berakhir, akun toko tetap masuk.
  let logoutAkun = 0;
  const catat = (r: Request) => {
    if (/\/api\/akun\/auth\/logout(\?|$)/i.test(r.url())) logoutAkun++;
  };
  await page.getByRole("button", { name: new RegExp(peran.nama) }).first().click();
  page.on("request", catat);
  const tLogout = page.waitForResponse((r) => /\/api\/pengguna\/pin-logout(\?|$)/i.test(r.url()));
  await page.getByRole("menuitem", { name: /Ganti pengguna/ }).click();
  const rLogout = await tLogout;
  await page.waitForURL("**/login/pengguna");
  const siapa = await page
    .getByRole("heading", { name: "Siapa yang bertugas?" })
    .waitFor({ timeout: 20_000 })
    .then(() => true, () => false);
  page.off("request", catat);
  c.cek(rute, "Ganti pengguna", "pin-logout berhasil, kembali ke Siapa yang bertugas?, akun toko tetap masuk", `pin-logout ${rLogout.status()}; ${siapa ? "Siapa yang bertugas? tampil" : "judul tidak tampil"}; logout akun ${logoutAkun}`, rLogout.status() < 400 && siapa && logoutAkun === 0);
  await isiLoginPengguna(page, peran.nama, peran.pin);
  await page.waitForURL((u) => !u.pathname.startsWith("/login"));

  // Ubah PIN lewat Profil, masuk dengan PIN baru, lalu kembalikan lewat Profil.
  const baru = PIN_SEMENTARA[peran.id];
  const r1 = await gantiPin(page, peran.pin, baru);
  await page.waitForURL("**/login/pengguna");
  await isiLoginPengguna(page, peran.nama, baru);
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 20_000 });
  c.cek(rute, "ubah PIN", "PUT 200, masuk ulang dengan PIN baru", `PUT ${r1.status()}; masuk ke ${new URL(page.url()).pathname}`, r1.status() === 200);
  const r2 = await gantiPin(page, baru, peran.pin);
  await page.waitForURL("**/login/pengguna");
  await isiLoginPengguna(page, peran.nama, peran.pin);
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 20_000 });
  c.cek(rute, "kembalikan PIN", "PUT 200, masuk dengan PIN lama", `PUT ${r2.status()}; masuk ke ${new URL(page.url()).pathname}`, r2.status() === 200);
}

// --- Jalankan ---

export async function jalankanPw71(page: Page, peran: PeranTemplate, rekaman: Rekaman): Promise<string[]> {
  const c = new Catatan(page, rekaman);
  const ownerAwal = await bukaDenganAuth(page, "/dashboard");
  const d = await siapkanData(page, ownerAwal, peran);
  const { owner, idNyata } = await masukPeran(page, peran);
  try {
    const terbuka = (rute: string) => harapanTerbuka(peran, rute);
    const global = await tandaGlobal(page);
    for (const rute of Object.values(R)) {
      if (!terbuka(rute)) await ujiDitolak(page, peran, rute, idNyata, global, c);
    }
    await ujiTujuan(page, peran, c);
    if (terbuka(R.outlet)) await ujiDashboard(page, peran, c);
    if (terbuka(R.roles)) await ujiRoles(page, peran, owner, d, c);
    for (const ruang of ["outlet", "gudang"] as const) {
      const r = RUANG[ruang];
      if (terbuka(r.pengguna)) await ujiPengguna(page, peran, owner, d, ruang, c);
      if (terbuka(r.shift)) await ujiShift(page, peran, owner, d, ruang, c);
      if (terbuka(r.pola)) await ujiPola(page, peran, owner, d, ruang, c);
      if (terbuka(r.jadwal)) await ujiJadwal(page, peran, owner, d, ruang, c);
      if (terbuka(r.generate)) await ujiGenerate(page, peran, owner, d, ruang, c);
    }
    if (terbuka(R.rekap)) await ujiRekap(page, c);
    // Terakhir: Ganti pengguna dan Ubah PIN mengakhiri sesi peran uji.
    await ujiProfil(page, peran, d, c);
  } finally {
    await aturLebar(page, 1280);
    await masukUlang(page);
    const ownerBaru = await bukaDenganAuth(page, "/dashboard");
    // PIN peran uji selalu dipulihkan, agar run berikutnya tidak gagal "Nama atau PIN salah".
    const pin = await api(page, ownerBaru, "PUT", "/pengguna/" + d.idPengguna, { pin: peran.pin });
    expect.soft(pin.status, `pulihkan PIN ${peran.nama}: ${pin.pesan}`).toBe(200);
    await bersihkanSisa(page, ownerBaru, peran, d, d.fx);
  }
  return c.salah;
}
