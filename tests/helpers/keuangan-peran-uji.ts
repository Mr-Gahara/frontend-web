import { expect, type Page, type Response } from "@playwright/test";
import { aksiAkunKas } from "../../features/akun-kas/izin";
import { aksiBeban } from "../../features/beban-operasional/izin";
import { aksiKategoriBeban } from "../../features/kategori-beban/izin";
import { aksiTransfer } from "../../features/jurnal-transfer/izin";
import { aksiPajak } from "../../features/pajak/izin";
import { aksiMetodePembayaran } from "../../features/metode-pembayaran/izin";
import { bolehKelolaMesinKasir } from "../../features/sesi-kasir/izin";
import { IZIN, bolehBukaHalaman, bolehBukaRute } from "../../lib/auth/permissions";
import { normalizeId } from "../../lib/api/normalize";
import { daftarAkun, pilihAkun, saldoAkun, type AkunKasUji } from "./akun-kas-uji";
import { KATEGORI_FIXTURE, pastikanKategoriFixture } from "./beban-uji";
import { bukaPanelFilter } from "./filter-uji";
import { masukUlang } from "./masuk-uji";
import { NAMA_PRODUK_UJI, isiFormPajak, lepasSemuaRelasi, pastikanProdukUji, pemicu } from "./pajak-uji";
import { batalkanPenjualanUji, siapkanFixture, type Fixture } from "./penjualan-uji";
import { masukPeran, type PeranTemplate, type Rekaman } from "./peran-uji";
import { unik } from "./reservasi-uji";
import {
  NAMA_LACI_UJI,
  PERANGKAT_UJI,
  bersihkanMesinUji,
  bukaKasirLewatAplikasi,
  daftarMesin,
  detailSesi,
  sesiAplikasi,
  sesiBuka,
  siapkanLaciUji,
  tungguBatasHitungan,
  type SesiKasirMentah,
} from "./sesi-kasir-uji";
import { Catatan, LEBAR, aturLebar, butirMenu, tunggu, yangTampil } from "./skenario-peran-uji";
import { api, bukaDenganAuth, type Auth } from "./transfer-uji";

/*
 * Skenario khusus per peran PW67 (keuangan, laporan, pajak, metode
 * pembayaran, kategori beban, Mesin Kasir, dan Laporan Tutup Kasir;
 * referensi/peta-uji-peran.md). Owner menyiapkan keadaan data lewat API
 * (kategori beban fixture, akun sumber bersaldo, produk pajak uji, dan mesin
 * kasir uji dengan kasir buka), lalu peran uji mengerjakan setiap aksi yang
 * dijanjikan templatenya lewat UI sampai backend menjawab sukses dan datanya
 * berubah. Tombol, tautan, menu titik tiga, dan tab dinilai di 1280 dan 390
 * px terhadap aturan izin web (features/<modul>/izin.ts) dan bolehBukaRute.
 * Hasil yang dijanjikan tetapi tidak diturunkan dari izin template (pelajaran
 * PW66) dinilai tersendiri, misalnya Kasir wajib membuka kasir di aplikasi
 * (TR8a). Data uji berawalan "E2E Peran PW67" dibersihkan Owner sesudahnya.
 */

const O = "/dashboard/outlet";
const R = {
  pengeluaran: `${O}/pengeluaran`,
  catatBeban: `${O}/pengeluaran/catatBeban`,
  akunkas: `${O}/keuangan/akunkas`,
  buatAkun: `${O}/keuangan/akunkas/buatAkunKas`,
  ubahAkun: `${O}/keuangan/akunkas/[id]/ubah`,
  pindahDana: `${O}/keuangan/akunkas/pindahDana`,
  mutasi: `${O}/keuangan/mutasiArusKas`,
  labaRugi: `${O}/keuangan/ringkasanLabaRugi`,
  arusKas: `${O}/keuangan/arusKas`,
  metodeLaporan: `${O}/keuangan/pembayaranMetode`,
  mesinKasir: `${O}/keuangan/mesinKasir`,
  rincianSesi: `${O}/keuangan/mesinKasir/[id]`,
  laporanKasir: `${O}/keuangan/laporanTutupKasir`,
  laporanPeriode: `${O}/keuangan/laporanTutupKasir/[id]`,
  belanja: `${O}/keuangan/belanjaStok`,
  pajak: `${O}/pengaturan/pajak`,
  metode: `${O}/pengaturan/metodePembayaran`,
  buatMetode: `${O}/pengaturan/metodePembayaran/buatMetodePembayaran`,
  ubahMetode: `${O}/pengaturan/metodePembayaran/[id]`,
  kategoriBeban: `${O}/pengaturan/kategoriBeban`,
} as const;

const AWALAN = "E2E Peran PW67";
const NAMA_MESIN = `${AWALAN} Mesin`;
/** Perangkat aplikasi pengguna "E2E Peran Kasir" untuk bukti TR8a; perangkat pertama pengguna otomatis TRUSTED. */
const PERANGKAT_KASIR = { installationId: "E2E-PERAN-KASIR-DEVICE-001", nama: "E2E HP Peran Kasir" } as const;

type Mentah = { id?: string; _id?: string };
const idDari = (x: Mentah | null | undefined) => String(x?.id ?? x?._id ?? "");
const jsonData = async <T>(r: Response) => normalizeId(((await r.json()) as { data: T }).data) as T;

interface Data {
  sumber: AkunKasUji;
  produkPajak: { id: string };
  /** Kasir buka di mesin uji Owner (pemegang read-sesi-kasir). */
  sesi?: SesiKasirMentah;
  laciId?: string;
  fx?: Fixture;
}

interface Jejak {
  akunBaru?: string;
  penjualan: string[];
}

function boleh(peran: PeranTemplate, rute: string) {
  return bolehBukaRute(rute.replace("[id]", "abc123"), [...peran.izinDaftar]);
}

// --- Persiapan dan pembersihan Owner ---

async function bersihkanSisa(page: Page, owner: Auth) {
  const kategori = (await api<(Mentah & { namaKategori: string })[]>(page, owner, "GET", "/kategoribeban")).data ?? [];
  for (const k of kategori.filter((x) => x.namaKategori.startsWith(AWALAN))) {
    const r = await api(page, owner, "DELETE", "/kategoribeban/" + idDari(k));
    expect.soft(r.status, `hapus kategori sisa ${k.namaKategori}: ${r.pesan}`).toBe(200);
  }
  const pajak = (await api<(Mentah & { namaPajak: string })[]>(page, owner, "GET", "/pajak")).data ?? [];
  for (const p of pajak.filter((x) => x.namaPajak.startsWith(AWALAN))) {
    const r = await api(page, owner, "DELETE", "/pajak/" + idDari(p));
    expect.soft([200, 404], `hapus pajak sisa ${p.namaPajak}: ${r.pesan}`).toContain(r.status);
  }
  const metode = (await api<(Mentah & { namaPembayaran: string; isActive: boolean })[]>(page, owner, "GET", "/metodepembayaran?showAll=true")).data ?? [];
  for (const m of metode.filter((x) => x.namaPembayaran.startsWith(AWALAN) && x.isActive)) {
    const r = await api(page, owner, "PUT", "/metodepembayaran/" + idDari(m), { isActive: false });
    expect.soft(r.status, `nonaktifkan metode sisa ${m.namaPembayaran}: ${r.pesan}`).toBe(200);
  }
  const beban = (await api<(Mentah & { keterangan: string; status: string })[]>(page, owner, "GET", "/bebanoperasional?status=AKTIF")).data ?? [];
  for (const b of beban.filter((x) => x.keterangan?.startsWith(AWALAN) && x.status !== "VOID")) {
    const r = await api(page, owner, "PUT", "/bebanoperasional/" + idDari(b), { status: "VOID", alasanVoid: "E2E pembersihan PW67" });
    expect.soft(r.status, `batalkan beban sisa: ${r.pesan}`).toBe(200);
  }
  // Akun kas uji: saldo dikembalikan ke akun bukan uji, lalu dinonaktifkan (tidak dapat dihapus).
  const akun = await daftarAkun(page, owner);
  const penampung = akun.find((a) => a.status === "aktif" && !a.namaAkun.startsWith("E2E"));
  for (const a of akun.filter((x) => x.namaAkun.startsWith(AWALAN) && x.status === "aktif")) {
    if (a.saldo > 0 && penampung) {
      const r = await api(page, owner, "POST", "/jurnaltransfer", {
        kasSumberID: a.id,
        kasTujuanID: penampung.id,
        jumlah: a.saldo,
        keterangan: "E2E pengosongan akun uji PW67",
      });
      expect.soft(r.status, `kosongkan akun sisa ${a.namaAkun}: ${r.pesan}`).toBe(201);
    }
    const r = await api(page, owner, "PUT", "/akunkas/" + a.id, { status: "non-aktif" });
    expect.soft(r.status, `nonaktifkan akun sisa ${a.namaAkun}: ${r.pesan}`).toBe(200);
  }
  const produk = await pastikanProdukUji(page, owner);
  await lepasSemuaRelasi(page, owner, produk.id);
  const laci = await siapkanLaciUji(page, owner);
  await bersihkanMesinUji(page, owner, laci.id);
  await lepasMesinPerangkat(page, owner, PERANGKAT_KASIR.installationId);
}

async function lepasMesinPerangkat(page: Page, owner: Auth, installationId: string) {
  for (const s of (await sesiBuka(page, owner)).filter((x) => x.installationId === installationId)) {
    const saldo = (await daftarAkun(page, owner)).find((a) => a.id === s.akunKasID)?.saldo ?? 0;
    const r = await api(page, owner, "POST", `/sesikasir/${s.id}/tutup`, { nominal: saldo });
    expect.soft(r.status, `tutup sesi sisa ${installationId}: ${r.pesan}`).toBe(200);
  }
  for (const m of (await daftarMesin(page, owner)).filter((x) => x.installationId === installationId)) {
    const r = await api(page, owner, "DELETE", "/sesikasir/perangkat/" + m.id);
    expect.soft(r.status, `lepas mesin sisa ${installationId}: ${r.pesan}`).toBe(200);
  }
}

async function siapkanData(page: Page, owner: Auth, peran: PeranTemplate): Promise<Data> {
  await pastikanKategoriFixture(page, owner);
  const sumber = (await daftarAkun(page, owner)).find(
    (a) => a.status === "aktif" && a.saldo >= 10 && !a.namaAkun.startsWith("E2E") && a.tipeAkun !== "Kas Fisik",
  ) ?? (await daftarAkun(page, owner)).find((a) => a.status === "aktif" && a.saldo >= 10 && !a.namaAkun.startsWith("E2E"));
  expect(sumber, "akun kas aktif bersaldo bukan uji").toBeTruthy();
  const produkPajak = await pastikanProdukUji(page, owner);
  const d: Data = { sumber: sumber as AkunKasUji, produkPajak };

  if (peran.izinDaftar.includes(IZIN.sesiKasir)) {
    // Mesin kasir uji dengan kasir buka, dibuka Owner lewat API aplikasi.
    const laci = await siapkanLaciUji(page, owner);
    const pasang = await api(page, owner, "POST", "/sesikasir/perangkat", {
      installationId: PERANGKAT_UJI.installationId,
      namaPerangkat: NAMA_MESIN,
      akunKasID: laci.id,
    });
    expect(pasang.status, "pasang mesin kasir uji: " + pasang.pesan).toBe(200);
    d.laciId = laci.id;
    d.sesi = await bukaKasirLewatAplikasi(await saldoAkun(page, owner, laci.id));
  }
  // Bukti TR8a dijanjikan bagi template Kasir, tidak diturunkan dari izinnya.
  if (peran.id === "kasir") d.fx = await siapkanFixture(page, owner, 50);
  return d;
}

// --- Pemeriksaan tombol per lebar ---

async function tombolPerLebar(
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

async function menuPerLebar(page: Page, c: Catatan, rute: string, alamat: string, pemicu: string, harapan: string[]) {
  for (const lebar of LEBAR) {
    await aturLebar(page, lebar);
    const tombol = page.getByRole("button", { name: pemicu, exact: true }).first();
    const ada = await tombol.isVisible();
    const butir = ada ? await butirMenu(page, tombol) : [];
    c.cekDaftar(rute, `${alamat} ${lebar} px`, harapan, butir);
  }
  await aturLebar(page, 1280);
}

/** Menunggu GET pertama laman (bukan milik lonceng) sesudah navigasi ter-commit. */
async function bukaLaman(page: Page, url: string, pola: RegExp): Promise<Response> {
  await page.goto(url, { waitUntil: "commit" });
  return page.waitForResponse((r) => r.request().method() === "GET" && pola.test(r.url()));
}

// --- Layout Keuangan ---

async function ujiKartuKeuangan(page: Page, peran: PeranTemplate, c: Catatan, rute: string) {
  const izin = peran.izinDaftar;
  const harapan = [
    ...(izin.includes(IZIN.laporan) ? ["Total Omzet Bulan Ini", "Total Pengeluaran", "Laba Bersih"] : []),
    ...(izin.includes(IZIN.akunKas) ? ["Saldo Kas Total"] : []),
  ];
  const calon = ["Total Omzet Bulan Ini", "Total Pengeluaran", "Laba Bersih", "Saldo Kas Total"];
  await expect(page.getByRole("heading", { name: "Manajemen Keuangan", level: 1 })).toBeVisible({ timeout: 20_000 });
  if (harapan.length > 0) await expect(page.getByText(harapan[0], { exact: true }).first()).toBeVisible({ timeout: 20_000 });
  const tampil: string[] = [];
  for (const k of calon) if (await page.getByText(k, { exact: true }).first().isVisible()) tampil.push(k);
  c.cekDaftar(rute, "kartu ringkasan Keuangan mengikuti izin datanya (SR1a)", harapan, tampil);
}

// --- Kategori beban ---

async function ujiKategoriBeban(page: Page, peran: PeranTemplate, owner: Auth, c: Catatan) {
  const rute = "O/pengaturan/kategoriBeban";
  const aksi = aksiKategoriBeban(peran.izinDaftar);
  await bukaLaman(page, R.kategoriBeban, /\/api\/kategoribeban(\?|$)/i);
  await expect(page.getByRole("heading", { name: "Kategori Beban", exact: true })).toBeVisible({ timeout: 20_000 });
  const cari = async (nama: string) => {
    await page.getByPlaceholder("Cari nama kategori...").fill(nama);
    await expect(page.getByRole("row").filter({ hasText: nama }).first()).toBeVisible();
  };
  await tombolPerLebar(page, c, rute, "tombol Tambah Kategori", { "Tambah Kategori": aksi.buat }, async () => {
    await expect(page.getByRole("heading", { name: "Kategori Beban", exact: true })).toBeVisible();
  });
  await cari(KATEGORI_FIXTURE);
  await menuPerLebar(page, c, rute, "menu baris kategori", `Aksi ${KATEGORI_FIXTURE}`, [
    ...(aksi.ubah ? ["Ganti nama"] : []),
    ...(aksi.hapus ? ["Hapus"] : []),
  ]);
  if (!aksi.buat) return;

  const nama = `${AWALAN} Kategori ${unik()}`;
  await page.getByRole("button", { name: "Tambah Kategori" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Nama Kategori").fill(nama);
  let t = tunggu(page, "POST", /\/api\/kategoribeban$/i);
  await dialog.getByRole("button", { name: "Simpan" }).click();
  let res = await t;
  const id = idDari(res.status() < 300 ? await jsonData<Mentah>(res) : null);
  await c.cekRespons(rute, "tambah kategori beban", "POST 201, kategori tersimpan", res, { cocok: Boolean(id), teks: nama });
  if (!id) return;

  let namaAkhir = nama;
  if (aksi.ubah) {
    await cari(nama);
    await page.getByRole("button", { name: `Aksi ${nama}`, exact: true }).click();
    await page.getByRole("menuitem", { name: "Ganti nama" }).click();
    namaAkhir = `${nama} Ubah`;
    await dialog.getByLabel("Nama Kategori").fill(namaAkhir);
    t = tunggu(page, "PUT", /\/api\/kategoribeban\/[a-f0-9]{24}$/i);
    await dialog.getByRole("button", { name: "Simpan" }).click();
    res = await t;
    const baca = await api<{ namaKategori: string }>(page, owner, "GET", "/kategoribeban/" + id);
    await c.cekRespons(rute, "ganti nama kategori beban", "PUT 200, nama berubah", res, {
      cocok: baca.data?.namaKategori === namaAkhir,
      teks: `nama tersimpan ${baca.data?.namaKategori}`,
    });
  }
  if (aksi.hapus) {
    await cari(namaAkhir);
    await page.getByRole("button", { name: `Aksi ${namaAkhir}`, exact: true }).click();
    await page.getByRole("menuitem", { name: "Hapus" }).click();
    t = tunggu(page, "DELETE", /\/api\/kategoribeban\/[a-f0-9]{24}$/i);
    await page.getByRole("alertdialog").getByRole("button", { name: "Hapus" }).click();
    res = await t;
    const baca = await api(page, owner, "GET", "/kategoribeban/" + id);
    await c.cekRespons(rute, "hapus kategori beban", "DELETE 200, kategori tidak ada lagi (404)", res, {
      cocok: baca.status === 404,
      teks: `GET sesudahnya ${baca.status}`,
    });
  }
}

// --- Pengeluaran ---

async function ujiPengeluaran(page: Page, peran: PeranTemplate, owner: Auth, d: Data, c: Catatan) {
  const rute = "O/pengeluaran";
  const aksi = aksiBeban(peran.izinDaftar);
  const bolehCatat = bolehBukaHalaman(R.catatBeban, [...peran.izinDaftar]);
  const awal = await bukaLaman(page, R.pengeluaran, /\/api\/bebanoperasional(\?|$)/i);
  c.cek(rute, "daftar beban berhalaman", "GET /bebanoperasional dijawab 200", String(awal.status()), awal.status() === 200);
  await tombolPerLebar(page, c, rute, "tombol Catat Beban", { "Catat Beban": bolehCatat }, async () => {
    await expect(page.getByRole("heading", { name: "Pengeluaran", exact: true })).toBeVisible();
  });
  if (!bolehCatat) return;

  // Catat beban sampai tersimpan dan saldo akun berkurang (hasil yang dijanjikan rute catat).
  const saldoAwal = await saldoAkun(page, owner, d.sumber.id);
  const keterangan = `${AWALAN} beban ${unik()}`;
  await page.getByRole("link", { name: "Catat Beban" }).click();
  await page.waitForURL("**" + R.catatBeban);
  await pilihAkun(page, "Akun Kas", d.sumber.namaAkun);
  await pilihAkun(page, "Kategori", KATEGORI_FIXTURE);
  await page.getByLabel("Jumlah (Rp)").fill("1");
  await page.getByLabel("Keterangan", { exact: true }).fill(keterangan);
  let t = tunggu(page, "POST", /\/api\/bebanoperasional$/i);
  await page.getByRole("button", { name: "Simpan Beban" }).click();
  let res = await t;
  const saldoCatat = await saldoAkun(page, owner, d.sumber.id);
  await c.cekRespons("O/pengeluaran/catatBeban", "catat beban", "POST 201, saldo akun berkurang Rp1", res, {
    cocok: res.status() === 201 && saldoCatat === saldoAwal - 1,
    teks: `saldo ${saldoAwal} menjadi ${saldoCatat}`,
  });
  if (res.status() !== 201) return;

  await page.waitForURL("**" + R.pengeluaran);
  const pemicuBaris = `Aksi ${keterangan}`;
  await expect(page.getByRole("button", { name: pemicuBaris, exact: true })).toBeVisible({ timeout: 20_000 });
  await menuPerLebar(page, c, rute, "menu baris beban aktif", pemicuBaris, [
    "Lihat rincian",
    ...(aksi.ubah ? ["Ubah", "Batalkan"] : []),
  ]);
  if (!aksi.ubah) return;
  await page.getByRole("button", { name: pemicuBaris, exact: true }).click();
  await page.getByRole("menuitem", { name: "Batalkan" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Alasan pembatalan").fill("E2E Peran PW67 void");
  t = tunggu(page, "PUT", /\/api\/bebanoperasional\/[a-f0-9]{24}$/i);
  await dialog.getByRole("button", { name: "Batalkan Beban" }).click();
  res = await t;
  const saldoVoid = await saldoAkun(page, owner, d.sumber.id);
  await c.cekRespons(rute, "void beban", "PUT 200, saldo akun kembali", res, {
    cocok: saldoVoid === saldoAwal,
    teks: `saldo ${saldoCatat} menjadi ${saldoVoid}`,
  });
}

// --- Akun kas, Pindah Dana, dan Mutasi ---

async function ujiAkunKas(page: Page, peran: PeranTemplate, owner: Auth, d: Data, j: Jejak, c: Catatan) {
  const rute = "O/keuangan/akunkas";
  const aksi = aksiAkunKas(peran.izinDaftar);
  const transfer = aksiTransfer(peran.izinDaftar);
  await bukaLaman(page, R.akunkas, /\/api\/akunkas(\?|$)/i);
  await ujiKartuKeuangan(page, peran, c, rute);
  await expect(page.getByRole("heading", { name: d.sumber.namaAkun, exact: true }).first()).toBeVisible({ timeout: 20_000 });
  for (const lebar of LEBAR) {
    await aturLebar(page, lebar);
    const pindah = page.getByRole("link", { name: "Pindah Dana", exact: true });
    const tambah = page.getByRole("link", { name: "Tambah Akun", exact: true });
    const ubah = page.getByRole("link", { name: `Ubah ${d.sumber.namaAkun}`, exact: true });
    const hasil = {
      pindah: await pindah.isVisible(),
      tambah: await tambah.isVisible(),
      ubah: await ubah.first().isVisible(),
    };
    const harapan = { pindah: transfer.buat || transfer.baca, tambah: aksi.buat, ubah: aksi.ubah };
    c.cek(
      rute,
      `tautan Pindah Dana, Tambah Akun, dan Ubah akun ${lebar} px`,
      JSON.stringify(harapan),
      JSON.stringify(hasil),
      JSON.stringify(harapan) === JSON.stringify(hasil),
      await c.foto(`${rute} tautan ${lebar}`),
    );
  }
  await aturLebar(page, 1280);
  if (!aksi.buat) return;

  const nama = `${AWALAN} Akun ${unik()}`;
  await page.getByRole("link", { name: "Tambah Akun", exact: true }).click();
  await page.waitForURL("**" + R.buatAkun);
  await page.locator('input[name="namaAkun"]').fill(nama);
  await page.locator('input[name="nomorAkun"]').fill("E2E-" + unik());
  const t = tunggu(page, "POST", /\/api\/akunkas$/i);
  await page.getByRole("button", { name: "Simpan Akun Kas" }).click();
  const res = await t;
  j.akunBaru = res.status() < 300 ? idDari(await jsonData<Mentah>(res)) : undefined;
  const baca = j.akunBaru ? (await daftarAkun(page, owner)).find((a) => a.id === j.akunBaru) : undefined;
  await c.cekRespons("O/keuangan/akunkas/buatAkunKas", "buat akun kas", "POST 201, akun aktif bersaldo 0", res, {
    cocok: baca?.status === "aktif" && baca.saldo === 0,
    teks: `akun ${baca?.namaAkun ?? "(tidak terbaca)"} ${baca?.status ?? ""} saldo ${baca?.saldo ?? "-"}`,
  });
}

async function ujiPindahDana(page: Page, peran: PeranTemplate, owner: Auth, d: Data, j: Jejak, c: Catatan) {
  const rute = "O/keuangan/akunkas/pindahDana";
  const aksi = aksiTransfer(peran.izinDaftar);
  await page.goto(R.pindahDana);
  await expect(page.getByRole("heading", { name: "Pindah Dana", exact: true })).toBeVisible({ timeout: 20_000 });
  await ujiKartuKeuangan(page, peran, c, rute);
  const tanpaIzin = !aksi.buat && !aksi.baca;
  c.cek(
    rute,
    "keterangan tanpa izin Pindah Dana",
    tanpaIzin ? "Tidak ada izin Pindah Dana tampil" : "form atau riwayat tampil",
    (await page.getByText("Tidak ada izin Pindah Dana").isVisible()) ? "keterangan tampil" : "keterangan tidak tampil",
    (await page.getByText("Tidak ada izin Pindah Dana").isVisible()) === tanpaIzin,
  );
  // Tautan kembali hanya bila Daftar Akun Kas dapat dibuka (skenario umum: tautan ke laman ditolak tidak tampil).
  await tombolPerLebar(page, c, rute, "tautan Kembali ke Daftar Akun Kas", { "Kembali ke Daftar Akun Kas": boleh(peran, R.akunkas) }, async () => {
    await expect(page.getByRole("heading", { name: "Pindah Dana", exact: true })).toBeVisible();
  });
  if (!aksi.buat || !j.akunBaru) return;

  const tujuan = (await daftarAkun(page, owner)).find((a) => a.id === j.akunBaru) as AkunKasUji;
  const saldoSumber = await saldoAkun(page, owner, d.sumber.id);
  const keterangan = `${AWALAN} pindah ${unik()}`;
  await pilihAkun(page, "Akun Sumber", d.sumber.namaAkun);
  await pilihAkun(page, "Akun Tujuan", tujuan.namaAkun);
  await page.getByLabel("Jumlah (Rp)").fill("1");
  await page.getByLabel("Keterangan", { exact: true }).fill(keterangan);
  let t = tunggu(page, "POST", /\/api\/jurnaltransfer$/i);
  await page.getByRole("button", { name: "Pindahkan Dana" }).click();
  let res = await t;
  const sesudah = { sumber: await saldoAkun(page, owner, d.sumber.id), tujuan: await saldoAkun(page, owner, tujuan.id) };
  await c.cekRespons(rute, "pindah dana antar akun", "POST 201, sumber berkurang Rp1 dan tujuan bertambah Rp1", res, {
    cocok: res.status() === 201 && sesudah.sumber === saldoSumber - 1 && sesudah.tujuan === 1,
    teks: `sumber ${saldoSumber} menjadi ${sesudah.sumber}, tujuan 0 menjadi ${sesudah.tujuan}`,
  });
  if (res.status() !== 201) return;
  const baris = page.getByRole("row").filter({ hasText: keterangan });
  await expect(baris).toHaveCount(1, { timeout: 20_000 });
  c.cek(rute, "riwayat pindah dana", "baris transfer baru tampil di riwayat", "tampil", true);
  for (const lebar of LEBAR) {
    await aturLebar(page, lebar);
    const tombol = baris.getByRole("button", { name: "Aksi transfer" });
    const butir = (await tombol.isVisible()) ? await butirMenu(page, tombol) : [];
    c.cekDaftar(rute, `menu baris transfer ${lebar} px`, aksi.batal ? ["Batalkan transfer"] : [], butir.filter((b) => b !== "Lihat rincian"));
  }
  await aturLebar(page, 1280);
  if (!aksi.batal) return;
  await baris.getByRole("button", { name: "Aksi transfer" }).click();
  await page.getByRole("menuitem", { name: "Batalkan transfer" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel(/Alasan pembatalan/).fill("E2E Peran PW67 batal");
  t = tunggu(page, "PUT", /\/api\/jurnaltransfer\/[a-f0-9]{24}$/i);
  await dialog.getByRole("button", { name: "Batalkan Transfer" }).click();
  res = await t;
  const batal = { sumber: await saldoAkun(page, owner, d.sumber.id), tujuan: await saldoAkun(page, owner, tujuan.id) };
  await c.cekRespons(rute, "batalkan pindah dana", "PUT 200, saldo kedua akun kembali", res, {
    cocok: batal.sumber === saldoSumber && batal.tujuan === 0,
    teks: `sumber ${batal.sumber}, tujuan ${batal.tujuan}`,
  });
}

async function ujiUbahAkun(page: Page, peran: PeranTemplate, owner: Auth, j: Jejak, c: Catatan) {
  const rute = "O/keuangan/akunkas/[id]/ubah";
  if (!aksiAkunKas(peran.izinDaftar).ubah || !j.akunBaru) return;
  const akun = (await daftarAkun(page, owner)).find((a) => a.id === j.akunBaru) as AkunKasUji;
  await page.goto(R.akunkas);
  await page.getByRole("link", { name: `Ubah ${akun.namaAkun}`, exact: true }).click();
  await expect(page.getByLabel("Nama Akun")).toHaveValue(akun.namaAkun, { timeout: 20_000 });
  const namaBaru = `${akun.namaAkun} Ubah`;
  await page.getByLabel("Nama Akun").fill(namaBaru);
  let t = tunggu(page, "PUT", /\/api\/akunkas\/[a-f0-9]{24}$/i);
  await page.getByRole("button", { name: "Simpan Perubahan" }).click();
  let res = await t;
  let baca = (await daftarAkun(page, owner)).find((a) => a.id === akun.id);
  await c.cekRespons(rute, "ubah nama akun kas", "PUT 200, nama berubah", res, {
    cocok: baca?.namaAkun === namaBaru,
    teks: `nama tersimpan ${baca?.namaAkun}`,
  });

  await page.goto(R.akunkas);
  await page.getByRole("link", { name: `Ubah ${namaBaru}`, exact: true }).click();
  await expect(page.getByLabel("Nama Akun")).toHaveValue(namaBaru, { timeout: 20_000 });
  await page.getByRole("button", { name: "Nonaktifkan Akun" }).click();
  t = tunggu(page, "PUT", /\/api\/akunkas\/[a-f0-9]{24}$/i);
  await page.getByRole("dialog").getByRole("button", { name: "Nonaktifkan", exact: true }).click();
  res = await t;
  baca = (await daftarAkun(page, owner)).find((a) => a.id === akun.id);
  await c.cekRespons(rute, "nonaktifkan akun kas bersaldo 0", "PUT 200, status non-aktif", res, {
    cocok: baca?.status === "non-aktif",
    teks: `status ${baca?.status}`,
  });
}

async function ujiMutasi(page: Page, c: Catatan, peran: PeranTemplate) {
  const rute = "O/keuangan/mutasiArusKas";
  const res = await bukaLaman(page, R.mutasi, /\/api\/akunkas\/mutasi(\?|$)/i);
  await expect(page.getByRole("heading", { name: "Laporan Mutasi Kas" })).toBeVisible({ timeout: 20_000 });
  c.cek(rute, "mutasi berhalaman", "GET /akunkas/mutasi 200", String(res.status()), res.status() === 200);
  await ujiKartuKeuangan(page, peran, c, rute);
  await unduhBulan(page, c, rute, "mutasi kas", /\/api\/akunkas\/mutasi(\?|$)/i);
}

async function unduhBulan(page: Page, c: Catatan, rute: string, namaData: string, pola: RegExp) {
  await page.getByRole("button", { name: "Unduh", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: `Unduh ${namaData}` });
  await expect(dialog).toBeVisible();
  await dialog.getByText("CSV", { exact: true }).click();
  const t = page.waitForResponse((r) => pola.test(r.url()) && new URL(r.url()).searchParams.get("format") === "csv");
  const tBerkas = page.waitForEvent("download");
  await dialog.getByRole("button", { name: "Unduh", exact: true }).click();
  const res = await t;
  const berkas = await tBerkas;
  c.cek(rute, `unduh ${namaData} per bulan`, "format=csv 200 dan berkas terunduh", `${res.status()} ${berkas.suggestedFilename()}`, res.status() === 200 && /\.csv$/i.test(berkas.suggestedFilename()));
}

// --- Laporan ---

async function unduhLaporan(page: Page, c: Catatan, rute: string, pola: RegExp) {
  await page.getByRole("button", { name: "Unduh laporan" }).click();
  const t = page.waitForResponse((r) => pola.test(r.url()) && new URL(r.url()).searchParams.get("format") === "csv");
  const tBerkas = page.waitForEvent("download");
  await page.getByRole("menuitem", { name: "CSV", exact: true }).click();
  const res = await t;
  const berkas = await tBerkas;
  c.cek(rute, "unduh laporan", "format=csv 200 dan berkas terunduh", `${res.status()} ${berkas.suggestedFilename()}`, res.status() === 200 && /\.csv$/i.test(berkas.suggestedFilename()));
}

async function ujiLaporan(page: Page, peran: PeranTemplate, c: Catatan) {
  if (boleh(peran, R.labaRugi)) {
    const rute = "O/keuangan/ringkasanLabaRugi";
    const pola = /\/api\/laporan\/laba-rugi(\?|$)/i;
    const res = await bukaLaman(page, R.labaRugi, pola);
    c.cek(rute, "laba rugi periode berjalan", "GET /laporan/laba-rugi 200", String(res.status()), res.status() === 200);
    await ujiKartuKeuangan(page, peran, c, rute);
    await unduhLaporan(page, c, rute, pola);
  }
  if (boleh(peran, R.arusKas)) {
    const rute = "O/keuangan/arusKas";
    const pola = /\/api\/laporan\/arus-kas(\?|$)/i;
    const res = await bukaLaman(page, R.arusKas, pola);
    c.cek(rute, "laporan arus kas", "GET /laporan/arus-kas 200", String(res.status()), res.status() === 200);
    const panel = await bukaPanelFilter(page);
    const pilihAkunTampil = await panel.getByText("Akun kas", { exact: true }).isVisible();
    const harapanAkun = peran.izinDaftar.includes(IZIN.akunKas);
    c.cek(rute, "pilihan akun di panel filter", harapanAkun ? "tampil (read-akunkas)" : "tidak tampil", pilihAkunTampil ? "tampil" : "tidak tampil", pilihAkunTampil === harapanAkun);
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await unduhLaporan(page, c, rute, pola);
  }
  if (boleh(peran, R.metodeLaporan)) {
    const rute = "O/keuangan/pembayaranMetode";
    const pola = /\/api\/laporan\/pembayaran-per-metode(\?|$)/i;
    const res = await bukaLaman(page, R.metodeLaporan, pola);
    c.cek(rute, "pembayaran per metode", "GET /laporan/pembayaran-per-metode 200", String(res.status()), res.status() === 200);
    await unduhLaporan(page, c, rute, pola);
  }
}

// --- Belanja Stok ---

async function ujiBelanja(page: Page, c: Catatan) {
  const rute = "O/keuangan/belanjaStok";
  const res = await bukaLaman(page, R.belanja, /\/api\/pembelianstok\/ringkasan(\?|$)/i);
  c.cek(rute, "ringkasan belanja stok", "GET /pembelianstok/ringkasan 200", String(res.status()), res.status() === 200);
  await expect(page.getByRole("heading", { name: "Belanja Stok", exact: true })).toBeVisible({ timeout: 20_000 });
  for (const lebar of LEBAR) {
    await aturLebar(page, lebar);
    const tombol = page.getByRole("button", { name: /Catat pembelian/ });
    const butir = (await tombol.isVisible()) ? await butirMenu(page, tombol) : [];
    c.cekDaftar(rute, `menu Catat pembelian ${lebar} px`, ["Ke outlet", "Ke gudang"], butir);
  }
  await aturLebar(page, 1280);
  await unduhBulan(page, c, rute, "belanja stok", /\/api\/pembelianstok(\?|$)/i);
  // Catat pembelian dari Belanja Stok membuka form ruangnya; alur catatnya diuji PW74 (outlet) dan PW69 (gudang).
  await page.getByRole("button", { name: /Catat pembelian/ }).click();
  await page.getByRole("menuitem", { name: "Ke outlet" }).click();
  await page.waitForURL("**/dashboard/outlet/inventaris/pembelianStok/catatPembelian");
  const judul = page.getByRole("heading", { name: "Catat Pembelian", exact: true });
  const tampil = await judul.waitFor({ timeout: 20_000 }).then(() => true, () => false);
  c.cek(rute, "Catat pembelian Ke outlet membuka form", "form Catat Pembelian outlet tampil", tampil ? "tampil" : "tidak tampil", tampil);
}

// --- Pajak ---

async function ujiPajak(page: Page, peran: PeranTemplate, owner: Auth, d: Data, c: Catatan) {
  const rute = "O/pengaturan/pajak";
  const aksi = aksiPajak([...peran.izinDaftar]);
  const awal = await bukaLaman(page, R.pajak, /\/api\/pajak(\?|$)/i);
  const daftar = (await jsonData<(Mentah & { namaPajak: string })[]>(awal)) ?? [];
  await expect(page.getByRole("heading", { name: "Pengaturan Pajak" })).toBeVisible({ timeout: 20_000 });
  await tombolPerLebar(page, c, rute, "tombol Tambah Pajak", { "Tambah Pajak": aksi.buat }, async () => {
    await expect(page.getByRole("heading", { name: "Pengaturan Pajak" })).toBeVisible();
  });
  const contoh = daftar.find((p) => !p.namaPajak.startsWith("E2E"));
  if (contoh) {
    await page.getByPlaceholder("Cari nama pajak...").fill(contoh.namaPajak);
    await menuPerLebar(page, c, rute, "menu baris pajak", `Aksi ${contoh.namaPajak}`, [
      ...(aksi.ubah ? ["Edit"] : []),
      ...(aksi.hapus ? ["Hapus"] : []),
    ]);
    await page.getByPlaceholder("Cari nama pajak...").fill("");
  }
  // Tab pajak per produk: Assign dan menu Lepas hanya bagi update-produk.
  await page.getByRole("tab", { name: "Pajak per Produk" }).click();
  await pemicu(page, "Pilih produk").click();
  await page.getByRole("option", { name: NAMA_PRODUK_UJI, exact: true }).click();
  await tombolPerLebar(page, c, rute, "tombol Assign pajak produk", { Assign: aksi.pasang }, async () => {
    await expect(page.getByRole("tab", { name: "Pajak per Produk" })).toBeVisible();
  });
  await page.getByRole("tab", { name: /^Daftar Pajak|^Pajak$/ }).first().click().catch(() => {});
  if (!aksi.buat) return;

  // Tambah per produk Add-on aktif: hanya berlaku pada produk yang dipasangi.
  await page.goto(R.pajak);
  const nama = `${AWALAN} Pajak ${unik()}`;
  await page.getByRole("button", { name: "Tambah Pajak" }).click();
  const dialog = page.getByRole("dialog", { name: "Tambah Pajak" });
  await isiFormPajak(dialog, { nama, tarif: "5" });
  let t = tunggu(page, "POST", /\/api\/pajak$/i);
  await dialog.getByRole("button", { name: "Simpan" }).click();
  let res = await t;
  const id = res.status() < 300 ? idDari(await jsonData<Mentah>(res)) : "";
  await c.cekRespons(rute, "tambah pajak", "POST 201", res, { cocok: Boolean(id), teks: nama });
  if (!id) return;
  let namaAkhir = nama;
  if (aksi.ubah) {
    await page.getByPlaceholder("Cari nama pajak...").fill(nama);
    await page.getByRole("button", { name: `Aksi ${nama}` }).click();
    await page.getByRole("menuitem", { name: "Edit" }).click();
    const edit = page.getByRole("dialog", { name: "Edit Pajak" });
    namaAkhir = `${nama} Ubah`;
    await edit.locator("input").first().fill(namaAkhir);
    t = tunggu(page, "PUT", /\/api\/pajak\/[a-f0-9]{24}$/i);
    await edit.getByRole("button", { name: "Simpan" }).click();
    res = await t;
    const baca = await api<{ namaPajak: string }>(page, owner, "GET", "/pajak/" + id);
    await c.cekRespons(rute, "ubah pajak", "PUT 200, nama berubah", res, { cocok: baca.data?.namaPajak === namaAkhir, teks: `nama ${baca.data?.namaPajak}` });
    await page.getByPlaceholder("Cari nama pajak...").fill("");
  }
  if (aksi.pasang) {
    await page.getByRole("tab", { name: "Pajak per Produk" }).click();
    await pemicu(page, "Pilih produk").click();
    await page.getByRole("option", { name: NAMA_PRODUK_UJI, exact: true }).click();
    await pemicu(page, "Pilih pajak").click();
    await page.getByRole("option", { name: `${namaAkhir} (5%)`, exact: true }).click();
    t = tunggu(page, "POST", /\/api\/produkpajak$/i);
    await page.getByRole("button", { name: "Assign" }).click();
    res = await t;
    await c.cekRespons(rute, "pasang pajak produk", "POST 201", res, { cocok: res.status() === 201, teks: NAMA_PRODUK_UJI });
    for (const lebar of LEBAR) {
      await aturLebar(page, lebar);
      const tombol = page.getByRole("button", { name: "Aksi pajak produk" });
      c.cekDaftar(rute, `menu pajak produk ${lebar} px`, ["Lepas"], (await tombol.isVisible()) ? await butirMenu(page, tombol) : []);
    }
    await aturLebar(page, 1280);
    await page.getByRole("button", { name: "Aksi pajak produk" }).click();
    t = tunggu(page, "DELETE", /\/api\/produkpajak\/[a-f0-9]{24}$/i);
    await page.getByRole("menuitem", { name: "Lepas" }).click();
    res = await t;
    const relasi = (await api<unknown[]>(page, owner, "GET", "/produkpajak/" + d.produkPajak.id)).data ?? [];
    await c.cekRespons(rute, "lepas pajak produk", "DELETE 200, produk tanpa pajak", res, { cocok: relasi.length === 0, teks: `relasi tersisa ${relasi.length}` });
    await page.goto(R.pajak);
  }
  if (aksi.hapus) {
    await page.getByPlaceholder("Cari nama pajak...").fill(namaAkhir);
    await page.getByRole("button", { name: `Aksi ${namaAkhir}` }).click();
    await page.getByRole("menuitem", { name: "Hapus" }).click();
    t = tunggu(page, "DELETE", /\/api\/pajak\/[a-f0-9]{24}$/i);
    await page.getByRole("alertdialog").getByRole("button", { name: "Lanjutkan" }).click();
    res = await t;
    const baca = await api(page, owner, "GET", "/pajak/" + id);
    await c.cekRespons(rute, "hapus pajak", "DELETE 200, pajak tidak ada lagi (404)", res, { cocok: baca.status === 404, teks: `GET sesudahnya ${baca.status}` });
  }
}

// --- Metode pembayaran ---

async function ujiMetode(page: Page, peran: PeranTemplate, owner: Auth, d: Data, c: Catatan) {
  const rute = "O/pengaturan/metodePembayaran";
  const aksi = aksiMetodePembayaran(peran.izinDaftar);
  const bolehBuat = aksi.buat && boleh(peran, R.buatMetode);
  const awal = await bukaLaman(page, R.metode, /\/api\/metodepembayaran(\?|$)/i);
  const daftar = (await jsonData<(Mentah & { namaPembayaran: string; kategori: string; isActive: boolean })[]>(awal)) ?? [];
  await expect(page.getByRole("heading", { name: "Metode Pembayaran" }).first()).toBeVisible({ timeout: 20_000 });
  for (const lebar of LEBAR) {
    await aturLebar(page, lebar);
    const tampil = await page.getByRole("link", { name: /tambah metode/i }).isVisible();
    c.cek(rute, `tautan tambah metode ${lebar} px`, bolehBuat ? "tampil" : "tidak tampil", tampil ? "tampil" : "tidak tampil", tampil === bolehBuat, await c.foto(`${rute} tambah ${lebar}`));
  }
  await aturLebar(page, 1280);
  const contoh = daftar.find((m) => m.isActive && m.kategori === "tunai") ?? daftar.find((m) => m.isActive);
  if (contoh) {
    await page.getByPlaceholder("Cari nama pembayaran...").fill(contoh.namaPembayaran);
    const butirUbah = aksi.ubah ? ["Edit", contoh.kategori === "tunai" ? "Nonaktifkan" : "Nonaktifkan"] : [];
    await menuPerLebar(page, c, rute, "menu baris metode", `Aksi ${contoh.namaPembayaran}`, butirUbah);
    await page.getByPlaceholder("Cari nama pembayaran...").fill("");
  }
  if (!bolehBuat) return;

  // Buat non-tunai dengan akun tujuan sampai tersimpan (rute buat menuntut read-akunkas).
  const nama = `${AWALAN} Metode ${unik()}`;
  await page.getByRole("link", { name: /tambah metode/i }).click();
  await page.waitForURL("**" + R.buatMetode);
  await page.getByPlaceholder("Misal: Transfer Bank Mandiri").fill(nama);
  await pemicu(page, /pilih akun kas/i).click();
  await page.getByRole("option").filter({ hasText: d.sumber.namaAkun }).first().click();
  let t = tunggu(page, "POST", /\/api\/metodepembayaran$/i);
  await page.getByRole("button", { name: /simpan metode/i }).click();
  let res = await t;
  const id = res.status() < 300 ? idDari(await jsonData<Mentah>(res)) : "";
  const baca = id ? await api<{ akunKas?: { id: string } | null; isActive: boolean }>(page, owner, "GET", "/metodepembayaran/" + id) : null;
  await c.cekRespons("O/pengaturan/metodePembayaran/buatMetodePembayaran", "buat metode dengan akun tujuan", "POST 201, akun tujuan tersimpan", res, {
    cocok: baca?.data?.akunKas?.id === d.sumber.id,
    teks: `akun tujuan ${baca?.data?.akunKas?.id ?? "(kosong)"}`,
  });
  if (!id || !aksi.ubah) return;

  // Ubah nama dan pindah akun tujuan.
  const lain = (await daftarAkun(page, owner)).find((a) => a.status === "aktif" && a.id !== d.sumber.id && !a.namaAkun.startsWith(AWALAN));
  await page.goto(R.metode);
  await page.getByPlaceholder("Cari nama pembayaran...").fill(nama);
  await page.getByRole("button", { name: `Aksi ${nama}` }).click();
  await page.getByRole("menuitem", { name: "Edit" }).click();
  await page.waitForURL(`**${R.metode}/${id}`);
  await expect(page.getByPlaceholder("Misal: Transfer Bank Mandiri")).toHaveValue(nama, { timeout: 20_000 });
  const namaBaru = `${nama} Ubah`;
  await page.getByPlaceholder("Misal: Transfer Bank Mandiri").fill(namaBaru);
  if (lain) {
    await pemicu(page, d.sumber.namaAkun).click();
    await page.getByRole("option").filter({ hasText: lain.namaAkun }).first().click();
  }
  t = tunggu(page, "PUT", /\/api\/metodepembayaran\/[a-f0-9]{24}$/i);
  await page.getByRole("button", { name: /simpan perubahan/i }).click();
  res = await t;
  const ubah = await api<{ namaPembayaran: string; akunKas?: { id: string } | null }>(page, owner, "GET", "/metodepembayaran/" + id);
  await c.cekRespons("O/pengaturan/metodePembayaran/[id]", "ubah metode dan pindah akun tujuan", "PUT 200, nama dan akun tujuan berubah", res, {
    cocok: ubah.data?.namaPembayaran === namaBaru && (!lain || ubah.data?.akunKas?.id === lain.id),
    teks: `nama ${ubah.data?.namaPembayaran}, akun ${ubah.data?.akunKas?.id}`,
  });

  // Nonaktifkan dari daftar.
  await page.goto(R.metode);
  await page.getByPlaceholder("Cari nama pembayaran...").fill(namaBaru);
  await page.getByRole("button", { name: `Aksi ${namaBaru}` }).click();
  await page.getByRole("menuitem", { name: "Nonaktifkan" }).click();
  t = tunggu(page, "PUT", /\/api\/metodepembayaran\/[a-f0-9]{24}$/i);
  await page.getByRole("alertdialog").getByRole("button", { name: "Nonaktifkan" }).click();
  res = await t;
  const non = await api<{ isActive: boolean }>(page, owner, "GET", "/metodepembayaran/" + id);
  await c.cekRespons(rute, "nonaktifkan metode", "PUT 200, metode nonaktif", res, { cocok: non.data?.isActive === false, teks: `isActive ${non.data?.isActive}` });
}

// --- Mesin Kasir dan Laporan Tutup Kasir (TR8a) ---

async function ujiMesinKasir(page: Page, peran: PeranTemplate, owner: Auth, d: Data, c: Catatan) {
  const rute = "O/keuangan/mesinKasir";
  const sesi = d.sesi as SesiKasirMentah;
  const kelola = bolehKelolaMesinKasir(peran.izinDaftar);
  await page.goto(R.mesinKasir);
  const kartu = page.getByRole("article", { name: `Kasir buka: ${NAMA_MESIN}` });
  await expect(kartu).toBeVisible({ timeout: 20_000 });
  c.cek(rute, "kasir buka tampil", "kartu kasir buka mesin uji tampil", "tampil", true);
  await ujiKartuKeuangan(page, peran, c, rute);
  for (const lebar of LEBAR) {
    await aturLebar(page, lebar);
    await expect(kartu).toBeVisible();
    const hasil = {
      tutup: await kartu.getByRole("button", { name: "Tutup kasir dari web" }).isVisible(),
      tambah: await page.getByRole("button", { name: "Tambah mesin kasir" }).first().isVisible(),
    };
    c.cek(rute, `Tutup kasir dari web dan Tambah mesin kasir ${lebar} px`, JSON.stringify({ tutup: kelola, tambah: kelola }), JSON.stringify(hasil), hasil.tutup === kelola && hasil.tambah === kelola, await c.foto(`${rute} ${lebar}`));
  }
  await aturLebar(page, 1280);
  await menuPerLebar(page, c, rute, "menu mesin kasir", `Aksi ${NAMA_MESIN}`, kelola ? ["Ubah nama dan laci", "Berhenti jadi mesin kasir"] : []);

  // Rincian sesi: tautan laporan bagi pembaca, Tutup kasir dari web bagi pengelola.
  await page.goto(`${R.mesinKasir}/${sesi.id}`);
  await expect(page.getByRole("link", { name: "Kembali ke Mesin Kasir" })).toBeVisible({ timeout: 20_000 });
  await tombolPerLebar(page, c, "O/keuangan/mesinKasir/[id]", "rincian sesi buka", { "Tutup kasir dari web": kelola, "Lihat laporan tutup kasir": true }, async () => {
    await expect(page.getByRole("link", { name: "Kembali ke Mesin Kasir" })).toBeVisible();
  });

  const lacInfo = (await daftarAkun(page, owner)).find((a) => a.id === d.laciId);
  if (!kelola) {
    // Pembaca saja: Owner menutup kasir uji agar laporannya terbentuk.
    let r = await api(page, owner, "POST", `/sesikasir/${sesi.id}/tutup`, { nominal: lacInfo?.saldo ?? 0 });
    if (r.status === 429) {
      await tungguBatasHitungan({});
      r = await api(page, owner, "POST", `/sesikasir/${sesi.id}/tutup`, { nominal: lacInfo?.saldo ?? 0 });
    }
    expect(r.status, "Owner menutup kasir uji: " + r.pesan).toBe(200);
    return;
  }

  // Pengelola: ubah nama selama buka, tutup dari web, berhenti, lalu tambah kembali.
  const namaUbah = `${NAMA_MESIN} Ubah`;
  await page.goto(R.mesinKasir);
  await page.getByRole("button", { name: `Aksi ${NAMA_MESIN}` }).click();
  await page.getByRole("menuitem", { name: "Ubah nama dan laci" }).click();
  const ubah = page.getByRole("dialog", { name: "Ubah mesin kasir" });
  await ubah.getByLabel("Nama mesin kasir").fill(namaUbah);
  let t = tunggu(page, "POST", /\/api\/sesikasir\/perangkat$/i);
  await ubah.getByRole("button", { name: "Simpan" }).click();
  let res = await t;
  const mesin = (await daftarMesin(page, owner)).find((m) => m.installationId === PERANGKAT_UJI.installationId);
  await c.cekRespons(rute, "ubah nama mesin kasir", "POST 200, nama berubah", res, { cocok: mesin?.namaPerangkat === namaUbah, teks: `nama ${mesin?.namaPerangkat}` });

  const kartuUbah = page.getByRole("article", { name: `Kasir buka: ${namaUbah}` });
  await kartuUbah.getByRole("button", { name: "Tutup kasir dari web" }).click();
  const tutup = page.getByRole("dialog", { name: `Tutup kasir ${namaUbah}?` });
  await tutup.getByLabel("Uang yang dihitung di laci").fill(String(lacInfo?.saldo ?? 0));
  t = tunggu(page, "POST", /\/api\/sesikasir\/[a-f0-9]{24}\/tutup$/i);
  await tutup.getByRole("button", { name: "Tutup kasir", exact: true }).click();
  res = await t;
  if (res.status() === 429) {
    await tungguBatasHitungan(res.headers());
    t = tunggu(page, "POST", /\/api\/sesikasir\/[a-f0-9]{24}\/tutup$/i);
    await tutup.getByRole("button", { name: "Tutup kasir", exact: true }).click();
    res = await t;
  }
  const tertutup = await detailSesi(page, owner, sesi.id);
  await c.cekRespons(rute, "tutup kasir dari web", "POST 200, sesi TUTUP", res, { cocok: tertutup.status === "TUTUP", teks: `status ${tertutup.status}` });

  await page.getByRole("button", { name: `Aksi ${namaUbah}` }).click();
  await page.getByRole("menuitem", { name: "Berhenti jadi mesin kasir" }).click();
  t = tunggu(page, "DELETE", /\/api\/sesikasir\/perangkat\/[a-f0-9]{24}$/i);
  await page.getByRole("alertdialog").getByRole("button", { name: "Berhenti" }).click();
  res = await t;
  const sisa = (await daftarMesin(page, owner)).filter((m) => m.installationId === PERANGKAT_UJI.installationId);
  await c.cekRespons(rute, "berhenti jadi mesin kasir", "DELETE 200, mesin dilepas", res, { cocok: sisa.length === 0, teks: `mesin tersisa ${sisa.length}` });

  await page.getByRole("button", { name: "Tambah mesin kasir" }).first().click();
  const tambah = page.getByRole("dialog", { name: "Tambah mesin kasir" });
  await tambah.getByRole("radio", { name: new RegExp(PERANGKAT_UJI.nama) }).check();
  await tambah.getByLabel("Nama mesin kasir").fill(NAMA_MESIN);
  await tambah.getByRole("combobox", { name: "Laci uang" }).click();
  await page.getByRole("option", { name: new RegExp("^" + NAMA_LACI_UJI) }).click();
  t = tunggu(page, "POST", /\/api\/sesikasir\/perangkat$/i);
  await tambah.getByRole("button", { name: "Simpan" }).click();
  res = await t;
  const baru = (await daftarMesin(page, owner)).find((m) => m.installationId === PERANGKAT_UJI.installationId);
  await c.cekRespons(rute, "tambah mesin kasir", "POST 200, mesin terpasang ke laci uji", res, { cocok: baru?.akunKasID === d.laciId, teks: `laci ${baru?.akunKasID}` });
}

async function ujiLaporanTutupKasir(page: Page, peran: PeranTemplate, owner: Auth, d: Data, c: Catatan) {
  const rute = "O/keuangan/laporanTutupKasir";
  const periodeID = (await detailSesi(page, owner, (d.sesi as SesiKasirMentah).id)).periodeKasirID;
  const periode = periodeID ? await api<{ status: string }>(page, owner, "GET", "/sesikasir/periode/" + periodeID) : null;
  const res = await bukaLaman(page, R.laporanKasir, /\/api\/sesikasir\/periode\?/i);
  c.cek(rute, "daftar periode", "GET /sesikasir/periode 200", String(res.status()), res.status() === 200);
  await expect(page.getByRole("heading", { name: "Laporan Tutup Kasir", level: 2 })).toBeVisible({ timeout: 20_000 });
  if (!periodeID) {
    c.cek(rute, "periode sesi uji", "sesi uji bergabung ke periode (B376)", "tanpa periode", false);
    return;
  }
  // Pembaca membuka laporan periode yang ditutup sesi uji (hasil yang dijanjikan TR8a).
  await page.goto(`${R.laporanKasir}/${periodeID}`);
  const struk = page.getByRole("article", { name: "Struk laporan tutup kasir" });
  const tutup = periode?.data?.status === "TUTUP";
  if (tutup) await expect(struk).toBeVisible({ timeout: 20_000 });
  c.cek(
    "O/keuangan/laporanTutupKasir/[id]",
    "laporan periode tertutup",
    "struk laporan tampil (periode TUTUP)",
    tutup ? ((await struk.isVisible()) ? "struk tampil" : "struk tidak tampil") : `periode ${periode?.data?.status} (mesin kasir lain masih buka)`,
    tutup && (await struk.isVisible()),
  );
  if (!tutup) return;
  await tombolPerLebar(page, c, "O/keuangan/laporanTutupKasir/[id]", "Cetak struk dan Unduh", { "Cetak struk": true, Unduh: true }, async () => {
    await expect(struk).toBeVisible();
  });
  await page.getByRole("button", { name: "Unduh", exact: true }).click();
  const t = page.waitForResponse((r) => /\/api\/sesikasir\/periode\/[a-f0-9]{24}/i.test(r.url()) && new URL(r.url()).searchParams.get("format") === "xlsx");
  const tBerkas = page.waitForEvent("download");
  await page.getByRole("menuitem", { name: "Excel", exact: true }).click();
  const unduh = await t;
  const berkas = await tBerkas;
  c.cek("O/keuangan/laporanTutupKasir/[id]", "unduh laporan Excel", "format=xlsx 200 dan berkas terunduh", `${unduh.status()} ${berkas.suggestedFilename()}`, unduh.status() === 200 && /\.xlsx$/i.test(berkas.suggestedFilename()));
}

/**
 * TR8a, hasil yang dijanjikan bagi Kasir di aplikasi: tanpa kasir dibuka,
 * transaksi tulis ditolak KASIR_BELUM_DIBUKA; sesudah Kasir membuka kasir,
 * penjualannya membawa sesiKasirID sehingga masuk laporan tutup kasir, lalu
 * Kasir menutupnya. Tidak diturunkan dari izin template: dengan template lama
 * (tanpa buka-tutup-kasir) penjualan tersimpan tanpa sesi.
 */
async function ujiKasirAplikasi(page: Page, peran: PeranTemplate, owner: Auth, d: Data, j: Jejak, c: Catatan) {
  const rute = "aplikasi kasir (TR8a)";
  // Pengguna uji kelompok per peran hanya berakses web; bukti aplikasi
  // membukanya sementara lalu mengembalikannya ke web saja di akhir.
  const pengguna = ((await api<(Mentah & { nama: string })[]>(page, owner, "GET", "/pengguna")).data ?? []).find((p) => p.nama === peran.nama);
  const idPengguna = idDari(pengguna);
  const akses = await api(page, owner, "PUT", "/pengguna/" + idPengguna, { aksesType: ["web", "app"] });
  expect(akses.status, "buka akses aplikasi pengguna uji: " + akses.pesan).toBe(200);
  const app = await sesiAplikasi({ nama: peran.nama, pin: peran.pin }, PERANGKAT_KASIR).catch(async (e) => {
    await api(page, owner, "PUT", "/pengguna/" + idPengguna, { aksesType: ["web"] });
    throw e;
  });
  try {
    const laci = await siapkanLaciUji(page, owner);
    const pasang = await api(page, owner, "POST", "/sesikasir/perangkat", {
      installationId: PERANGKAT_KASIR.installationId,
      namaPerangkat: `${AWALAN} Mesin Kasir`,
      akunKasID: laci.id,
    });
    expect(pasang.status, "pasang mesin kasir Kasir: " + pasang.pesan).toBe(200);
    const pelanggan = (await api<(Mentah & { isBawaan?: boolean })[]>(page, owner, "GET", "/pelanggan")).data ?? [];
    const fx = d.fx as Fixture;
    const body = {
      pelangganID: idDari(pelanggan.find((p) => p.isBawaan) ?? pelanggan[0]),
      jenisTransaksi: "INVOICE",
      jenisPenjualan: "dine-in",
      tanggalTransaksi: new Date().toISOString(),
      itemPenjualan: [{ produkID: fx.produkId, jumlah: 1 }],
      locationID: fx.outletId,
      keterangan: `${AWALAN} aplikasi Kasir`,
    };
    const tolak = await app.kirim<Mentah>("POST", "/penjualan", body);
    if (tolak.status < 300) j.penjualan.push(idDari(tolak.data));
    c.cek(rute, "penjualan sebelum kasir dibuka", "403 KASIR_BELUM_DIBUKA", `${tolak.status} ${tolak.pesan}`, tolak.status === 403);

    const saldo = await saldoAkun(page, owner, laci.id);
    let buka = await app.kirim<SesiKasirMentah>("POST", "/sesikasir/buka", { nominal: saldo });
    if (buka.status === 429) {
      await tungguBatasHitungan({});
      buka = await app.kirim<SesiKasirMentah>("POST", "/sesikasir/buka", { nominal: saldo });
    }
    c.cek(rute, "Kasir membuka kasir", "POST /sesikasir/buka 201", `${buka.status} ${buka.pesan}`, buka.status === 201);
    if (buka.status !== 201) return;
    const jual = await app.kirim<Mentah & { sesiKasirID?: string }>("POST", "/penjualan", body);
    if (jual.status < 300) j.penjualan.push(idDari(jual.data));
    const sesiJual = jual.status < 300 ? (await api<{ sesiKasirID?: string }>(page, owner, "GET", "/penjualan/" + idDari(jual.data))).data?.sesiKasirID : undefined;
    c.cek(rute, "penjualan sesudah kasir dibuka", "201 dengan sesiKasirID sesi Kasir", `${jual.status} sesi ${sesiJual ?? "(kosong)"}`, jual.status === 201 && String(sesiJual) === idDari(buka.data));
    let tutup = await app.kirim("POST", "/sesikasir/tutup", { nominal: saldo });
    if (tutup.status === 429) {
      await tungguBatasHitungan({});
      tutup = await app.kirim("POST", "/sesikasir/tutup", { nominal: saldo });
    }
    const akhir = await detailSesi(page, owner, idDari(buka.data));
    c.cek(rute, "Kasir menutup kasir", "POST /sesikasir/tutup 200, sesi TUTUP", `${tutup.status} ${akhir.status}`, tutup.status === 200 && akhir.status === "TUTUP");
  } finally {
    await app.tutup();
    const kembali = await api(page, owner, "PUT", "/pengguna/" + idPengguna, { aksesType: ["web"] });
    expect.soft(kembali.status, "kembalikan akses web pengguna uji: " + kembali.pesan).toBe(200);
  }
}

export async function jalankanPw67(page: Page, peran: PeranTemplate, rekaman: Rekaman): Promise<string[]> {
  const c = new Catatan(page, rekaman);
  const j: Jejak = { penjualan: [] };
  const ownerAwal = await bukaDenganAuth(page, "/dashboard");
  await bersihkanSisa(page, ownerAwal);
  const d = await siapkanData(page, ownerAwal, peran);
  const { owner } = await masukPeran(page, peran);
  try {
    if (boleh(peran, R.kategoriBeban)) await ujiKategoriBeban(page, peran, owner, c);
    if (boleh(peran, R.pengeluaran)) await ujiPengeluaran(page, peran, owner, d, c);
    if (boleh(peran, R.akunkas)) await ujiAkunKas(page, peran, owner, d, j, c);
    if (boleh(peran, R.pindahDana)) await ujiPindahDana(page, peran, owner, d, j, c);
    if (boleh(peran, R.ubahAkun)) await ujiUbahAkun(page, peran, owner, j, c);
    if (boleh(peran, R.mutasi)) await ujiMutasi(page, c, peran);
    await ujiLaporan(page, peran, c);
    if (boleh(peran, R.belanja)) await ujiBelanja(page, c);
    if (boleh(peran, R.pajak)) await ujiPajak(page, peran, owner, d, c);
    if (boleh(peran, R.metode)) await ujiMetode(page, peran, owner, d, c);
    if (boleh(peran, R.mesinKasir) && d.sesi) {
      await ujiMesinKasir(page, peran, owner, d, c);
      await ujiLaporanTutupKasir(page, peran, owner, d, c);
    }
    if (peran.id === "kasir") await ujiKasirAplikasi(page, peran, owner, d, j, c);
  } finally {
    await aturLebar(page, 1280);
    await masukUlang(page);
    const ownerBaru = await bukaDenganAuth(page, "/dashboard");
    for (const id of j.penjualan) await batalkanPenjualanUji(page, ownerBaru, id);
    await bersihkanSisa(page, ownerBaru);
  }
  return c.salah;
}
