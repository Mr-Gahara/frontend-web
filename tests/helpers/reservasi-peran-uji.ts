import { expect, type Locator, type Page } from "@playwright/test";
import { format } from "date-fns";
import { id as localeID } from "date-fns/locale";
import { aksiDiskon } from "../../features/diskon/izin";
import { bolehBuatReservasi } from "../../features/sesi-booking/izin";
import { IZIN } from "../../lib/auth/permissions";
import { dariLonceng } from "./lonceng-uji";
import { masukUlang } from "./masuk-uji";
import { bayarLewatApi } from "./penjualan-uji";
import { masukPeran, type PeranTemplate, type Rekaman } from "./peran-uji";
import {
  NAMA_ASET_BOOKING,
  NAMA_PELANGGAN_BOOKING,
  NAMA_TARIF_BOOKING,
  NAMA_TIPE_BOOKING,
  batalkanBooking,
  bersihkanSisaBooking,
  siapkanFixtureBooking,
  tanggalLokal,
  unik,
  type FixtureBooking,
} from "./reservasi-uji";
import { Catatan, LEBAR, aturLebar, boleh, menuPerLebar, tombolPerLebar, tunggu } from "./skenario-peran-uji";
import { BASIS, api, bukaDenganAuth, type Auth } from "./transfer-uji";

/*
 * Skenario khusus per peran PW70: reservasi, master reservasi, promo dan
 * diskon, indeks Pengaturan, Profil Toko, Langganan, dan Akun toko (16 rute;
 * referensi/peta-uji-peran.md, Skenario PW70). Keputusan pemilik proyek lewat
 * dialog PW70 (7 Desember 2026):
 *
 * - Reservasi: Kasir, Manajer, dan GM membuat reservasi lewat UI (aset dan
 *   pelanggan fixture), booking terbaca di timeline, blok booking membuka
 *   detail penjualan; Owner membayar Rp1 non-tunai lewat API, lalu peran uji
 *   menekan Tandai Selesai sampai Selesai. Owner membatalkan pembayaran dan
 *   me-void penjualan sesudahnya.
 * - Master reservasi rantai penuh: tipe aset, aset bertipe itu, dan tarif untuk
 *   tipe itu dibuat lalu diubah lewat form; GM menghapus ketiganya lewat menu
 *   baris (tarif, aset, lalu tipe aset); data Kasir dan Manajer dihapus Owner
 *   lewat API. Staff dan Supervisor ditolak di ketiganya (GR6b).
 * - Diskon: Manajer dan GM menambah diskon Non-Aktif, mengubah nilainya,
 *   mengaktifkan, lalu menonaktifkan (tidak dapat dihapus; menumpuk).
 * - Profil Toko: GM mengubah catatan kaki struk dan jam buka satu hari lalu
 *   mengembalikannya, dan mengunggah logo uji lalu memulihkan keadaan semula;
 *   Manajer dan GM mengubah radius Lokasi Outlet lalu mengembalikannya.
 *
 * Harapan dihitung dari features/<modul>/izin.ts dan bolehBukaRute. Data
 * berawalan "E2E Peran PW70" dibersihkan Owner sesudahnya.
 */

const O = "/dashboard/outlet";
const R = {
  reservasi: `${O}/reservasi`,
  buatReservasi: `${O}/reservasi/buatReservasi`,
  aset: `${O}/reservasi/aset`,
  buatAset: `${O}/reservasi/aset/buatAset`,
  ubahAset: `${O}/reservasi/aset/[id]/edit`,
  tarif: `${O}/reservasi/tarif`,
  buatTarif: `${O}/reservasi/tarif/buatTarif`,
  ubahTarif: `${O}/reservasi/tarif/[id]/edit`,
  tipeAset: `${O}/reservasi/tipeAset`,
  buatTipeAset: `${O}/reservasi/tipeAset/buatTipeAset`,
  ubahTipeAset: `${O}/reservasi/tipeAset/[id]/edit`,
  diskon: `${O}/diskon`,
  pengaturan: `${O}/pengaturan`,
  toko: `${O}/pengaturan/toko`,
  langganan: `${O}/pengaturan/langganan`,
  akun: `${O}/pengaturan/akun`,
} as const;

const singkat = (url: string) => url.replace("/dashboard/outlet", "O");
const AWALAN = "E2E Peran PW70";

/** Endpoint data laman PW70; lonceng dan sidebar (tenant, langganan) tidak dihitung. */
const DATA_LAMAN = /\/api\/(aset|tarif|tipeaset|diskon|sesibooking|pelanggan)(\/|\?|$)/i;

/** PNG 1x1 yang sah (sama dengan spec pengaturan/logo-toko). */
const PNG_UJI = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);

/** Kartu indeks Pengaturan (app/dashboard/outlet/pengaturan/page.tsx). */
const KARTU_PENGATURAN: [string, string][] = [
  ["Pajak & Biaya Layanan", `${O}/pengaturan/pajak`],
  ["Manajemen Role (Hak Akses)", `${O}/pengaturan/roles`],
  ["Profil Toko", `${O}/pengaturan/toko`],
  ["Metode Pembayaran", `${O}/pengaturan/metodePembayaran`],
  ["Kategori Beban", `${O}/pengaturan/kategoriBeban`],
  ["Langganan", `${O}/pengaturan/langganan`],
  ["Akun Toko", `${O}/pengaturan/akun`],
];

type Mentah = { id?: string; _id?: string };
const idDari = (x: Mentah | null | undefined) => String(x?.id ?? x?._id ?? "");

interface Tenant {
  id: string;
  namaToko: string;
  footerStruk: string | null;
  jamOperasional: unknown;
  logoUrl: string | null;
}

interface Data {
  fx: FixtureBooking;
  tenant: Tenant;
  outlet: { id: string; radiusAbsen: number };
  metodeNonTunai: string;
  /** Penjualan booking yang dibuat peran uji, di-void Owner sesudahnya. */
  penjualan: string[];
  /** Logo awal toko uji, untuk dipulihkan bila ada. */
  logoAwal?: { buffer: Buffer; nama: string };
}

// --- Persiapan dan pembersihan Owner ---

async function bacaTenant(page: Page, owner: Auth, id: string) {
  const r = await api<Tenant>(page, owner, "GET", "/tenant/" + id);
  expect(r.status, "baca tenant: " + r.pesan).toBe(200);
  return r.data;
}

async function bersihkanMaster(page: Page, owner: Auth) {
  // Tarif lebih dulu, lalu aset, lalu tipe aset: tipe yang masih dipakai ditolak.
  for (const [jalur, field] of [["/tarif", "namaTarif"], ["/aset", "namaAset"], ["/tipeaset", "namaTipeAset"]] as const) {
    const daftar = (await api<(Mentah & Record<string, unknown>)[]>(page, owner, "GET", jalur)).data ?? [];
    for (const x of daftar.filter((d) => String(d[field] ?? "").startsWith(AWALAN))) {
      const r = await api(page, owner, "DELETE", `${jalur}/${idDari(x)}`);
      expect.soft(r.status, `hapus ${jalur} uji ${String(x[field])}: ${r.pesan}`).toBeLessThan(300);
    }
  }
}

async function siapkanData(page: Page, owner: Auth): Promise<Data> {
  const fx = await siapkanFixtureBooking(page, owner);
  await bersihkanSisaBooking(page, owner, fx);
  await bersihkanMaster(page, owner);
  const lokasi = (await api<(Mentah & { tipe: string; radiusAbsen: number; tenantID: string })[]>(page, owner, "GET", "/location")).data ?? [];
  const outlet = lokasi.find((l) => l.tipe === "Outlet");
  expect(outlet, "toko uji punya outlet").toBeTruthy();
  const tenant = await bacaTenant(page, owner, String(outlet!.tenantID));
  const metode = (await api<(Mentah & { isActive: boolean; kategori: string; akunKas?: unknown })[]>(page, owner, "GET", "/metodepembayaran")).data ?? [];
  const nonTunai = metode.find((m) => m.isActive && m.kategori !== "tunai" && m.akunKas);
  expect(nonTunai, "metode non-tunai aktif berakun kas").toBeTruthy();
  let logoAwal: Data["logoAwal"];
  if (tenant.logoUrl) {
    const res = await page.request.get(BASIS + tenant.logoUrl, { headers: { Authorization: owner() } });
    expect(res.status(), "unduh logo awal toko uji").toBe(200);
    logoAwal = { buffer: await res.body(), nama: "logo-awal.webp" };
  }
  return {
    fx,
    tenant,
    outlet: { id: idDari(outlet), radiusAbsen: outlet!.radiusAbsen },
    metodeNonTunai: idDari(nonTunai),
    penjualan: [],
    logoAwal,
  };
}

async function pulihkanToko(page: Page, owner: Auth, d: Data) {
  const kini = await bacaTenant(page, owner, d.tenant.id);
  const ubah: Record<string, unknown> = {};
  if ((kini.footerStruk ?? null) !== (d.tenant.footerStruk ?? null)) ubah.footerStruk = d.tenant.footerStruk;
  if (JSON.stringify(kini.jamOperasional ?? null) !== JSON.stringify(d.tenant.jamOperasional ?? null)) ubah.jamOperasional = d.tenant.jamOperasional ?? null;
  if (Object.keys(ubah).length) {
    const r = await api(page, owner, "PUT", "/tenant/" + d.tenant.id, ubah);
    expect.soft(r.status, "pulihkan profil toko: " + r.pesan).toBe(200);
  }
  if (d.logoAwal && kini.logoUrl === null) {
    const r = await page.request.fetch(`${BASIS}/api/tenant/${d.tenant.id}/logo`, {
      method: "PUT",
      headers: { Authorization: owner() },
      multipart: { logo: { name: d.logoAwal.nama, mimeType: "image/webp", buffer: d.logoAwal.buffer } },
    });
    expect.soft(r.status(), "pulihkan logo awal").toBe(200);
  } else if (!d.logoAwal && kini.logoUrl) {
    const r = await api(page, owner, "DELETE", `/tenant/${d.tenant.id}/logo`);
    expect.soft(r.status, "hapus logo uji").toBe(200);
  }
  const lok = (await api<{ radiusAbsen: number }>(page, owner, "GET", "/location/" + d.outlet.id)).data;
  if (lok && lok.radiusAbsen !== d.outlet.radiusAbsen) {
    const r = await api(page, owner, "PUT", "/location/" + d.outlet.id, { radiusAbsen: d.outlet.radiusAbsen });
    expect.soft(r.status, "pulihkan radius outlet: " + r.pesan).toBe(200);
  }
}

// --- Guest: ke-16 rute ditolak tanpa permintaan data; Langganan dan Akun bagi semua ---

const ditolak = (page: Page) =>
  page.getByRole("heading", { name: "Akses ditolak" }).or(page.getByText("Ruang ini di luar lokasi kerja Anda.", { exact: true }));

async function ujiDitolak(page: Page, peran: PeranTemplate, rute: string, idNyata: Map<string, string>, c: Catatan) {
  const alamat = rute.replace("[id]", idNyata.get(rute) ?? "000000000000000000000000");
  const diminta: string[] = [];
  const catat = (r: { url: () => string; method: () => string }) => {
    if (DATA_LAMAN.test(r.url()) && !dariLonceng(r.url())) diminta.push(`${r.method()} ${new URL(r.url()).pathname}`);
  };
  // Didaftarkan sesudah commit: permintaan laman sebelumnya (Status Venue di
  // dashboard tujuan masukPeran) tidak terhitung atas rute ini.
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

// --- Master reservasi ---

interface Master {
  tipe: { id: string; nama: string };
  aset: { id: string; nama: string };
  tarif: { id: string; nama: string };
}

// Sel berteks persis nama itu: nama fixture dapat menjadi awalan nama data lain.
const baris = (page: Page, nama: string) =>
  page.locator("tbody tr").filter({ has: page.getByText(nama, { exact: true }) }).first();
const pemicuBaris = (page: Page, nama: string): Locator => baris(page, nama).getByRole("button", { name: "Buka menu" });

async function cariDaftar(page: Page, placeholder: string, nama: string) {
  await page.getByPlaceholder(placeholder).fill(nama);
  await expect(baris(page, nama)).toBeVisible({ timeout: 20_000 });
}

/** Daftar master: GET 200, Tambah dan menu baris fixture sesuai izin, di 1280 dan 390 px. */
async function ujiDaftarMaster(
  page: Page,
  c: Catatan,
  peran: PeranTemplate,
  m: { url: string; pola: RegExp; tambah: string; cari: string; fixture: string; izin: { buat: string; ubah: string; hapus: string } },
) {
  const rute = singkat(m.url);
  const izin = peran.izinDaftar;
  await page.goto(m.url, { waitUntil: "commit" });
  const res = await page.waitForResponse((r) => r.request().method() === "GET" && m.pola.test(r.url()) && !dariLonceng(r.url()));
  c.cek(rute, "daftar", "GET 200", String(res.status()), res.status() === 200);
  await tombolPerLebar(page, c, rute, `tombol ${m.tambah}`, { [m.tambah]: izin.includes(m.izin.buat) }, async () => {
    await expect(page.getByPlaceholder(m.cari)).toBeVisible({ timeout: 20_000 });
  });
  await cariDaftar(page, m.cari, m.fixture);
  await menuPerLebar(
    page,
    c,
    rute,
    "menu baris fixture",
    () => pemicuBaris(page, m.fixture),
    [...(izin.includes(m.izin.ubah) ? ["Edit"] : []), ...(izin.includes(m.izin.hapus) ? ["Hapus"] : [])],
    () => expect(baris(page, m.fixture)).toBeVisible({ timeout: 20_000 }),
  );
}

async function bukaEdit(page: Page, url: string, cari: string, nama: string, id: string) {
  await page.goto(url);
  await cariDaftar(page, cari, nama);
  await pemicuBaris(page, nama).click();
  await page.getByRole("menuitem", { name: "Edit", exact: true }).click();
  await page.waitForURL(new RegExp(`/${id}/edit$`));
}

async function hapusLewatMenu(page: Page, c: Catatan, url: string, cari: string, nama: string, id: string, owner: Auth, jalur: string, konfirmasi: string) {
  await page.goto(url);
  await cariDaftar(page, cari, nama);
  await pemicuBaris(page, nama).click();
  await page.getByRole("menuitem", { name: "Hapus", exact: true }).click();
  const t = tunggu(page, "DELETE", new RegExp(`/api${jalur}/${id}$`, "i"));
  await page.getByRole("alertdialog").getByRole("button", { name: konfirmasi }).click();
  const r = await t;
  const baca = await api(page, owner, "GET", `${jalur}/${id}`);
  await c.cekRespons(singkat(url), `hapus ${nama}`, "DELETE 200, data tidak ada lagi (404)", r, { cocok: baca.status === 404, teks: `GET ${baca.status}` });
}

async function ujiMaster(page: Page, peran: PeranTemplate, owner: Auth, c: Catatan) {
  const izin = peran.izinDaftar;
  await ujiDaftarMaster(page, c, peran, {
    url: R.tipeAset,
    pola: /\/api\/tipeaset(\?|$)/i,
    tambah: "Tambah Kategori",
    cari: "Cari kategori...",
    fixture: NAMA_TIPE_BOOKING,
    izin: { buat: IZIN.buatTipeAset, ubah: IZIN.ubahTipeAset, hapus: IZIN.hapusTipeAset },
  });
  await ujiDaftarMaster(page, c, peran, {
    url: R.aset,
    pola: /\/api\/aset(\?|$)/i,
    tambah: "Tambah Aset Baru",
    cari: "Cari nama aset...",
    fixture: NAMA_ASET_BOOKING,
    izin: { buat: IZIN.buatAset, ubah: IZIN.ubahAset, hapus: IZIN.hapusAset },
  });
  await ujiDaftarMaster(page, c, peran, {
    url: R.tarif,
    pola: /\/api\/tarif(\?|$)/i,
    tambah: "Tambah Tarif",
    cari: "Cari nama tarif...",
    fixture: NAMA_TARIF_BOOKING,
    izin: { buat: IZIN.buatTarif, ubah: IZIN.ubahTarif, hapus: IZIN.hapusTarif },
  });
  if (![IZIN.buatTipeAset, IZIN.buatAset, IZIN.buatTarif].every((x) => izin.includes(x))) return;

  const akhiran = `${peran.id} ${unik()}`;
  const m: Master = {
    tipe: { id: "", nama: `${AWALAN} Tipe ${akhiran}` },
    aset: { id: "", nama: `${AWALAN} Aset ${akhiran}` },
    tarif: { id: "", nama: `${AWALAN} Tarif ${akhiran}` },
  };

  // Tipe aset lewat form.
  await page.goto(R.tipeAset);
  await page.getByRole("button", { name: "Tambah Kategori" }).or(page.getByRole("link", { name: "Tambah Kategori" })).first().click();
  await page.waitForURL("**" + R.buatTipeAset);
  await page.getByPlaceholder(/meja billiard vip/i).fill(m.tipe.nama);
  let t = tunggu(page, "POST", /\/api\/tipeaset$/i);
  await page.getByRole("button", { name: /simpan kategori aset/i }).click();
  let r = await t;
  m.tipe.id = r.status() < 300 ? idDari(((await r.json()) as { data: Mentah }).data) : "";
  await c.cekRespons(singkat(R.buatTipeAset), "buat tipe aset", "POST 201, tersimpan", r, { cocok: Boolean(m.tipe.id), teks: `tipe ${m.tipe.id || "-"}` });
  if (!m.tipe.id) return;
  await page.waitForURL("**" + R.tipeAset);

  // Aset bertipe itu lewat form.
  await page.getByRole("link", { name: "Aset", exact: true }).or(page.getByRole("tab", { name: "Aset" })).first().click().catch(() => page.goto(R.aset));
  await page.goto(R.aset);
  await page.getByRole("button", { name: "Tambah Aset Baru" }).or(page.getByRole("link", { name: "Tambah Aset Baru" })).first().click();
  await page.waitForURL("**" + R.buatAset);
  await page.getByPlaceholder(/meja billiard 01/i).fill(m.aset.nama);
  await page.getByRole("combobox").filter({ hasText: "Pilih kategori aset" }).click();
  await page.getByRole("option", { name: m.tipe.nama }).click();
  t = tunggu(page, "POST", /\/api\/aset$/i);
  await page.getByRole("button", { name: /simpan aset baru/i }).click();
  r = await t;
  m.aset.id = r.status() < 300 ? idDari(((await r.json()) as { data: Mentah }).data) : "";
  // Tipe aset dikirim backend sebagai dataAset (asetMapper; types/aset dan edit aset).
  const asetBaca = m.aset.id ? (await api<{ dataAset?: Mentah | null }>(page, owner, "GET", "/aset/" + m.aset.id)).data : undefined;
  const tipeAset = idDari(asetBaca?.dataAset);
  await c.cekRespons(singkat(R.buatAset), "buat aset bertipe uji", "POST 201, tipe aset sesuai", r, { cocok: Boolean(m.aset.id) && tipeAset === m.tipe.id, teks: `aset ${m.aset.id || "-"}, tipe ${tipeAset}` });
  await page.waitForURL("**" + R.aset);

  // Tarif untuk tipe itu lewat form.
  await page.goto(R.tarif);
  await page.getByRole("button", { name: "Tambah Tarif" }).or(page.getByRole("link", { name: "Tambah Tarif" })).first().click();
  await page.waitForURL("**" + R.buatTarif);
  await expect(page.getByRole("heading", { name: "Buat Tarif Baru" })).toBeVisible({ timeout: 20_000 });
  await page.locator('input[name="namaTarif"]').fill(m.tarif.nama);
  await page.locator('input[name="prioritas"]').fill("1");
  await page.getByRole("combobox", { name: "Basis Perhitungan" }).click();
  await page.getByRole("option", { name: "Per Jam", exact: true }).click();
  await page.getByLabel("Harga (Rp)").fill("10000");
  await page.locator('input[name="durasiMinimum"]').fill("60");
  await page.getByRole("textbox", { name: "Jam Mulai (jam)" }).fill("08");
  await page.getByRole("textbox", { name: "Jam Mulai (menit)" }).fill("00");
  await page.getByRole("textbox", { name: "Jam Selesai (jam)" }).fill("22");
  await page.getByRole("textbox", { name: "Jam Selesai (menit)" }).fill("00");
  await page.getByText(m.tipe.nama, { exact: true }).click();
  t = tunggu(page, "POST", /\/api\/tarif$/i);
  await page.getByRole("button", { name: /simpan tarif/i }).click();
  r = await t;
  m.tarif.id = r.status() < 300 ? idDari(((await r.json()) as { data: Mentah }).data) : "";
  // Tipe aset tarif dikirim sebagai dataAset (tarifMapper, types/tarif.ts).
  const tarifBaca = m.tarif.id ? (await api<{ dataAset?: Mentah[] }>(page, owner, "GET", "/tarif/" + m.tarif.id)).data : undefined;
  const tipeTarif = (tarifBaca?.dataAset ?? []).map(idDari);
  await c.cekRespons(singkat(R.buatTarif), "buat tarif untuk tipe uji", "POST 201, berlaku untuk tipe aset uji", r, { cocok: tipeTarif.includes(m.tipe.id), teks: `tarif ${m.tarif.id || "-"}, tipe ${tipeTarif.join(",")}` });
  await page.waitForURL("**" + R.tarif);

  // Ubah ketiganya lewat menu Edit.
  const ubah = async (
    url: string,
    rute: string,
    cari: string,
    x: { id: string; nama: string },
    isian: () => Locator,
    jalur: string,
    field: string,
  ) => {
    if (!x.id) return;
    await bukaEdit(page, url, cari, x.nama, x.id);
    const baru = `${x.nama} Ubah`;
    await expect(isian()).toHaveValue(x.nama, { timeout: 20_000 });
    await isian().fill(baru);
    const tU = tunggu(page, "PUT", new RegExp(`/api${jalur}/${x.id}$`, "i"));
    await page.getByRole("button", { name: "Simpan Perubahan" }).click();
    const rU = await tU;
    const baca = (await api<Record<string, unknown>>(page, owner, "GET", `${jalur}/${x.id}`)).data;
    await c.cekRespons(singkat(rute), `ubah nama ${field}`, "PUT 200, nama tersimpan", rU, { cocok: baca?.[field] === baru, teks: `nama ${String(baca?.[field])}` });
    x.nama = baru;
  };
  await ubah(R.tipeAset, R.ubahTipeAset, "Cari kategori...", m.tipe, () => page.getByPlaceholder(/meja billiard vip/i), "/tipeaset", "namaTipeAset");
  await ubah(R.aset, R.ubahAset, "Cari nama aset...", m.aset, () => page.getByPlaceholder(/meja billiard 01/i), "/aset", "namaAset");
  await ubah(R.tarif, R.ubahTarif, "Cari nama tarif...", m.tarif, () => page.locator('input[name="namaTarif"]'), "/tarif", "namaTarif");

  // GM menghapus lewat menu baris: tarif, aset, lalu tipe aset.
  if (![IZIN.hapusTarif, IZIN.hapusAset, IZIN.hapusTipeAset].every((x) => izin.includes(x))) return;
  if (m.tarif.id) await hapusLewatMenu(page, c, R.tarif, "Cari nama tarif...", m.tarif.nama, m.tarif.id, owner, "/tarif", "Ya, Hapus Tarif");
  if (m.aset.id) await hapusLewatMenu(page, c, R.aset, "Cari nama aset...", m.aset.nama, m.aset.id, owner, "/aset", "Ya, Hapus Aset");
  await hapusLewatMenu(page, c, R.tipeAset, "Cari kategori...", m.tipe.nama, m.tipe.id, owner, "/tipeaset", "Ya, Hapus Kategori");
}

// --- Reservasi: buat, timeline, Tandai Selesai ---

/** Slot satu jam: dua jam dari sekarang hari ini, atau besok pukul 10.00 bila melewati 22.00. */
function slotBooking() {
  const mulai = new Date();
  mulai.setHours(mulai.getHours() + 2, 0, 0, 0);
  const hariIni = tanggalLokal(new Date());
  if (tanggalLokal(mulai) !== hariIni || mulai.getHours() > 21) {
    mulai.setTime(new Date().getTime());
    mulai.setDate(mulai.getDate() + 1);
    mulai.setHours(10, 0, 0, 0);
  }
  return { mulai, selesai: new Date(mulai.getTime() + 60 * 60 * 1000), besok: tanggalLokal(mulai) !== hariIni };
}

const teksTanggal = (d: Date) => format(d, "dd MMMM yyyy", { locale: localeID });

const blokBooking = (page: Page, mulai: Date, selesai: Date) =>
  page
    .locator("div.group")
    .filter({ has: page.getByText(NAMA_ASET_BOOKING, { exact: true }) })
    .locator("div.absolute")
    .filter({ hasText: `${format(mulai, "HH:mm")} – ${format(selesai, "HH:mm")}` });

async function ujiReservasi(page: Page, peran: PeranTemplate, owner: Auth, d: Data, c: Catatan) {
  const izin = peran.izinDaftar;
  await page.goto(R.reservasi, { waitUntil: "commit" });
  const res = await page.waitForResponse(
    (r) => r.request().method() === "GET" && /\/api\/sesibooking\?tanggal=/i.test(r.url()) && !dariLonceng(r.url()),
  );
  c.cek(singkat(R.reservasi), "timeline booking hari ini", "GET /sesibooking?tanggal= 200", String(res.status()), res.status() === 200);
  const buat = bolehBuatReservasi(izin);
  await tombolPerLebar(page, c, singkat(R.reservasi), "tombol Buat Reservasi Baru", { "Buat Reservasi Baru": buat }, async () => {
    await expect(page.getByText(NAMA_ASET_BOOKING, { exact: true }).first()).toBeVisible({ timeout: 20_000 });
  });
  if (!buat) return;

  const { mulai, selesai, besok } = slotBooking();
  await page.goto(R.buatReservasi);
  await expect(page.getByText("Buat Sesi Booking (Reservasi)")).toBeVisible({ timeout: 20_000 });
  await page.getByRole("combobox").filter({ hasText: "Cari pelanggan..." }).click();
  await page.getByPlaceholder("Cari nama pelanggan...").fill(NAMA_PELANGGAN_BOOKING);
  await page.getByRole("option", { name: NAMA_PELANGGAN_BOOKING }).click();
  await page.getByRole("combobox").filter({ hasText: "Pilih aset" }).click();
  await page.getByRole("option", { name: new RegExp("^" + NAMA_ASET_BOOKING + " \\(") }).click();
  if (besok) {
    await page.getByRole("button", { name: `Tanggal Fasilitas #1, ${teksTanggal(new Date())}` }).click();
    if (mulai.getMonth() !== new Date().getMonth()) await page.getByRole("button", { name: /next month/i }).click();
    await page.locator(`button[data-day="${mulai.getMonth() + 1}/${mulai.getDate()}/${mulai.getFullYear()}"]`).click();
  }
  await expect(page.getByRole("button", { name: `Tanggal Fasilitas #1, ${teksTanggal(mulai)}` })).toBeVisible();
  await page.getByRole("textbox", { name: "Jam Mulai Fasilitas #1 (jam)" }).fill(format(mulai, "HH"));
  await page.getByRole("textbox", { name: "Jam Mulai Fasilitas #1 (menit)" }).fill("00");
  await page.getByRole("button", { name: "1 jam", exact: true }).click();
  const tBuat = tunggu(page, "POST", /\/api\/sesibooking(\?|$)/i);
  await page.getByRole("button", { name: "Proses & Buat Tagihan" }).click();
  const r = await tBuat;
  const body = (await r.json().catch(() => ({}))) as { data?: { penjualanID?: string }; penjualanID?: string };
  const penjualanId = body.data?.penjualanID ?? body.penjualanID ?? "";
  if (penjualanId) d.penjualan.push(penjualanId);
  await c.cekRespons(singkat(R.buatReservasi), "buat reservasi aset fixture", "POST 201, penjualan booking terbentuk", r, {
    cocok: Boolean(penjualanId),
    teks: `penjualan ${penjualanId || "-"}`,
  });
  if (!penjualanId) return;
  await page.waitForURL(`**/dashboard/outlet/penjualan/${penjualanId}`);

  // Timeline: blok booking ini membuka detail penjualannya.
  await page.goto(R.reservasi);
  if (besok) await page.getByRole("button", { name: "Tanggal berikutnya" }).click();
  const tautan = blokBooking(page, mulai, selesai).getByRole("link");
  await expect(tautan).toBeVisible({ timeout: 20_000 });
  const href = await tautan.getAttribute("href");
  c.cek(singkat(R.reservasi), "blok booking di timeline", `tautan ke /penjualan/${penjualanId}`, String(href), href === `/dashboard/outlet/penjualan/${penjualanId}`, await c.foto(`${singkat(R.reservasi)} blok booking`));
  await tautan.click();
  await page.waitForURL(`**/dashboard/outlet/penjualan/${penjualanId}`);

  // Owner membayar Rp1 non-tunai, lalu peran uji menandai selesai.
  await bayarLewatApi(page, owner, penjualanId, d.metodeNonTunai, 1, `${AWALAN} ${peran.id}`);
  const daftar = (await api<(Mentah & { dataPenjualan?: Mentah | null })[]>(page, owner, "GET", "/sesibooking")).data ?? [];
  const booking = daftar.find((b) => idDari(b.dataPenjualan) === penjualanId);
  c.cek("O/penjualan/[id]", "booking milik penjualan terbaca Owner", "ada di GET /sesibooking", booking ? `booking ${idDari(booking)}` : "tidak ada", Boolean(booking));
  await page.reload();
  const tombol = page.getByRole("button", { name: "Tandai Selesai" });
  const harap = izin.includes(IZIN.ubahBooking);
  await expect(page.getByText(NAMA_ASET_BOOKING).first()).toBeVisible({ timeout: 20_000 });
  if (harap) await expect(tombol).toBeVisible({ timeout: 20_000 });
  c.cek("O/penjualan/[id]", "Tandai Selesai booking dibayar", harap ? "tampil" : "tidak tampil", (await tombol.isVisible()) ? "tampil" : "tidak tampil", (await tombol.isVisible()) === harap);
  if (!harap || !booking) return;
  await tombol.click();
  const tTandai = tunggu(page, "PUT", new RegExp(`/api/sesibooking/${idDari(booking)}$`, "i"));
  await page.getByRole("alertdialog").getByRole("button", { name: "Tandai Selesai" }).click();
  const rT = await tTandai;
  const status = (await api<{ status: string }>(page, owner, "GET", "/sesibooking/" + idDari(booking))).data?.status;
  await c.cekRespons("O/penjualan/[id]", "tandai booking selesai", "PUT 200, status Selesai", rT, { cocok: status === "Selesai", teks: `status ${status}` });
}

// --- Diskon ---

async function ujiDiskon(page: Page, peran: PeranTemplate, owner: Auth, c: Catatan) {
  const rute = singkat(R.diskon);
  const aksi = aksiDiskon([...peran.izinDaftar]);
  await page.goto(R.diskon, { waitUntil: "commit" });
  const res = await page.waitForResponse((r) => r.request().method() === "GET" && /\/api\/diskon(\?|$)/i.test(r.url()) && !dariLonceng(r.url()));
  c.cek(rute, "daftar diskon", "GET /diskon 200", String(res.status()), res.status() === 200);
  await tombolPerLebar(page, c, rute, "tombol Tambah Diskon", { "Tambah Diskon": aksi.buat }, async () => {
    await expect(page.getByRole("heading", { name: "Kelola Diskon" })).toBeVisible({ timeout: 20_000 });
  });
  if (!aksi.buat || !aksi.ubah) return;

  const nama = `${AWALAN} Diskon ${peran.id} ${unik()}`;
  await page.getByRole("button", { name: "Tambah Diskon" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Nama Diskon").fill(nama);
  await dialog.getByRole("combobox", { name: "Status" }).click();
  await page.getByRole("option", { name: "Non-Aktif" }).click();
  await dialog.getByLabel("Nilai Potongan").fill("5");
  let t = tunggu(page, "POST", /\/api\/diskon$/i);
  await dialog.getByRole("button", { name: "Simpan Konfigurasi" }).click();
  let r = await t;
  const id = r.status() < 300 ? idDari(((await r.json()) as { data: Mentah }).data) : "";
  const baca = async () => (await api<{ status: string; nilaiDiskon?: number; nilai?: number }>(page, owner, "GET", "/diskon/" + id)).data;
  let x = id ? await baca() : undefined;
  await c.cekRespons(rute, "tambah diskon Non-Aktif", "POST 201, status Non-Aktif", r, { cocok: x?.status === "Non-Aktif", teks: `status ${x?.status}` });
  if (!id) return;
  await expect(dialog).toBeHidden({ timeout: 20_000 });
  await page.getByPlaceholder("Cari nama diskon...").fill(nama);
  await expect(baris(page, nama)).toBeVisible({ timeout: 20_000 });
  await menuPerLebar(page, c, rute, "menu baris diskon Non-Aktif", () => pemicuBaris(page, nama), ["Edit", "Aktifkan"], () =>
    expect(baris(page, nama)).toBeVisible({ timeout: 20_000 }),
  );

  await pemicuBaris(page, nama).click();
  await page.getByRole("menuitem", { name: "Edit", exact: true }).click();
  await expect(dialog.getByLabel("Nilai Potongan")).toHaveValue("5", { timeout: 20_000 });
  await dialog.getByLabel("Nilai Potongan").fill("7");
  t = tunggu(page, "PUT", new RegExp(`/api/diskon/${id}$`, "i"));
  await dialog.getByRole("button", { name: "Simpan Konfigurasi" }).click();
  r = await t;
  x = await baca();
  const nilai = x?.nilaiDiskon ?? x?.nilai;
  await c.cekRespons(rute, "ubah nilai diskon", "PUT 200, nilai 7", r, { cocok: nilai === 7, teks: `nilai ${nilai}` });
  await expect(dialog).toBeHidden({ timeout: 20_000 });

  for (const [aksiMenu, harap] of [["Aktifkan", "Aktif"], ["Nonaktifkan", "Non-Aktif"]] as const) {
    await pemicuBaris(page, nama).click();
    await page.getByRole("menuitem", { name: aksiMenu, exact: true }).click();
    t = tunggu(page, "PUT", new RegExp(`/api/diskon/${id}$`, "i"));
    await page.getByRole("alertdialog").getByRole("button", { name: aksiMenu, exact: true }).click();
    r = await t;
    x = await baca();
    await c.cekRespons(rute, `${aksiMenu.toLowerCase()} diskon`, `PUT 200, status ${harap}`, r, { cocok: x?.status === harap, teks: `status ${x?.status}` });
    await expect(page.getByRole("alertdialog")).toBeHidden({ timeout: 20_000 });
  }
}

// --- Pengaturan dan Profil Toko ---

async function ujiPengaturan(page: Page, peran: PeranTemplate, c: Catatan) {
  const rute = singkat(R.pengaturan);
  await page.goto(R.pengaturan);
  await expect(page.getByRole("heading", { level: 1 }).filter({ hasText: /pengaturan/i }).first()).toBeVisible({ timeout: 20_000 });
  // Akun Toko hanya bagi Owner (level 100); template bawaan berlevel di bawahnya.
  const harap = KARTU_PENGATURAN.filter(([judul, href]) => judul !== "Akun Toko" && boleh(peran, href)).map(([j]) => j);
  for (const lebar of LEBAR) {
    await aturLebar(page, lebar);
    await expect(page.getByRole("heading", { level: 3, name: harap[0] })).toBeVisible({ timeout: 20_000 });
    const tampil: string[] = [];
    for (const [judul] of KARTU_PENGATURAN) if (await page.getByRole("heading", { level: 3, name: judul, exact: true }).isVisible()) tampil.push(judul);
    c.cekDaftar(rute, `kartu sub-laman ${lebar} px`, harap, tampil, await c.foto(`${rute} kartu ${lebar}`));
  }
  await aturLebar(page, 1280);
}

async function ujiProfilToko(page: Page, peran: PeranTemplate, owner: Auth, d: Data, c: Catatan) {
  const rute = singkat(R.toko);
  const izin = peran.izinDaftar;
  const ubahToko = izin.includes(IZIN.ubahTenant);
  const bacaLokasi = izin.includes(IZIN.location);
  const ubahLokasi = bacaLokasi && izin.includes(IZIN.ubahLocation);
  await page.goto(R.toko);
  await expect(page.getByRole("heading", { name: "Profil Toko", exact: true })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByLabel("Nama Toko", { exact: true })).toHaveValue(d.tenant.namaToko, { timeout: 20_000 });
  await tombolPerLebar(
    page,
    c,
    rute,
    "kontrol ubah profil toko",
    { "Simpan Profil Toko": ubahToko, "Simpan Jam Buka": ubahToko, "Simpan Lokasi Outlet": ubahLokasi },
    async () => {
      await expect(page.getByLabel("Nama Toko", { exact: true })).toBeVisible({ timeout: 20_000 });
      if (ubahLokasi) await expect(page.getByLabel("Nama Outlet")).toBeVisible({ timeout: 20_000 });
    },
  );
  const logo = await page.getByLabel("Berkas logo toko").count();
  c.cek(rute, "isian unggah logo", ubahToko ? "ada" : "tidak ada", logo ? "ada" : "tidak ada", Boolean(logo) === ubahToko);
  const tanpaLokasi = await page.getByText("Anda tidak memiliki izin melihat lokasi outlet.").isVisible();
  c.cek(rute, "kartu Lokasi Outlet", bacaLokasi ? "isian lokasi tampil" : "pesan tanpa izin melihat lokasi", tanpaLokasi ? "pesan tanpa izin" : "isian lokasi tampil", tanpaLokasi === !bacaLokasi, await c.foto(`${rute} lokasi`));

  if (ubahLokasi) {
    const radius = page.getByLabel(/radius toleransi absen/i);
    for (const [nilai, label] of [[d.outlet.radiusAbsen === 50 ? 49 : d.outlet.radiusAbsen + 1, "ubah radius absen outlet"], [d.outlet.radiusAbsen, "kembalikan radius absen outlet"]] as const) {
      await radius.fill(String(nilai));
      const t = tunggu(page, "PUT", new RegExp(`/api/location/${d.outlet.id}$`, "i"));
      await page.getByRole("button", { name: "Simpan Lokasi Outlet" }).click();
      const r = await t;
      const baca = (await api<{ radiusAbsen: number }>(page, owner, "GET", "/location/" + d.outlet.id)).data;
      await c.cekRespons(rute, label, `PUT 200, radius ${nilai}`, r, { cocok: baca?.radiusAbsen === nilai, teks: `radius ${baca?.radiusAbsen}` });
      await expect(radius).toHaveValue(String(nilai), { timeout: 20_000 });
    }
  }
  if (!ubahToko) return;

  // Catatan kaki struk diubah lalu dikembalikan lewat form.
  const kaki = page.getByLabel("Catatan Kaki Struk");
  for (const [nilai, label] of [[`${AWALAN} ${peran.id}`, "ubah catatan kaki struk"], [d.tenant.footerStruk ?? "", "kembalikan catatan kaki struk"]] as const) {
    await kaki.fill(nilai);
    const t = tunggu(page, "PUT", new RegExp(`/api/tenant/${d.tenant.id}$`, "i"));
    await page.getByRole("button", { name: "Simpan Profil Toko" }).click();
    const r = await t;
    const baca = await bacaTenant(page, owner, d.tenant.id);
    await c.cekRespons(rute, label, `PUT 200, catatan kaki "${nilai}"`, r, { cocok: (baca.footerStruk ?? "") === nilai, teks: `catatan kaki "${baca.footerStruk ?? ""}"` });
    await expect(kaki).toHaveValue(nilai, { timeout: 20_000 });
  }

  // Jam buka: Senin diubah lewat form; keadaan semula dipulihkan Owner (form tidak dapat kembali ke "belum diatur").
  await page.getByRole("group", { name: "Toko buka kapan?" }).getByRole("button", { name: /^Jam tertentu/ }).click();
  const senin = page.getByRole("list", { name: "Jam buka per hari" }).getByRole("listitem", { name: "Senin", exact: true });
  await senin.getByLabel("Jam buka Senin (jam)").fill("08");
  await senin.getByLabel("Jam buka Senin (menit)").fill("00");
  await senin.getByLabel("Jam tutup Senin (jam)").fill("21");
  await senin.getByLabel("Jam tutup Senin (menit)").fill("00");
  // Mode Jam tertentu mewajibkan setiap hari terisi (spec pengaturan/profil-toko).
  await page.getByRole("button", { name: "Samakan semua hari dengan Senin" }).click();
  let t = tunggu(page, "PUT", new RegExp(`/api/tenant/${d.tenant.id}$`, "i"));
  await page.getByRole("button", { name: "Simpan Jam Buka" }).click();
  let r = await t;
  const jam = (await bacaTenant(page, owner, d.tenant.id)).jamOperasional as { mode?: string; hari?: { status: string; jamBuka?: string; jamTutup?: string }[] } | null;
  const seninTersimpan = jam?.hari?.[1];
  await c.cekRespons(rute, "ubah jam buka tujuh hari", "PUT 200, tujuh hari 08:00 sampai 21:00", r, {
    cocok: jam?.mode === "tertentu" && jam.hari?.length === 7 && jam.hari.every((h) => h.status === "buka" && h.jamBuka === "08:00" && h.jamTutup === "21:00"),
    teks: `mode ${jam?.mode}, Senin ${seninTersimpan?.jamBuka}-${seninTersimpan?.jamTutup}`,
  });
  const kembali = await api(page, owner, "PUT", "/tenant/" + d.tenant.id, { jamOperasional: d.tenant.jamOperasional ?? null });
  c.cek(rute, "kembalikan jam buka (Owner)", "PUT 200", String(kembali.status), kembali.status === 200);

  // Logo uji diunggah lewat kartu Logo Toko; keadaan semula dipulihkan sesudahnya.
  await page.reload();
  await expect(page.getByLabel("Berkas logo toko")).toBeAttached({ timeout: 20_000 });
  t = page.waitForResponse((x) => x.request().method() === "PUT" && /\/api\/tenant\/[0-9a-f]{24}\/logo$/i.test(x.url()));
  await page.getByLabel("Berkas logo toko").setInputFiles({ name: "logo-uji.png", mimeType: "image/png", buffer: PNG_UJI });
  r = await t;
  const logoUrl = (await bacaTenant(page, owner, d.tenant.id)).logoUrl;
  await c.cekRespons(rute, "unggah logo uji", "PUT 200, logoUrl terisi", r, { cocok: Boolean(logoUrl), teks: `logoUrl ${logoUrl}` });
  await expect(page.getByRole("img", { name: "Logo toko saat ini" })).toBeVisible({ timeout: 20_000 });
  if (!d.logoAwal) {
    t = page.waitForResponse((x) => x.request().method() === "DELETE" && /\/api\/tenant\/[0-9a-f]{24}\/logo$/i.test(x.url()));
    await page.getByRole("button", { name: "Hapus logo" }).click();
    r = await t;
    const sesudah = (await bacaTenant(page, owner, d.tenant.id)).logoUrl;
    await c.cekRespons(rute, "hapus logo uji (toko semula tanpa logo)", "DELETE 200, logoUrl kosong", r, { cocok: sesudah === null, teks: `logoUrl ${sesudah}` });
  }
}

// --- Jalankan ---

export async function jalankanPw70(page: Page, peran: PeranTemplate, rekaman: Rekaman): Promise<string[]> {
  const c = new Catatan(page, rekaman);
  const ownerAwal = await bukaDenganAuth(page, "/dashboard");
  const d = await siapkanData(page, ownerAwal);
  const { owner, idNyata } = await masukPeran(page, peran);
  try {
    for (const rute of Object.values(R)) {
      if (!boleh(peran, rute)) await ujiDitolak(page, peran, rute, idNyata, c);
    }
    if (boleh(peran, R.aset)) await ujiMaster(page, peran, owner, c);
    if (boleh(peran, R.reservasi)) await ujiReservasi(page, peran, owner, d, c);
    if (boleh(peran, R.diskon)) await ujiDiskon(page, peran, owner, c);
    if (boleh(peran, R.pengaturan)) await ujiPengaturan(page, peran, c);
    if (boleh(peran, R.toko)) await ujiProfilToko(page, peran, owner, d, c);
  } finally {
    await aturLebar(page, 1280);
    await masukUlang(page);
    const ownerBaru = await bukaDenganAuth(page, "/dashboard");
    for (const id of d.penjualan) await batalkanBooking(page, ownerBaru, id);
    await bersihkanSisaBooking(page, ownerBaru, d.fx);
    await bersihkanMaster(page, ownerBaru);
    await pulihkanToko(page, ownerBaru, d);
  }
  return c.salah;
}

