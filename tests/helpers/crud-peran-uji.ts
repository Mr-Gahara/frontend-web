import { expect, type Page, type Response } from "@playwright/test";
import { masukUlang } from "./masuk-uji";
import { NAMA_PRODUK, buatDraftLewatUi, hapusDraft, siapkanFixture } from "./penjualan-uji";
import { buatTipeAsetLewatForm, unik } from "./reservasi-uji";
import { siapkanPeranDanPengguna } from "./terkunci-uji";
import { api, bukaDenganAuth, type Auth } from "./transfer-uji";
import { masukPeran, peranTemplate, ruangKerja, type IdTemplate, type PeranTemplate, type Rekaman } from "./peran-uji";

/*
 * CRUD wakil per modul yang dijanjikan template (PW64): satu operasi tulis
 * per modul, dikerjakan lewat UI sebagai pengguna peran uji sampai backend
 * menjawab sukses. Data bernama awalan "E2E Peran" dan dibersihkan sebagai
 * Owner sesudahnya (masukUlang), karena sebagian template tidak memegang izin
 * hapus. Setiap operasi difoto sesudah backend menjawab.
 */

export type ModulCrud =
  | "inventaris"
  | "stock-opname"
  | "penjualan"
  | "pelanggan"
  | "pengajuan-stok"
  | "gudang"
  | "produk-kategori"
  | "keuangan"
  | "pengaturan-outlet"
  | "reservasi"
  | "jadwal-shift"
  | "akses"
  | "pengguna"
  | "membership";

/** Operasi wakil setiap modul, untuk catatan hasil dan tata cara uji manual. */
export const OPERASI: Record<ModulCrud, string> = {
  inventaris: "Stok outlet: Ubah batas minimum barang pertama (PATCH /inventory/:id/minimum-stok)",
  "stock-opname": "Stock Opname outlet: Buat Draft & Mulai Opname (POST /stockopname)",
  penjualan: "Buat Penjualan: simpan sebagai draft (POST /penjualan)",
  pelanggan: "Pelanggan: tambah pelanggan baru (POST /pelanggan)",
  "pengajuan-stok": "Pengajuan Stok outlet: Simpan sebagai Draft (POST /pengajuanstok)",
  gudang: "Stock Opname gudang: Buat Draft & Mulai Opname (POST /stockopname)",
  "produk-kategori": "Kategori produk: Tambah Kategori (POST /kategori)",
  keuangan: "Kategori Beban: Tambah Kategori (POST /kategoribeban)",
  "pengaturan-outlet": "Pajak: Tambah Pajak (POST /pajak)",
  reservasi: "Tipe Aset: Simpan Kategori Aset (POST /tipeaset)",
  "jadwal-shift": "Master Shift outlet: Tambah Master Shift (POST /shift)",
  akses: "Posisi: Buat Posisi kostum (POST /role)",
  pengguna: "Kelola Pengguna outlet: Tambah Pengguna (POST /pengguna/register-pengguna)",
  membership: "Membership pelanggan: Tambah Paket (POST /paketmembership)",
};

/** Modul yang dijanjikan izin tulis setiap template (lib/roleTemplates.ts). */
export const MODUL_TEMPLATE: Record<IdTemplate, ModulCrud[]> = {
  guest: [],
  staff: ["inventaris", "stock-opname"],
  // GR12a (6 Desember 2026): Kasir juga mengelola master reservasi dan membership pelanggan.
  kasir: ["inventaris", "stock-opname", "penjualan", "pelanggan", "reservasi", "membership"],
  supervisor: ["inventaris", "stock-opname", "penjualan", "pelanggan", "pengajuan-stok", "gudang", "membership"],
  manajer: [
    "inventaris",
    "stock-opname",
    "penjualan",
    "pelanggan",
    "pengajuan-stok",
    "gudang",
    "produk-kategori",
    "keuangan",
    "pengaturan-outlet",
    "reservasi",
    "jadwal-shift",
    "membership",
  ],
  "general-manajer": [
    "inventaris",
    "stock-opname",
    "penjualan",
    "pelanggan",
    "pengajuan-stok",
    "gudang",
    "produk-kategori",
    "keuangan",
    "pengaturan-outlet",
    "reservasi",
    "jadwal-shift",
    "akses",
    "pengguna",
    "membership",
  ],
};

type Bersihkan = (page: Page, owner: Auth) => Promise<void>;
type HasilOperasi = { respons: Response; bersihkan: Bersihkan; keterangan: string };

const jawaban = (page: Page, method: string, pola: RegExp) =>
  page.waitForResponse((r) => r.request().method() === method && pola.test(new URL(r.url()).pathname));

async function idDari(r: Response): Promise<string> {
  const body = await r.json().catch(() => ({}));
  return String(body?.data?.id ?? body?.data?._id ?? "");
}

async function hapus(page: Page, owner: Auth, path: string) {
  const r = await api(page, owner, "DELETE", path);
  expect.soft(r.status, `bersihkan ${path}: ${r.pesan}`).toBeLessThan(300);
}

async function opname(page: Page, ruang: "outlet" | "gudang"): Promise<HasilOperasi> {
  const url =
    ruang === "outlet"
      ? "/dashboard/outlet/inventaris/stockOpname/buatStockOpname"
      : "/dashboard/gudang/stockOpname/buatStockOpname";
  await page.goto(url);
  if (ruang === "gudang") {
    // Pemilih gudang tampil sesudah daftar gudang termuat; gudang yang belum
    // terpilih otomatis dipilih yang pertama.
    const pemilih = page.getByRole("combobox").first();
    await expect(pemilih).toBeVisible({ timeout: 15_000 });
    if (/Pilih Gudang/.test(await pemilih.innerText())) {
      await pemilih.click();
      await page.getByRole("option").first().click();
    }
  }
  const tombol = page.getByRole("button", { name: /buat draft & mulai opname/i });
  await expect(tombol).toBeEnabled({ timeout: 15_000 });
  await page.getByPlaceholder(/^Misal: Audit rutin/).fill(`E2E Peran opname ${unik()}`);
  const t = jawaban(page, "POST", /^\/api\/stockopname$/);
  await tombol.click();
  const respons = await t;
  const id = await idDari(respons);
  return {
    respons,
    keterangan: `opname ${ruang} ${id}`,
    bersihkan: async (p, owner) => {
      if (!id) return;
      const r = await api(p, owner, "PATCH", `/stockopname/${id}/cancel`, {});
      expect.soft(r.status, `batalkan opname ${id}: ${r.pesan}`).toBe(200);
    },
  };
}

const OPERASI_UI: Record<ModulCrud, (page: Page, ctx: { owner: Auth }) => Promise<HasilOperasi>> = {
  inventaris: async (page) => {
    // Penunggu dipasang sesudah navigasi ter-commit: jawaban milik laman
    // sebelumnya tidak dapat dibaca lagi isinya.
    await page.goto("/dashboard/outlet/inventaris/stok", { waitUntil: "commit" });
    const rDaftar = await page.waitForResponse(
      (r) => r.request().method() === "GET" && /\/api\/inventory\?/.test(r.url()) && /locationID=/.test(r.url()),
    );
    const daftar = ((await rDaftar.json()).data ?? []) as { id?: string; _id?: string; stokMinimum?: number }[];
    await page.getByRole("button", { name: "Buka menu" }).first().click();
    await page.getByRole("menuitem", { name: "Ubah batas minimum" }).click();
    const dialog = page.getByRole("dialog");
    const isian = dialog.locator("input").first();
    const lama = Number((await isian.inputValue()) || 0);
    await isian.fill(String(lama + 1));
    const t = jawaban(page, "PATCH", /^\/api\/inventory\/[^/]+\/minimum-stok$/);
    await dialog.getByRole("button", { name: "Simpan Perubahan" }).click();
    const respons = await t;
    const id = new URL(respons.url()).pathname.split("/")[3];
    const asal = daftar.find((x) => (x.id ?? x._id) === id)?.stokMinimum ?? lama;
    return {
      respons,
      keterangan: `batas minimum ${lama} menjadi ${lama + 1}`,
      bersihkan: async (p, owner) => {
        const r = await api(p, owner, "PATCH", `/inventory/${id}/minimum-stok`, { stokMinimum: asal });
        expect.soft(r.status, `kembalikan batas minimum: ${r.pesan}`).toBe(200);
      },
    };
  },
  "stock-opname": (page) => opname(page, "outlet"),
  gudang: (page) => opname(page, "gudang"),
  penjualan: async (page) => {
    const t = jawaban(page, "POST", /^\/api\/penjualan$/);
    await buatDraftLewatUi(page, 1, NAMA_PRODUK);
    const respons = await t;
    const id = await idDari(respons);
    return { respons, keterangan: `draft penjualan ${id}`, bersihkan: (p, o) => hapusDraft(p, o, id) };
  },
  pelanggan: async (page) => {
    await page.goto("/dashboard/outlet/pelanggan");
    await expect(page.getByRole("heading", { name: "Manajemen Pelanggan" })).toBeVisible({ timeout: 15_000 });
    const nama = `E2E Peran Pelanggan ${unik()}`;
    await page.getByLabel(/^Nama Pelanggan/).fill(nama);
    await page.getByLabel(/^Nomor WhatsApp/).fill("08" + String(Date.now()).slice(-10));
    await page.getByRole("button", { name: "Simpan Pelanggan" }).click();
    const t = jawaban(page, "POST", /^\/api\/pelanggan$/);
    await page.getByRole("alertdialog").getByRole("button", { name: "Ya, Simpan" }).click();
    const respons = await t;
    const id = await idDari(respons);
    return { respons, keterangan: nama, bersihkan: (p, o) => hapus(p, o, `/pelanggan/${id}`) };
  },
  "pengajuan-stok": async (page) => {
    await page.goto("/dashboard/outlet/inventaris/pengajuanStok/buatPengajuan");
    // Outlet Peminta terkunci ke outlet tenant bagi pengguna tanpa mode lintas;
    // dipilih hanya bila dapat diubah.
    const outlet = page.getByRole("combobox", { name: "Outlet Peminta *" });
    await expect(outlet).toBeVisible({ timeout: 15_000 });
    if (await outlet.isEnabled()) {
      await outlet.click();
      await page.getByRole("option").first().click();
    }
    await page.getByRole("combobox", { name: "Gudang Asal Barang *" }).click();
    await page.getByRole("option").first().click();
    await page.getByRole("combobox", { name: "Pilih Barang *" }).first().click();
    await page.getByRole("option").first().click();
    await page.getByRole("spinbutton", { name: "Jumlah *" }).first().fill("1");
    const t = jawaban(page, "POST", /^\/api\/pengajuanstok$/);
    await page.getByRole("button", { name: "Simpan sebagai Draft" }).click();
    const respons = await t;
    const id = await idDari(respons);
    return {
      respons,
      keterangan: `pengajuan ${id}`,
      // Pengajuan tidak dapat dihapus; ditutup sebagai REJECTED seperti spec alur pengajuan.
      bersihkan: async (p, owner) => {
        if (!id) return;
        const s = await api(p, owner, "PATCH", `/pengajuanstok/${id}/submit`, {});
        expect.soft(s.status, `ajukan pengajuan uji: ${s.pesan}`).toBe(200);
        const r = await api(p, owner, "PATCH", `/pengajuanstok/${id}/reject`, { alasan: "E2E Peran: data uji" });
        expect.soft(r.status, `tolak pengajuan uji: ${r.pesan}`).toBe(200);
      },
    };
  },
  "produk-kategori": async (page) => {
    await page.goto("/dashboard/outlet/inventaris/kategori");
    const nama = `E2E Peran Kategori ${unik()}`;
    await page.getByRole("button", { name: /tambah kategori/i }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel(/nama kategori/i).fill(nama);
    await dialog.getByLabel(/kode kategori/i).fill("EP" + unik().slice(-6).toUpperCase());
    const t = jawaban(page, "POST", /^\/api\/kategori$/);
    await dialog.getByRole("button", { name: /^simpan$/i }).click();
    const respons = await t;
    const id = await idDari(respons);
    return { respons, keterangan: nama, bersihkan: (p, o) => hapus(p, o, `/kategori/${id}`) };
  },
  keuangan: async (page) => {
    await page.goto("/dashboard/outlet/pengaturan/kategoriBeban");
    const nama = `E2E Peran Beban ${unik()}`;
    await page.getByRole("button", { name: "Tambah Kategori" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Nama Kategori").fill(nama);
    const t = jawaban(page, "POST", /^\/api\/kategoribeban$/);
    await dialog.getByRole("button", { name: "Simpan" }).click();
    const respons = await t;
    const id = await idDari(respons);
    return { respons, keterangan: nama, bersihkan: (p, o) => hapus(p, o, `/kategoribeban/${id}`) };
  },
  "pengaturan-outlet": async (page) => {
    await page.goto("/dashboard/outlet/pengaturan/pajak");
    const nama = `E2E Peran Pajak ${unik()}`;
    await page.getByRole("button", { name: "Tambah Pajak" }).click();
    const dialog = page.getByRole("dialog", { name: "Tambah Pajak" });
    await dialog.getByLabel("Nama Pajak").fill(nama);
    await dialog.getByLabel("Tarif (%)").fill("1");
    const t = jawaban(page, "POST", /^\/api\/pajak$/);
    await dialog.getByRole("button", { name: "Simpan" }).click();
    const respons = await t;
    const id = await idDari(respons);
    return { respons, keterangan: nama, bersihkan: (p, o) => hapus(p, o, `/pajak/${id}`) };
  },
  reservasi: async (page, { owner }) => {
    const nama = `E2E Peran Tipe ${unik()}`;
    const t = jawaban(page, "POST", /^\/api\/tipeaset$/);
    const tipe = await buatTipeAsetLewatForm(page, owner, nama);
    return { respons: await t, keterangan: nama, bersihkan: (p, o) => hapus(p, o, `/tipeaset/${tipe.id}`) };
  },
  membership: async (page) => {
    const nama = `E2E Peran Paket ${unik()}`;
    await page.goto("/dashboard/outlet/membership");
    await page.getByRole("tab", { name: "Paket" }).click();
    await page.getByRole("button", { name: "Tambah Paket" }).first().click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Nama paket *").fill(nama);
    await dialog.getByLabel("Harga (Rp) *").fill("100000");
    await dialog.getByLabel("Durasi (hari) *").fill("30");
    const t = jawaban(page, "POST", /^\/api\/paketmembership$/);
    await dialog.getByRole("button", { name: "Simpan" }).click();
    const respons = await t;
    const id = await idDari(respons);
    return { respons, keterangan: nama, bersihkan: (p, o) => hapus(p, o, `/paketmembership/${id}`) };
  },
  "jadwal-shift": async (page) => {
    await page.goto("/dashboard/outlet/shift");
    const nama = `E2E Peran Shift ${unik()}`;
    await page.getByRole("button", { name: /tambah master shift/i }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByPlaceholder(/contoh: shift pagi/i).fill(nama);
    const jam = dialog.locator('input[type="text"]');
    for (const [i, v] of ["09", "00", "17", "00"].entries()) await jam.nth(i).fill(v);
    await dialog.locator('input[type="number"]').fill("15");
    const t = jawaban(page, "POST", /^\/api\/shift$/);
    await dialog.getByRole("button", { name: /simpan master shift/i }).click();
    const respons = await t;
    const id = await idDari(respons);
    return { respons, keterangan: nama, bersihkan: (p, o) => hapus(p, o, `/shift/${id}`) };
  },
  akses: async (page) => {
    await page.goto("/dashboard/outlet/pengaturan/roles/buatRole/kostum");
    const nama = `E2E Peran Posisi ${unik()}`;
    await page.getByLabel(/nama posisi|nama role/i).fill(nama);
    await page.getByLabel(/level/i).fill("1");
    const t = jawaban(page, "POST", /^\/api\/role$/);
    await page.getByRole("button", { name: "Buat Posisi", exact: true }).click();
    const respons = await t;
    const id = await idDari(respons);
    return { respons, keterangan: nama, bersihkan: (p, o) => hapus(p, o, `/role/${id}`) };
  },
  pengguna: async (page) => {
    await page.goto("/dashboard/outlet/pengguna");
    await expect(page.getByRole("heading", { name: /kelola pengguna/i })).toBeVisible({ timeout: 15_000 });
    const nama = `E2E Peran Staf ${unik()}`;
    await page.getByRole("button", { name: /tambah pengguna/i }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel(/nama lengkap/i).fill(nama);
    await dialog.getByLabel(/nomor hp/i).fill(`0811${Date.now().toString().slice(-8)}`);
    await dialog.getByLabel(/pin keamanan/i).fill("777888");
    await dialog.getByText("Web Backoffice", { exact: true }).click();
    // Peran berlevel lebih rendah dari General Manajer (80): template Guest (5).
    await dialog.getByRole("combobox", { name: "Peran / Role" }).click();
    await page.getByRole("option", { name: peranTemplate("guest").nama }).click();
    const t = jawaban(page, "POST", /^\/api\/pengguna\/register-pengguna$/);
    await dialog.getByRole("button", { name: /simpan/i }).click();
    const respons = await t;
    const id = await idDari(respons);
    return { respons, keterangan: nama, bersihkan: (p, o) => hapus(p, o, `/pengguna/${id}`) };
  },
};

/** Ruang tempat operasi wakil modul itu dikerjakan. */
const ruangModul = (m: ModulCrud): "outlet" | "gudang" => (m === "gudang" ? "gudang" : "outlet");

/**
 * Menjalankan CRUD wakil setiap modul template sebagai peran uji, mencatat
 * dan memfoto hasilnya, lalu membersihkan datanya sebagai Owner. Varian
 * lokasi kerja (PW75) hanya mengerjakan modul yang ruangnya terbuka bagi
 * lokasi kerja itu (LK3a); modul di ruang lain dinilai matriks rute.
 */
export async function jalankanCrudWakil(
  page: Page,
  id: IdTemplate,
  rekaman: Rekaman,
  peran: PeranTemplate = peranTemplate(id),
): Promise<string[]> {
  const ruang = ruangKerja(peran);
  const modul = MODUL_TEMPLATE[id].filter((m) => ruang === null || ruangModul(m) === ruang);
  if (!modul.length) {
    rekaman.tambah({
      jenis: "crud",
      rute: "-",
      alamat: "-",
      harapan: "tidak ada modul template yang ruangnya terbuka bagi lokasi kerja ini",
      hasil: `modul template ${MODUL_TEMPLATE[id].join(", ")} seluruhnya di ruang ${ruang === "gudang" ? "outlet" : "gudang"}; tidak dikerjakan`,
      cocok: true,
      catatan: "ruang di luar lokasi kerja ditolak (LK3a), dinilai di matriks rute",
      foto: "",
    });
    return [];
  }
  // Fixture penjualan disiapkan Owner (produk dan stok uji milik modul lain).
  if (modul.includes("penjualan")) await siapkanFixture(page, await bukaDenganAuth(page, "/dashboard"), 50);
  // Pengguna target General Manajer berperan template Guest; perannya disiapkan.
  if (modul.includes("pengguna")) await siapkanPeranDanPengguna(page, peranTemplate("guest"));
  const { owner } = await masukPeran(page, peran);
  const salah: string[] = [];
  const bersih: Bersihkan[] = [];
  try {
    for (const m of modul) {
      let hasil = "";
      let cocok = false;
      let foto = "";
      try {
        const op = await OPERASI_UI[m](page, { owner });
        bersih.push(op.bersihkan);
        const status = op.respons.status();
        cocok = status < 300;
        const body = cocok ? "" : JSON.stringify(await op.respons.json().catch(() => ({}))).slice(0, 200);
        hasil = `${op.respons.request().method()} ${new URL(op.respons.url()).pathname} ${status} (${op.keterangan})${body ? " " + body : ""}`;
        await page.waitForLoadState("networkidle");
      } catch (e) {
        hasil = `gagal sebelum backend menjawab: ${String(e).split("\n")[0].slice(0, 200)}`;
      }
      foto = await rekaman.foto(page, `crud-${m}`);
      if (!cocok) salah.push(`${m}: ${hasil}`);
      rekaman.tambah({
        jenis: "crud",
        rute: m,
        alamat: OPERASI[m],
        harapan: "backend menjawab sukses (2xx) untuk operasi yang dijanjikan template",
        hasil,
        cocok,
        catatan: "",
        foto,
      });
    }
  } finally {
    await masukUlang(page);
    const ownerBaru = await bukaDenganAuth(page, "/dashboard");
    for (const b of bersih) await b(page, ownerBaru);
  }
  return salah;
}
