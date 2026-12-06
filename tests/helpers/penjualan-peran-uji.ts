import { expect, type Locator, type Page, type Response } from "@playwright/test";
import { aksiPenjualan, bolehBatalkanPembayaran } from "../../features/penjualan/izin";
import { aksiPelanggan, bolehHapusPelanggan } from "../../features/pelanggan/izin";
import { aksiMembership } from "../../features/membership/izin";
import { bolehBukaHalaman, bolehLintasOutlet } from "../../lib/auth/permissions";
import { formatRupiah } from "../../lib/format";
import { normalizeId } from "../../lib/api/normalize";
import { saldoAkun } from "./akun-kas-uji";
import { dariLonceng } from "./lonceng-uji";
import { bukaPanelFilter, pilihanPanel, terapkanPanelFilter } from "./filter-uji";
import { masukUlang } from "./masuk-uji";
import {
  NAMA_PRODUK,
  TAKARAN,
  batalkanPenjualanUji,
  bayarLewatApi,
  detailPenjualan,
  pilihDiskon,
  siapkanFixture,
  stokOutlet,
  type Fixture,
  type PenjualanUji,
} from "./penjualan-uji";
import {
  NAMA_DISKON_ITEM,
  batalkanBooking,
  bersihkanSisaBooking,
  buatBooking,
  siapkanDiskonUji,
  siapkanFixtureBooking,
  unik,
} from "./reservasi-uji";
import { api, bukaDenganAuth, type Auth } from "./transfer-uji";
import { masukPeran, type PeranTemplate, type Rekaman } from "./peran-uji";

/*
 * Skenario khusus per peran PW66 (penjualan, pembayaran, pelanggan, dan
 * membership; referensi/peta-uji-peran.md). Owner menyiapkan keadaan data
 * lewat API (penjualan Draft, Belum Bayar, Sebagian, Lunas, dan ber-booking;
 * pelanggan uji), lalu peran uji mengerjakan setiap aksi yang dijanjikan
 * templatenya lewat UI sampai backend menjawab sukses dan datanya berubah.
 * Tombol, menu titik tiga, dan tab dinilai di 1280 dan 390 px terhadap aturan
 * izin web (features/<modul>/izin.ts), yang PW73 cocokkan dengan izin route
 * backend. Data uji dibersihkan Owner sesudahnya: pembayaran dibatalkan lalu
 * penjualan di-void, pelanggan, paket, dan member uji dihapus, dan booking uji
 * dibatalkan.
 */

const DAFTAR = "/dashboard/outlet/penjualan";
const URL_BUAT = `${DAFTAR}/buatPenjualan`;
const URL_PELANGGAN = "/dashboard/outlet/pelanggan";
const URL_MEMBERSHIP = "/dashboard/outlet/membership";
const POLA_DAFTAR = /\/api\/penjualan(\?|$)/i;
const POLA_BAYAR = /\/api\/pembayaran(\?|$)/i;
const polaPenjualan = (id: string) => new RegExp(`/api/penjualan/${id}$`, "i");
export const NAMA_PELANGGAN_PW66 = "E2E Peran Pelanggan PW66";
const AWALAN_PAKET = "E2E Peran Paket PW66";
const AWALAN_PELANGGAN_BARU = "E2E Peran Pelanggan Baru";
const LEBAR = [1280, 390] as const;

type Mentah = { id?: string; _id?: string };
type Metode = { id: string; namaPembayaran: string; kategori: string; isActive: boolean; akunKas?: { id: string } | null };
type PelangganMentah = Mentah & { namaPelanggan: string; isBawaan?: boolean };
const idDari = (x: Mentah | null | undefined) => String(x?.id ?? x?._id ?? "");

/** Pencatat hasil: setiap pemeriksaan masuk rekaman, yang tidak cocok juga ke daftar salah. */
class Catatan {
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

const tunggu = (page: Page, method: string, pola: RegExp) =>
  page.waitForResponse((r) => r.request().method() === method && pola.test(r.url()));

/** Nama kontrol yang tampil dari daftar calon (tombol maupun tautan). */
async function yangTampil(lingkup: Page | Locator, calon: string[]): Promise<string[]> {
  const ada: string[] = [];
  for (const nama of calon) {
    const el = lingkup.getByRole("button", { name: nama, exact: true }).or(lingkup.getByRole("link", { name: nama, exact: true }));
    if (await el.first().isVisible()) ada.push(nama);
  }
  return ada;
}

/** Membuka menu titik tiga, membaca butirnya, lalu menutupnya tanpa memilih. */
async function butirMenu(page: Page, pemicu: Locator): Promise<string[]> {
  await pemicu.click();
  const menu = page.getByRole("menu");
  await expect(menu).toBeVisible();
  const butir = (await menu.getByRole("menuitem").allInnerTexts()).map((t) => t.trim());
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
  return butir;
}

async function aturLebar(page: Page, lebar: number) {
  await page.setViewportSize({ width: lebar, height: lebar > 768 ? 800 : 844 });
}

interface Data {
  fx: Fixture;
  pelangganId: string;
  tunai: Metode;
  nonTunai: Metode;
  draft: PenjualanUji;
  belumBayar: PenjualanUji;
  sebagian: PenjualanUji;
  lunas: PenjualanUji;
  untukMember: PenjualanUji;
  booking: { id: string; penjualanId: string; noReferensi: string };
  bawaan: string;
}

/** Penjualan uji Owner lewat API: Draft (simpanDraft), atau langsung tersimpan Belum Bayar. */
async function penjualanApi(page: Page, owner: Auth, d: Pick<Data, "fx" | "pelangganId">, simpanDraft: boolean) {
  const r = await api<Mentah>(page, owner, "POST", "/penjualan", {
    pelangganID: d.pelangganId,
    jenisTransaksi: "INVOICE",
    jenisPenjualan: "dine-in",
    tanggalTransaksi: new Date().toISOString(),
    itemPenjualan: [{ produkID: d.fx.produkId, jumlah: 1 }],
    locationID: d.fx.outletId,
    keterangan: "E2E Peran PW66",
    simpanDraft,
  });
  expect(r.status, `buat penjualan uji: ${r.pesan}`).toBeLessThan(300);
  return detailPenjualan(page, owner, idDari(r.data));
}

async function siapkanData(page: Page, owner: Auth, ids: string[], bookingIds: string[]): Promise<Data> {
  const fx = await siapkanFixture(page, owner, 50);
  await siapkanDiskonUji(page, owner);

  const pelanggan = (await api<PelangganMentah[]>(page, owner, "GET", "/pelanggan")).data ?? [];
  let pelangganId = idDari(pelanggan.find((p) => p.namaPelanggan === NAMA_PELANGGAN_PW66));
  if (!pelangganId || pelangganId === "undefined") {
    const r = await api<Mentah>(page, owner, "POST", "/pelanggan", {
      namaPelanggan: NAMA_PELANGGAN_PW66,
      tipePelanggan: "umum",
      nomorHp: "0899" + String(Date.now()).slice(-8),
    });
    expect(r.status, `buat pelanggan uji: ${r.pesan}`).toBeLessThan(300);
    pelangganId = idDari(r.data);
  }
  const bawaan = pelanggan.find((p) => p.isBawaan)?.namaPelanggan ?? "";

  // Metode tunai bukan laci mesin kasir dan non-tunai, keduanya berakun kas (PW38).
  const semua = (await api<Metode[]>(page, owner, "GET", "/metodepembayaran")).data ?? [];
  const mesin = (await api<{ akunKasID: string }[]>(page, owner, "GET", "/sesikasir/perangkat")).data ?? [];
  const laci = new Set(mesin.map((m) => m.akunKasID));
  const tunai = semua.find((m) => m.isActive && m.kategori === "tunai" && m.akunKas?.id && !laci.has(m.akunKas.id));
  const nonTunai = semua.find((m) => m.isActive && m.kategori !== "tunai" && m.akunKas?.id);
  expect(tunai, "metode tunai aktif yang bukan laci mesin kasir").toBeTruthy();
  expect(nonTunai, "metode non-tunai aktif").toBeTruthy();

  const dasar = { fx, pelangganId };
  const draft = await penjualanApi(page, owner, dasar, true);
  ids.push(draft.id);
  const belumBayar = await penjualanApi(page, owner, dasar, false);
  ids.push(belumBayar.id);
  const sebagian = await penjualanApi(page, owner, dasar, false);
  ids.push(sebagian.id);
  await bayarLewatApi(page, owner, sebagian.id, nonTunai!.id, Math.floor(sebagian.totalTagihan / 2), "E2E Peran PW66 sebagian");
  const lunas = await penjualanApi(page, owner, dasar, false);
  ids.push(lunas.id);
  await bayarLewatApi(page, owner, lunas.id, nonTunai!.id, lunas.totalTagihan, "E2E Peran PW66 lunas");
  const untukMember = await penjualanApi(page, owner, dasar, false);
  ids.push(untukMember.id);

  // Booking Aktif yang sudah dibayar dan belum lewat jamnya: Tandai Selesai
  // tampil bagi pemegang update-booking (NZ7a).
  const fxBooking = await siapkanFixtureBooking(page, owner);
  await bersihkanSisaBooking(page, owner, fxBooking);
  const mulai = new Date(Date.now() + 3 * 60 * 60 * 1000);
  mulai.setSeconds(0, 0);
  const b = await buatBooking(page, owner, fxBooking, mulai, new Date(mulai.getTime() + 60 * 60 * 1000));
  const penjualanBooking = b.dataPenjualan!.id;
  bookingIds.push(penjualanBooking);
  await bayarLewatApi(page, owner, penjualanBooking, nonTunai!.id, 1, "E2E Peran PW66 booking");
  const noBooking = (await detailPenjualan(page, owner, penjualanBooking)).noReferensi;

  return {
    fx,
    pelangganId,
    tunai: tunai!,
    nonTunai: nonTunai!,
    draft: await detailPenjualan(page, owner, draft.id),
    belumBayar: await detailPenjualan(page, owner, belumBayar.id),
    sebagian: await detailPenjualan(page, owner, sebagian.id),
    lunas: await detailPenjualan(page, owner, lunas.id),
    untukMember,
    booking: { id: b.id, penjualanId: penjualanBooking, noReferensi: noBooking },
    bawaan,
  };
}

/** Membuka daftar penjualan dan mengembalikan respons daftar pertamanya (bukan milik lonceng). */
async function bukaDaftar(page: Page): Promise<Response> {
  // Penunggu dipasang sesudah navigasi ter-commit: panel Dashboard outlet di
  // laman sebelumnya masih meminta GET /penjualan berstatus PAID.
  await page.goto(DAFTAR, { waitUntil: "commit" });
  const res = await page.waitForResponse(
    (r) => r.request().method() === "GET" && POLA_DAFTAR.test(r.url()) && !dariLonceng(r.url()),
  );
  await expect(page.getByRole("heading", { name: "Data Penjualan" }).first()).toBeVisible({ timeout: 15_000 });
  return res;
}

/**
 * Menyaring daftar ke satu nomor referensi lewat kotak cari (kueri server).
 * Respons tidak ditunggu: kunci cari yang sama masih segar di cache saat
 * diulang di lebar lain, sehingga tidak ada permintaan baru.
 */
async function cariNomor(page: Page, noReferensi: string) {
  await page.getByPlaceholder("Cari nomor referensi...").fill(noReferensi);
  await expect(page.getByRole("button", { name: `Aksi penjualan ${noReferensi}` })).toBeVisible({ timeout: 15_000 });
}

const menuHarapan = (p: PenjualanUji, izin: readonly string[]) => {
  const a = aksiPenjualan(p as unknown as Parameters<typeof aksiPenjualan>[0], izin);
  return [
    "Lihat Detail",
    ...(a.bayar ? ["Terima Pembayaran"] : []),
    ...(a.void ? ["Void Penjualan"] : []),
    ...(a.hapus ? ["Hapus Permanen"] : []),
  ];
};

const tombolDetailHarapan = (p: PenjualanUji, izin: readonly string[]) => {
  const a = aksiPenjualan(p as unknown as Parameters<typeof aksiPenjualan>[0], izin);
  return [
    ...(a.finalisasi ? ["Finalisasi Invoice"] : []),
    ...(a.bayar ? ["Terima Pembayaran"] : []),
    ...(a.void ? ["Void Penjualan"] : []),
  ];
};

async function ujiDaftar(page: Page, peran: PeranTemplate, d: Data, c: Catatan) {
  const izin = peran.izinDaftar;
  const rute = "O/penjualan";
  const lintas = bolehLintasOutlet(izin);

  await aturLebar(page, 1280);
  const awal = await bukaDaftar(page);
  const lokasiKirim = new URL(awal.url()).searchParams.get("locationID");
  const pemilih = await page.getByRole("combobox").filter({ hasText: "Semua Outlet" }).isVisible();
  c.cek(
    rute,
    "cakupan lokasi daftar",
    lintas ? "Semua Outlet tanpa locationID, pemilih lokasi tampil" : `locationID outlet tenant ${d.fx.outletId}, tanpa pemilih lokasi`,
    `locationID ${lokasiKirim ?? "(tidak ada)"}, pemilih lokasi ${pemilih ? "tampil" : "tidak tampil"}`,
    lintas ? lokasiKirim === null && pemilih : lokasiKirim === d.fx.outletId && !pemilih,
    await c.foto("daftar-penjualan"),
  );

  for (const lebar of LEBAR) {
    await aturLebar(page, lebar);
    const buat = await page.getByRole("button", { name: "Buat Penjualan", exact: true }).isVisible();
    const harapBuat = bolehBukaHalaman(URL_BUAT, [...izin]);
    c.cek(rute, `tombol Buat Penjualan ${lebar} px`, harapBuat ? "tampil" : "tidak tampil", buat ? "tampil" : "tidak tampil", buat === harapBuat);
  }

  // Panel filter: status Belum Bayar dikirim ke server dan pilnya tampil (FL1a).
  const panel = await bukaPanelFilter(page);
  await pilihanPanel(panel, "Status", "Belum Bayar").click();
  const tFilter = page.waitForResponse(
    (r) =>
      r.request().method() === "GET" &&
      POLA_DAFTAR.test(r.url()) &&
      new URL(r.url()).searchParams.get("statusPenjualan") === "UNPAID" &&
      !dariLonceng(r.url()),
  );
  await terapkanPanelFilter(panel);
  const filter = await tFilter;
  const pil = await page.getByRole("group", { name: "Filter aktif" }).getByRole("button", { name: "Hapus filter Status: Belum Bayar" }).isVisible();
  c.cek(rute, "panel filter status", "statusPenjualan=UNPAID dikirim, dijawab 200, pil tampil", `${filter.status()}, pil ${pil ? "tampil" : "tidak tampil"}`, filter.status() === 200 && pil);
  await bukaDaftar(page);

  // Paginasi server: Next meminta halaman 2.
  await aturLebar(page, 1280);
  const tHal2 = page.waitForResponse(
    (r) => r.request().method() === "GET" && POLA_DAFTAR.test(r.url()) && new URL(r.url()).searchParams.get("page") === "2",
  );
  await page.getByRole("button", { name: "Next", exact: true }).click();
  const hal2 = await tHal2;
  c.cek(rute, "paginasi server", "Next meminta page=2 dan dijawab 200", `page=2 ${hal2.status()}`, hal2.status() === 200);

  // Unduh daftar per bulan (P85).
  await page.getByRole("button", { name: "Unduh", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Unduh daftar penjualan" });
  await expect(dialog).toBeVisible();
  await dialog.getByText("CSV", { exact: true }).click();
  const tUnduh = page.waitForResponse((r) => POLA_DAFTAR.test(r.url()) && new URL(r.url()).searchParams.get("format") === "csv");
  const tBerkas = page.waitForEvent("download");
  await dialog.getByRole("button", { name: "Unduh", exact: true }).click();
  const unduh = await tUnduh;
  const berkas = await tBerkas;
  c.cek(
    rute,
    "unduh daftar per bulan",
    "format=csv dijawab 200 dan berkas terunduh",
    `${unduh.status()} ${berkas.suggestedFilename()}`,
    unduh.status() === 200 && /\.csv$/i.test(berkas.suggestedFilename()),
  );

  // Menu titik tiga setiap keadaan, di 1280 dan 390 px.
  const keadaan: [string, PenjualanUji][] = [
    ["Draft", d.draft],
    ["Belum Bayar", d.belumBayar],
    ["Sebagian", d.sebagian],
    ["Lunas", d.lunas],
  ];
  for (const lebar of LEBAR) {
    await aturLebar(page, lebar);
    await bukaDaftar(page);
    for (const [label, p] of keadaan) {
      await cariNomor(page, p.noReferensi);
      const butir = await butirMenu(page, page.getByRole("button", { name: `Aksi penjualan ${p.noReferensi}` }));
      c.cekDaftar(rute, `menu baris ${label} ${lebar} px`, menuHarapan(p, izin), butir);
    }
  }

  // Klik baris membuka detail (TD1a).
  await aturLebar(page, 1280);
  await bukaDaftar(page);
  await cariNomor(page, d.belumBayar.noReferensi);
  await page.getByRole("row").filter({ hasText: d.belumBayar.noReferensi }).getByText(d.belumBayar.noReferensi).first().click();
  await page.waitForURL(`**${DAFTAR}/${d.belumBayar.id}`);
  c.cek(rute, "klik baris", "membuka detail penjualan", new URL(page.url()).pathname, true);
}

async function bukaDetail(page: Page, id: string, noReferensi: string) {
  await page.goto(`${DAFTAR}/${id}`);
  await expect(page.getByText(noReferensi).first()).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole("region", { name: "Rincian Item" })).toBeVisible();
}

async function ujiDetail(page: Page, peran: PeranTemplate, d: Data, c: Catatan) {
  const izin = peran.izinDaftar;
  const rute = "O/penjualan/[id]";
  const keadaan: [string, PenjualanUji][] = [
    ["Draft", d.draft],
    ["Belum Bayar", d.belumBayar],
    ["Sebagian", d.sebagian],
    ["Lunas", d.lunas],
  ];
  for (const lebar of LEBAR) {
    await aturLebar(page, lebar);
    for (const [label, p] of keadaan) {
      await bukaDetail(page, p.id, p.noReferensi);
      const tampil = await yangTampil(page, ["Finalisasi Invoice", "Terima Pembayaran", "Void Penjualan"]);
      c.cekDaftar(rute, `tombol detail ${label} ${lebar} px`, tombolDetailHarapan(p, izin), tampil, await c.foto(`detail-${label}-${lebar}`));
      if (label === "Lunas") {
        const batal = await page.getByRole("button", { name: "Batalkan" }).count();
        const harap = bolehBatalkanPembayaran({ status: "PAID" }, izin);
        c.cek(rute, `Batalkan pembayaran di riwayat ${lebar} px`, harap ? "tampil" : "tidak tampil", batal ? "tampil" : "tidak tampil", (batal > 0) === harap);
      }
    }
    // Rincian booking tampil bagi setiap pembaca penjualan (pemilik proyek,
    // 6 Desember 2026, PW66); Tandai Selesai hanya bagi update-booking.
    await bukaDetail(page, d.booking.penjualanId, d.booking.noReferensi);
    const bagian = page.getByRole("region", { name: "Sesi booking" });
    const tampilBooking = await bagian.isVisible();
    const tandai = await bagian.getByRole("button", { name: "Tandai Selesai" }).isVisible();
    const harapTandai = izin.includes("update-booking");
    c.cek(
      rute,
      `rincian booking ${lebar} px`,
      `Sesi booking tampil, Tandai Selesai ${harapTandai ? "tampil" : "tidak tampil"}`,
      `Sesi booking ${tampilBooking ? "tampil" : "tidak tampil"}, Tandai Selesai ${tandai ? "tampil" : "tidak tampil"}`,
      tampilBooking && tandai === harapTandai,
      await c.foto(`detail-booking-${lebar}`),
    );
  }
}

/** Isi form buat penjualan dengan pelanggan uji, produk uji, dan diskon item aktif. */
async function buatLewatForm(page: Page): Promise<Response> {
  await page.goto(URL_BUAT);
  await expect(page.getByRole("heading", { name: /buat penjualan/i })).toBeVisible({ timeout: 15_000 });
  await page.getByRole("combobox").filter({ hasText: /pilih pelanggan/i }).click();
  await page.getByPlaceholder("Cari pelanggan...").fill(NAMA_PELANGGAN_PW66);
  await page.getByRole("option", { name: new RegExp(NAMA_PELANGGAN_PW66) }).first().click();
  await expect(page.getByPlaceholder("Cari pelanggan...")).toBeHidden();
  await page.getByRole("combobox").filter({ hasText: /pilih produk/i }).click();
  await page.getByPlaceholder("Cari produk...").fill(NAMA_PRODUK);
  await page.getByRole("option", { name: new RegExp(NAMA_PRODUK) }).first().click();
  await expect(page.getByPlaceholder("Cari produk...")).toBeHidden();
  const jumlah = page.getByLabel(/jumlah/i).first();
  await jumlah.fill("2");
  await jumlah.blur();
  await pilihDiskon(page, "Diskon Produk", NAMA_DISKON_ITEM);
  await page.getByLabel(/keterangan/i).fill(`E2E Peran PW66 ${unik()}`);
  await page.getByLabel(/keterangan/i).press("Enter");
  const dialog = page.getByRole("alertdialog");
  await expect(dialog).toBeVisible();
  const t = tunggu(page, "POST", POLA_DAFTAR);
  await dialog.getByRole("button", { name: /ya, lanjutkan/i }).click();
  return t;
}

async function pilihMetode(page: Page, d: Data, nama: string) {
  const semua = [d.tunai.namaPembayaran, d.nonTunai.namaPembayaran].map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  await page
    .getByRole("combobox")
    .filter({ hasText: new RegExp(["pilih metode", ...semua].join("|"), "i") })
    .click();
  await page.getByRole("option", { name: nama, exact: true }).click();
}

async function ujiAksiPenjualan(page: Page, peran: PeranTemplate, owner: Auth, d: Data, ids: string[], c: Catatan) {
  const izin = peran.izinDaftar;
  const punya = (n: string) => izin.includes(n);
  await aturLebar(page, 1280);
  let milikPeran: PenjualanUji | null = null;

  if (punya("create-penjualan")) {
    const res = await buatLewatForm(page);
    const body = await res.json().catch(() => ({}));
    milikPeran = body?.data ? normalizeId(body.data as PenjualanUji) : null;
    if (milikPeran?.id) ids.push(milikPeran.id);
    const kiriman = res.request().postDataJSON() as { pelangganID: string; itemPenjualan: { diskonItem?: string[] }[]; simpanDraft: boolean };
    await c.cekRespons("O/penjualan/buatPenjualan", "buat penjualan dengan pelanggan dan diskon aktif", "POST 201, Draft, pelanggan dan diskon item terkirim", res, {
      cocok:
        res.status() === 201 &&
        kiriman.pelangganID === d.pelangganId &&
        (kiriman.itemPenjualan[0]?.diskonItem?.length ?? 0) === 1 &&
        milikPeran?.statusPenjualan === "DRAFT",
      teks: `status ${milikPeran?.statusPenjualan}, diskonItem ${JSON.stringify(kiriman.itemPenjualan[0]?.diskonItem ?? [])}`,
    });
  }

  if (milikPeran?.id && punya("update-penjualan")) {
    const stokAwal = await stokOutlet(page, owner, d.fx);
    await bukaDetail(page, milikPeran.id, milikPeran.noReferensi);
    await page.getByRole("button", { name: /finalisasi invoice/i }).click();
    const t = tunggu(page, "PUT", polaPenjualan(milikPeran.id));
    await page.getByRole("button", { name: /ya, finalisasi transaksi/i }).click();
    const res = await t;
    milikPeran = await detailPenjualan(page, owner, milikPeran.id);
    const stokAkhir = await stokOutlet(page, owner, d.fx);
    await c.cekRespons("O/penjualan/[id]", "finalisasi invoice Draft", "PUT 200, Belum Bayar, stok bahan berkurang sesuai resep", res, {
      cocok: milikPeran.statusPenjualan === "UNPAID" && stokAkhir === stokAwal - 2 * TAKARAN,
      teks: `status ${milikPeran.statusPenjualan}, stok bahan ${stokAwal} menjadi ${stokAkhir}`,
    });
  }

  if (milikPeran?.statusPenjualan === "UNPAID" && punya("create-pembayaran")) {
    // Terima Pembayaran dari detail, non-tunai sebagian.
    await bukaDetail(page, milikPeran.id, milikPeran.noReferensi);
    await page.getByRole("button", { name: /terima pembayaran/i }).click();
    await page.waitForURL(`**${DAFTAR}/${milikPeran.id}/pembayaran`);
    const sebagian = Math.floor(milikPeran.totalTagihan / 2);
    await pilihMetode(page, d, d.nonTunai.namaPembayaran);
    await expect(page.getByLabel(/uang diterima/i)).toHaveCount(0);
    await page.getByLabel(/jumlah bayar/i).fill(String(sebagian));
    await page.getByRole("button", { name: /proses pembayaran/i }).click();
    let t = tunggu(page, "POST", POLA_BAYAR);
    await page.getByRole("alertdialog").getByRole("button", { name: /ya, catat pembayaran/i }).click();
    let res = await t;
    milikPeran = await detailPenjualan(page, owner, milikPeran.id);
    await c.cekRespons("O/penjualan/[id]/pembayaran", "pembayaran non-tunai memilih metode", "POST 201, tanpa isian uang diterima, status Sebagian", res, {
      cocok: res.status() === 201 && milikPeran.statusPenjualan === "PARTIAL",
      teks: `status ${milikPeran.statusPenjualan}`,
    });

    // Pelunasan tunai dengan uang diterima dan kembalian; kas sebesar jumlah bayar (PW38).
    const sisa = milikPeran.sisaTagihan;
    const diterima = sisa + 5000;
    const saldoAwal = await saldoAkun(page, owner, d.tunai.akunKas!.id);
    await page.goto(`${DAFTAR}/${milikPeran.id}/pembayaran`);
    await pilihMetode(page, d, d.tunai.namaPembayaran);
    await page.getByLabel(/jumlah bayar/i).fill(String(sisa));
    await page.getByLabel(/uang diterima/i).fill(String(diterima));
    await page.getByRole("button", { name: /proses pembayaran/i }).click();
    const dialog = page.getByRole("alertdialog");
    const teksKembalian = `Uang diterima ${formatRupiah(diterima)}, kembalian ${formatRupiah(5000)}.`;
    const kembalianTampil = await dialog.getByText(teksKembalian).isVisible();
    t = tunggu(page, "POST", POLA_BAYAR);
    await dialog.getByRole("button", { name: /ya, catat pembayaran/i }).click();
    res = await t;
    milikPeran = await detailPenjualan(page, owner, milikPeran.id);
    const saldoAkhir = await saldoAkun(page, owner, d.tunai.akunKas!.id);
    await c.cekRespons(
      "O/penjualan/[id]/pembayaran",
      "pembayaran tunai dengan uang diterima dan kembalian",
      "POST 201, kembalian di konfirmasi, status Lunas, kas tunai bertambah sebesar jumlah bayar",
      res,
      {
        cocok: res.status() === 201 && kembalianTampil && milikPeran.statusPenjualan === "PAID" && saldoAkhir === saldoAwal + sisa,
        teks: `kembalian ${kembalianTampil ? "tampil" : "tidak tampil"}, status ${milikPeran.statusPenjualan}, kas ${saldoAwal} menjadi ${saldoAkhir}`,
      },
    );
  }

  // Hasil yang dijanjikan, tidak diturunkan dari izin template: peran yang
  // membuat penjualan dan menerima pembayaran menyelesaikan penjualan
  // buatannya sendiri sampai Lunas di web (peta PW61; TR7a, pemilik proyek
  // 6 Desember 2026). Sebelum TR7a, Kasir berhenti di Draft.
  if (punya("create-penjualan") && punya("create-pembayaran")) {
    const status = milikPeran?.statusPenjualan ?? "(tidak dibuat)";
    c.cek(
      "O/penjualan/buatPenjualan",
      "penjualan buatan sendiri sampai Lunas",
      "Draft difinalisasi lalu dibayar lunas oleh peran yang sama (status PAID)",
      `status akhir ${status}`,
      status === "PAID",
    );
  }

  if (milikPeran?.statusPenjualan === "PAID" && punya("update-pembayaran")) {
    await bukaDetail(page, milikPeran.id, milikPeran.noReferensi);
    let terakhir: Response | null = null;
    for (const sisa of [1, 0]) {
      await page.getByRole("button", { name: "Batalkan" }).first().click();
      const dialog = page.getByRole("alertdialog");
      await dialog.getByLabel(/alasan/i).fill("E2E Peran PW66 batal");
      const t = tunggu(page, "PUT", /\/api\/pembayaran\/[a-f0-9]{24}$/i);
      await dialog.getByRole("button", { name: /ya, batalkan pembayaran/i }).click();
      terakhir = await t;
      await expect(dialog).toBeHidden();
      await expect(page.getByRole("button", { name: "Batalkan" })).toHaveCount(sisa);
    }
    milikPeran = await detailPenjualan(page, owner, milikPeran.id);
    await c.cekRespons("O/penjualan/[id]", "batalkan pembayaran Lunas dari riwayat", "PUT 200, kedua pembayaran VOID, status kembali Belum Bayar", terakhir!, {
      cocok: milikPeran.statusPenjualan === "UNPAID" && (milikPeran.pembayaran ?? []).every((p) => p.status === "VOID"),
      teks: `status ${milikPeran.statusPenjualan}, pembayaran ${(milikPeran.pembayaran ?? []).map((p) => p.status).join("/")}`,
    });
  }

  if (punya("update-penjualan")) {
    // Void Belum Bayar tanpa pembayaran dari menu baris daftar.
    await bukaDaftar(page);
    await cariNomor(page, d.belumBayar.noReferensi);
    await page.getByRole("button", { name: `Aksi penjualan ${d.belumBayar.noReferensi}` }).click();
    await page.getByRole("menuitem", { name: "Void Penjualan" }).click();
    const dialog = page.getByRole("alertdialog");
    await dialog.getByLabel(/alasan/i).fill("E2E Peran PW66 void");
    const t = tunggu(page, "PUT", polaPenjualan(d.belumBayar.id));
    await dialog.getByRole("button", { name: /ya, void penjualan/i }).click();
    const res = await t;
    const sesudah = await detailPenjualan(page, owner, d.belumBayar.id);
    await c.cekRespons("O/penjualan", "void Belum Bayar dari menu baris", "PUT 200, status VOID", res, {
      cocok: sesudah.statusPenjualan === "VOID",
      teks: `status ${sesudah.statusPenjualan}`,
    });
  }

  if (punya("delete-penjualan")) {
    await bukaDaftar(page);
    await cariNomor(page, d.draft.noReferensi);
    await page.getByRole("button", { name: `Aksi penjualan ${d.draft.noReferensi}` }).click();
    await page.getByRole("menuitem", { name: "Hapus Permanen" }).click();
    const t = tunggu(page, "DELETE", polaPenjualan(d.draft.id));
    await page.getByRole("alertdialog").getByRole("button", { name: "Hapus Permanen" }).click();
    const res = await t;
    const baca = await api(page, owner, "GET", `/penjualan/${d.draft.id}`);
    await c.cekRespons("O/penjualan", "hapus Draft dari menu baris", "DELETE 200, penjualan tidak ada lagi (404)", res, {
      cocok: baca.status === 404,
      teks: `GET sesudahnya ${baca.status}`,
    });
  }

  if (punya("update-booking")) {
    await bukaDetail(page, d.booking.penjualanId, d.booking.noReferensi);
    const bagian = page.getByRole("region", { name: "Sesi booking" });
    await bagian.getByRole("button", { name: "Tandai Selesai" }).click();
    const t = tunggu(page, "PUT", /\/api\/sesibooking\/[a-f0-9]{24}$/i);
    await page.getByRole("alertdialog").getByRole("button", { name: "Tandai Selesai" }).click();
    const res = await t;
    await c.cekRespons("O/penjualan/[id]", "Tandai Selesai booking yang sudah dibayar", "PUT 200 berstatus Selesai", res, {
      cocok: JSON.stringify(res.request().postDataJSON()) === JSON.stringify({ status: "Selesai" }),
      teks: `body ${JSON.stringify(res.request().postDataJSON())}`,
    });
  }
}

async function bukaPelanggan(page: Page) {
  await page.goto(URL_PELANGGAN);
  await expect(page.getByRole("heading", { name: "Manajemen Pelanggan" })).toBeVisible({ timeout: 15_000 });
}

async function cariPelanggan(page: Page, nama: string): Promise<Locator> {
  await page.getByPlaceholder("Cari nama pelanggan...").fill(nama);
  const baris = page.getByRole("row").filter({ hasText: nama });
  await expect(baris.first()).toBeVisible({ timeout: 15_000 });
  return baris.first();
}

async function menuPelanggan(page: Page, baris: Locator): Promise<string[]> {
  const pemicu = baris.getByRole("button", { name: "Buka menu" });
  if (!(await pemicu.isVisible())) return [];
  return butirMenu(page, pemicu);
}

async function ujiPelanggan(page: Page, peran: PeranTemplate, owner: Auth, d: Data, c: Catatan) {
  const izin = [...peran.izinDaftar];
  const aksi = aksiPelanggan(izin);
  const rute = "O/pelanggan";
  const harapMenu = (bawaan: boolean) => [
    ...(aksi.ubah ? ["Edit"] : []),
    ...(bolehHapusPelanggan(aksi.hapus, { isBawaan: bawaan }) ? ["Hapus"] : []),
  ];
  for (const lebar of LEBAR) {
    await aturLebar(page, lebar);
    await bukaPelanggan(page);
    const panel = await page.getByRole("heading", { name: "Tambah Pelanggan Cepat" }).isVisible();
    c.cek(rute, `panel Tambah Pelanggan Cepat ${lebar} px`, aksi.buat ? "tampil" : "tidak tampil", panel ? "tampil" : "tidak tampil", panel === aksi.buat);
    const baris = await cariPelanggan(page, NAMA_PELANGGAN_PW66);
    c.cekDaftar(rute, `cari dan menu baris pelanggan uji ${lebar} px`, harapMenu(false), await menuPelanggan(page, baris), await c.foto(`pelanggan-${lebar}`));
    if (d.bawaan) {
      // Nama bawaan juga dapat muncul di baris lain; baris bawaan berlencana "Bawaan".
      await cariPelanggan(page, d.bawaan);
      const barisBawaan = page.getByRole("row").filter({ hasText: d.bawaan }).filter({ hasText: "Bawaan" }).first();
      await expect(barisBawaan).toBeVisible();
      c.cekDaftar(rute, `menu baris pelanggan bawaan ${lebar} px (tanpa Hapus, B218)`, harapMenu(true), await menuPelanggan(page, barisBawaan));
    }
  }

  await aturLebar(page, 1280);
  if (!aksi.buat) return;
  await bukaPelanggan(page);
  const nama = `${AWALAN_PELANGGAN_BARU} ${unik()}`;
  await page.getByLabel(/^Nama Pelanggan/).fill(nama);
  await page.getByLabel(/^Nomor WhatsApp/).fill("08" + String(Date.now()).slice(-10));
  await page.getByRole("button", { name: "Simpan Pelanggan" }).click();
  const tPost = tunggu(page, "POST", /\/api\/pelanggan$/i);
  await page.getByRole("alertdialog").getByRole("button", { name: "Ya, Simpan" }).click();
  const post = await tPost;
  await c.cekRespons(rute, "tambah pelanggan", "POST 201 dan pelanggan tampil di daftar", post, {
    cocok: await (await cariPelanggan(page, nama)).isVisible(),
    teks: nama,
  });

  let namaKini = nama;
  if (aksi.ubah) {
    const namaBaru = `${nama} Ubah`;
    await (await cariPelanggan(page, nama)).getByRole("button", { name: "Buka menu" }).click();
    await page.getByRole("menuitem", { name: "Edit" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByPlaceholder("Misal: Budi Santoso").fill(namaBaru);
    const tPut = tunggu(page, "PUT", /\/api\/pelanggan\/[a-f0-9]{24}$/i);
    await dialog.getByRole("button", { name: "Simpan Perubahan" }).click();
    const put = await tPut;
    await expect(dialog).toBeHidden({ timeout: 15_000 });
    namaKini = namaBaru;
    await c.cekRespons(rute, "ubah pelanggan", "PUT 200 dan nama baru tampil", put, {
      cocok: await (await cariPelanggan(page, namaBaru)).isVisible(),
      teks: namaBaru,
    });
  }

  if (aksi.hapus) {
    await (await cariPelanggan(page, namaKini)).getByRole("button", { name: "Buka menu" }).click();
    await page.getByRole("menuitem", { name: "Hapus" }).click();
    const tDel = tunggu(page, "DELETE", /\/api\/pelanggan\/[a-f0-9]{24}$/i);
    await page.getByRole("alertdialog").getByRole("button", { name: "Hapus", exact: true }).click();
    const del = await tDel;
    await page.getByPlaceholder("Cari nama pelanggan...").fill(namaKini);
    await expect(page.getByRole("row").filter({ hasText: namaKini })).toHaveCount(0, { timeout: 15_000 });
    await c.cekRespons(rute, "hapus pelanggan bukan bawaan", "DELETE 200 dan pelanggan hilang dari daftar", del, { cocok: true, teks: namaKini });
  }
}

async function bukaMembership(page: Page) {
  await page.goto(URL_MEMBERSHIP);
  await expect(page.getByRole("heading", { name: "Manajemen Membership" })).toBeVisible({ timeout: 15_000 });
}

async function ujiMembership(page: Page, peran: PeranTemplate, owner: Auth, d: Data, c: Catatan) {
  const izin = [...peran.izinDaftar];
  const aksi = aksiMembership(izin);
  const rute = "O/membership";
  const harapTab = [...(aksi.bacaMember ? ["Member"] : []), ...(aksi.bacaPaket ? ["Paket"] : [])];
  for (const lebar of LEBAR) {
    await aturLebar(page, lebar);
    await bukaMembership(page);
    const tab = (await page.getByRole("tablist", { name: "Membership" }).getByRole("tab").allInnerTexts()).map((t) => t.trim());
    c.cekDaftar(rute, `tab ${lebar} px`, harapTab, tab, await c.foto(`membership-${lebar}`));
    if (aksi.bacaMember) {
      await page.getByRole("tab", { name: "Member" }).click();
      const daftarkan = await page.getByRole("button", { name: "Daftarkan Member" }).isVisible();
      c.cek(rute, `tombol Daftarkan Member ${lebar} px`, aksi.daftarkan ? "tampil" : "tidak tampil", daftarkan ? "tampil" : "tidak tampil", daftarkan === aksi.daftarkan);
    }
    if (aksi.bacaPaket) {
      await page.getByRole("tab", { name: "Paket" }).click();
      const tambah = await page.getByRole("button", { name: "Tambah Paket" }).first().isVisible();
      c.cek(rute, `tombol Tambah Paket ${lebar} px`, aksi.buatPaket ? "tampil" : "tidak tampil", tambah ? "tampil" : "tidak tampil", tambah === aksi.buatPaket);
    }
  }

  await aturLebar(page, 1280);
  if (!aksi.buatPaket) return;
  await bukaMembership(page);
  const nama = `${AWALAN_PAKET} ${unik()}`;
  await page.getByRole("tab", { name: "Paket" }).click();
  await page.getByRole("button", { name: "Tambah Paket" }).first().click();
  let dialog = page.getByRole("dialog");
  await dialog.getByLabel("Nama paket *").fill(nama);
  await dialog.getByLabel("Harga (Rp) *").fill("100000");
  await dialog.getByLabel("Durasi (hari) *").fill("30");
  const tPost = tunggu(page, "POST", /\/api\/paketmembership$/i);
  await dialog.getByRole("button", { name: "Simpan" }).click();
  const post = await tPost;
  await expect(dialog).toBeHidden({ timeout: 15_000 });
  const kartu = page.getByRole("article", { name: `Paket ${nama}` });
  await c.cekRespons(rute, "tambah paket", "POST 201 dan kartu paket tampil", post, { cocok: await kartu.isVisible(), teks: nama });

  const harapMenuPaket = [
    ...(aksi.ubahPaket ? ["Ubah", "Nonaktifkan"] : []),
    ...(aksi.hapusPaket ? ["Hapus"] : []),
  ];
  c.cekDaftar(rute, "menu paket aktif", harapMenuPaket, await butirMenu(page, kartu.getByRole("button", { name: `Aksi paket ${nama}` })));

  if (aksi.ubahPaket) {
    await kartu.getByRole("button", { name: `Aksi paket ${nama}` }).click();
    await page.getByRole("menuitem", { name: "Ubah" }).click();
    dialog = page.getByRole("dialog");
    await dialog.getByLabel("Harga (Rp) *").fill("120000");
    const tPut = tunggu(page, "PUT", /\/api\/paketmembership\//i);
    await dialog.getByRole("button", { name: "Simpan" }).click();
    const put = await tPut;
    await expect(dialog).toBeHidden({ timeout: 15_000 });
    await c.cekRespons(rute, "ubah harga paket", "PUT 200 berisi harga saja, harga baru tampil", put, {
      cocok: JSON.stringify(put.request().postDataJSON()) === JSON.stringify({ harga: 120_000 }),
      teks: `body ${JSON.stringify(put.request().postDataJSON())}`,
    });
  }

  if (aksi.daftarkan) {
    await page.getByRole("tab", { name: "Member" }).click();
    await page.getByRole("button", { name: "Daftarkan Member" }).click();
    dialog = page.getByRole("dialog");
    await dialog.getByRole("combobox", { name: "Pelanggan *" }).click();
    await page.getByPlaceholder("Cari nama pelanggan...").last().fill(NAMA_PELANGGAN_PW66);
    await page.getByRole("option", { name: new RegExp(`^${NAMA_PELANGGAN_PW66}`) }).first().click();
    await dialog.getByText(nama, { exact: true }).click();
    await dialog.getByText(d.untukMember.noReferensi, { exact: true }).click();
    const tMember = tunggu(page, "POST", /\/api\/membership$/i);
    await dialog.getByRole("button", { name: "Daftarkan" }).click();
    const member = await tMember;
    await expect(dialog).toBeHidden({ timeout: 15_000 });
    const baris = page.getByRole("row").filter({ hasText: nama });
    await c.cekRespons(rute, "daftarkan member dari penjualan pelanggan", "POST 201 dan baris member tampil", member, {
      cocok: await baris.isVisible(),
      teks: `${NAMA_PELANGGAN_PW66}, ${d.untukMember.noReferensi}`,
    });

    const harapMenuMember = [...(aksi.ubahMember ? ["Ubah"] : []), ...(aksi.hapusMember ? ["Hapus"] : [])];
    c.cekDaftar(rute, "menu baris member", harapMenuMember, await butirMenu(page, baris.getByRole("button", { name: /^Aksi membership/ })));

    if (aksi.ubahMember) {
      await baris.getByRole("button", { name: /^Aksi membership/ }).click();
      await page.getByRole("menuitem", { name: "Ubah" }).click();
      await dialog.getByRole("button", { name: /^Tanggal mulai/ }).click();
      await page.getByRole("button", { name: /next month/i }).click();
      const bulanDepan = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1);
      await page.getByRole("grid").locator(`button[data-day="${bulanDepan.getMonth() + 1}/1/${bulanDepan.getFullYear()}"]`).click();
      const tPut = tunggu(page, "PUT", /\/api\/membership\//i);
      await dialog.getByRole("button", { name: "Simpan Perubahan" }).click();
      const put = await tPut;
      await expect(dialog).toBeHidden({ timeout: 15_000 });
      await c.cekRespons(rute, "ubah tanggal mulai member", "PUT 200 berisi tanggalMulai saja", put, {
        cocok: Object.keys(put.request().postDataJSON()).join() === "tanggalMulai",
        teks: `field ${Object.keys(put.request().postDataJSON()).join()}`,
      });
    }

    if (aksi.hapusMember) {
      await baris.getByRole("button", { name: /^Aksi membership/ }).click();
      await page.getByRole("menuitem", { name: "Hapus" }).click();
      const tDel = tunggu(page, "DELETE", /\/api\/membership\//i);
      await page.getByRole("alertdialog").getByRole("button", { name: "Hapus" }).click();
      const del = await tDel;
      await expect(baris).toHaveCount(0, { timeout: 15_000 });
      await c.cekRespons(rute, "hapus member", "DELETE 200 dan baris hilang", del, { cocok: true, teks: nama });
    }
    await page.getByRole("tab", { name: "Paket" }).click();
  }

  if (aksi.ubahPaket) {
    await kartu.getByRole("button", { name: `Aksi paket ${nama}` }).click();
    const tPut = tunggu(page, "PUT", /\/api\/paketmembership\//i);
    await page.getByRole("menuitem", { name: "Nonaktifkan" }).click();
    const put = await tPut;
    await expect(kartu).toContainText("Non-Aktif", { timeout: 15_000 });
    await c.cekRespons(rute, "nonaktifkan paket", "PUT 200 dan kartu Non-Aktif", put, { cocok: true, teks: nama });
  }

  if (aksi.hapusPaket) {
    await kartu.getByRole("button", { name: `Aksi paket ${nama}` }).click();
    await page.getByRole("menuitem", { name: "Hapus" }).click();
    const tDel = tunggu(page, "DELETE", /\/api\/paketmembership\//i);
    await page.getByRole("alertdialog").getByRole("button", { name: "Hapus" }).click();
    const del = await tDel;
    await expect(kartu).toHaveCount(0, { timeout: 15_000 });
    await c.cekRespons(rute, "hapus paket", "DELETE 200 dan kartu hilang", del, { cocok: true, teks: nama });
  }
}

/** Sisa data uji peran: member dan paket berawalan PW66, lalu pelanggan baru. */
async function bersihkanSisa(page: Page, owner: Auth) {
  type Member = Mentah & { paketMembership?: { namaPaket: string } | null };
  for (const m of (await api<Member[]>(page, owner, "GET", "/membership")).data ?? []) {
    if (m.paketMembership?.namaPaket.startsWith(AWALAN_PAKET)) {
      const r = await api(page, owner, "DELETE", `/membership/${idDari(m)}`);
      expect.soft(r.status, `hapus member uji: ${r.pesan}`).toBeLessThan(300);
    }
  }
  for (const p of (await api<(Mentah & { namaPaket: string })[]>(page, owner, "GET", "/paketmembership")).data ?? []) {
    if (p.namaPaket.startsWith(AWALAN_PAKET)) {
      const r = await api(page, owner, "DELETE", `/paketmembership/${idDari(p)}`);
      expect.soft(r.status, `hapus paket uji: ${r.pesan}`).toBeLessThan(300);
    }
  }
  for (const p of (await api<PelangganMentah[]>(page, owner, "GET", "/pelanggan")).data ?? []) {
    if (p.namaPelanggan.startsWith(AWALAN_PELANGGAN_BARU)) {
      const r = await api(page, owner, "DELETE", `/pelanggan/${idDari(p)}`);
      expect.soft(r.status, `hapus pelanggan uji: ${r.pesan}`).toBeLessThan(300);
    }
  }
}

/**
 * Menjalankan skenario PW66 untuk satu template: menyiapkan data sebagai
 * Owner, berpindah ke peran uji, menguji setiap rute PW66 yang terbuka bagi
 * template itu, lalu membersihkan data sebagai Owner. Mengembalikan daftar
 * pemeriksaan yang tidak cocok.
 */
export async function jalankanPw66(page: Page, peran: PeranTemplate, rekaman: Rekaman): Promise<string[]> {
  const c = new Catatan(page, rekaman);
  const ids: string[] = [];
  const bookingIds: string[] = [];
  const ownerAwal = await bukaDenganAuth(page, "/dashboard");
  await bersihkanSisa(page, ownerAwal);
  const d = await siapkanData(page, ownerAwal, ids, bookingIds);
  const { owner } = await masukPeran(page, peran);
  const izin = [...peran.izinDaftar];
  try {
    await ujiDaftar(page, peran, d, c);
    await ujiDetail(page, peran, d, c);
    await ujiAksiPenjualan(page, peran, owner, d, ids, c);
    if (izin.includes("read-pelanggan")) await ujiPelanggan(page, peran, owner, d, c);
    if (aksiMembership(izin).bacaMember || aksiMembership(izin).bacaPaket) await ujiMembership(page, peran, owner, d, c);
  } finally {
    await aturLebar(page, 1280);
    await masukUlang(page);
    const ownerBaru = await bukaDenganAuth(page, "/dashboard");
    await bersihkanSisa(page, ownerBaru);
    for (const id of ids) await batalkanPenjualanUji(page, ownerBaru, id);
    for (const id of bookingIds) await batalkanBooking(page, ownerBaru, id);
  }
  return c.salah;
}
