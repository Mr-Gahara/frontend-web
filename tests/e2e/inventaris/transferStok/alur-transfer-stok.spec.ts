import { test, expect } from "@playwright/test";
import {
  BASIS,
  JAWAB_GAGAL,
  api,
  tutupSuratJalanUji,
  bukaDenganAuth,
  login,
  siapkanSuratJalan,
  type TransferMentah,
} from "../../../helpers/transfer-uji";

/*
 * Spec pembanding alur surat jalan di ruang gudang (keputusan pemilik proyek
 * K3 pilihan B, docs/modul/inventaris.md). Surat jalan dibuat lewat API dari
 * pengajuan uji milik spec (keputusan R8 dan R13) dan dibiarkan PENDING.
 * Daftar, detail, revisi kuantitas, dan pembatalan dari PENDING diuji dengan
 * data sungguhan; pembatalan di akhir mengembalikan pengajuan uji ke PENDING,
 * sehingga dipakai ulang run berikutnya dan setiap run hanya menambah satu
 * surat jalan BATAL. Kirim hanya diuji jalur gagalnya lewat page.route,
 * karena kirim yang berhasil memotong stok gudang.
 */

const URL_DAFTAR = BASIS + "/dashboard/gudang/transferStok";
const POLA_DAFTAR = /\/api\/transferstok(\?|$)/i;
const POLA_KIRIM = /\/api\/transferstok\/[^/]+\/kirim(\?|$)/i;
const POLA_BATAL = /\/api\/transferstok\/[^/]+\/batal(\?|$)/i;

test.describe("Alur surat jalan gudang", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test("daftar, detail, kirim gagal, revisi kuantitas, dan batal dari PENDING", async ({ page }) => {
    const auth = await bukaDenganAuth(page, URL_DAFTAR);
    const transfer: TransferMentah = await siapkanSuratJalan(page, auth, { kirim: false });
    const polaDetail = new RegExp(`/api/transferstok/${transfer.id}(\\?|$)`, "i");
    let dibatalkan = false;

    try {
      await test.step("pencarian menemukan surat jalan di daftar berpaginasi dan tab menyaring status", async () => {
        await page.reload({ waitUntil: "commit" });
        await page.waitForResponse((r) => r.request().method() === "GET" && POLA_DAFTAR.test(r.url()));
        // Daftar dipaginasi di klien dan diurutkan server menurut tanggalKirim,
        // sehingga baris uji dicari lewat pencarian, bukan diharapkan di halaman 1.
        await page.getByPlaceholder("Cari No. Transfer / Outlet Tujuan...").fill(transfer.nomorTransfer);
        const baris = page.locator("tr", { hasText: transfer.nomorTransfer });
        await expect(baris).toBeVisible();

        const tDikirim = page.waitForResponse((r) => r.request().method() === "GET" && POLA_DAFTAR.test(r.url()));
        await page.getByRole("button", { name: /dalam perjalanan/i }).click();
        await tDikirim;
        await expect.soft(baris, "surat jalan PENDING tidak boleh tampil di tab Dalam Perjalanan").toHaveCount(0);

        const tDraft = page.waitForResponse((r) => r.request().method() === "GET" && POLA_DAFTAR.test(r.url()));
        await page.getByRole("button", { name: /belum dikirim/i }).click();
        await tDraft;
        await expect(baris).toBeVisible();
      });

      await test.step("detail menampilkan barang, lokasi, dan tombol PENDING", async () => {
        await page.locator("tr", { hasText: transfer.nomorTransfer }).getByRole("button", { name: "Buka menu" }).click();
        await page.getByRole("menuitem", { name: "Lihat detail" }).click();
        await expect(page).toHaveURL(new RegExp(`/transferStok/${transfer.id}$`));
        await expect(page.getByRole("button", { name: /kirim barang sekarang/i })).toBeVisible();
        await expect(page.getByRole("button", { name: /revisi kuantitas/i })).toBeVisible();
        await expect(page.getByRole("button", { name: /batalkan pengiriman/i })).toBeVisible();
        for (const item of transfer.items) {
          const nama = item.bahanBaku?.namaBahan;
          if (nama) await expect.soft(page.getByText(nama, { exact: true }).first(), "nama barang").toBeVisible();
        }
        for (const nama of [transfer.dariLokasi?.nama, transfer.keLokasi?.nama]) {
          if (nama) await expect.soft(page.getByText(nama).first(), "nama lokasi asal dan tujuan").toBeVisible();
        }
      });

      await test.step("kirim gagal: pesan tampil, dialog bertahan, status tetap PENDING", async () => {
        await page.route(POLA_KIRIM, (route) => route.fulfill(JAWAB_GAGAL));
        try {
          await page.getByRole("button", { name: /kirim barang sekarang/i }).click();
          const dialog = page.getByRole("alertdialog");
          await expect(dialog).toBeVisible();
          const tGagal = page.waitForResponse((r) => r.request().method() === "PATCH" && POLA_KIRIM.test(r.url()));
          await dialog.getByRole("button", { name: /ya, kirim sekarang/i }).click();
          expect((await tGagal).status()).toBe(500);
          await expect(page.getByText("Gagal Mengirim Barang")).toBeVisible();
          await expect.soft(dialog, "dialog kirim harus tetap terbuka saat gagal (keputusan Fase 0)").toBeVisible();
          if (await dialog.isVisible()) await dialog.getByRole("button", { name: /tunggu sebentar/i }).click();
          await expect(dialog).toBeHidden();
        } finally {
          await page.unroute(POLA_KIRIM);
        }
        const cek = await api<TransferMentah>(page, auth, "GET", `/transferstok/${transfer.id}`);
        expect(cek.data.status, "kirim yang gagal tidak boleh mengubah status").toBe("PENDING");
      });

      await test.step("revisi kuantitas tersimpan", async () => {
        const lama = transfer.items[0].qtyKirim;
        const baru = lama > 1 ? lama - 1 : lama;
        await page.getByRole("button", { name: /revisi kuantitas/i }).click();
        await expect(page).toHaveURL(new RegExp(`/transferStok/${transfer.id}/edit$`));
        const isian = page.locator("tbody input").first();
        await expect(isian).toHaveValue(String(lama));
        // Diketik per tombol: fill() tidak menangkap isian yang kehilangan
        // fokus sesudah satu ketikan (PW113).
        await isian.click();
        await page.keyboard.press("ControlOrMeta+A");
        await page.keyboard.type("125");
        await expect(isian).toHaveValue("125");
        await page.keyboard.press("ControlOrMeta+A");
        await page.keyboard.type(String(baru));
        await expect(isian).toHaveValue(String(baru));
        const tSimpan = page.waitForResponse((r) => r.request().method() === "PUT" && polaDetail.test(r.url()));
        await page.getByRole("button", { name: /simpan revisi/i }).click();
        expect((await tSimpan).status()).toBe(200);
        await expect(page).toHaveURL(new RegExp(`/transferStok/${transfer.id}$`));
        const cek = await api<TransferMentah>(page, auth, "GET", `/transferstok/${transfer.id}`);
        expect(cek.data.items[0].qtyKirim, "jumlah kirim hasil revisi").toBe(baru);
      });

      await test.step("revisi lewat URL ruang outlet ditolak, karena pengirimnya gudang (AR11a)", async () => {
        await page.goto(`${BASIS}/dashboard/outlet/inventaris/pengirimanBarang/${transfer.id}/edit`);
        await expect(page.getByRole("heading", { name: "Akses Ditolak" })).toBeVisible();
        await expect(page.getByText("hanya dapat direvisi di ruang pengirimnya")).toBeVisible();
        await expect(page.getByRole("button", { name: /simpan revisi/i })).toHaveCount(0);
        await page.goto(`${URL_DAFTAR}/${transfer.id}`);
        await expect(page.getByRole("button", { name: /batalkan pengiriman/i })).toBeVisible();
      });

      await test.step("batal dari PENDING lewat UI", async () => {
        await page.getByRole("button", { name: /batalkan pengiriman/i }).click();
        const dialog = page.getByRole("alertdialog");
        await expect(dialog.getByText("Batalkan Surat Jalan?")).toBeVisible();
        const tBatal = page.waitForResponse((r) => r.request().method() === "PATCH" && POLA_BATAL.test(r.url()));
        await dialog.getByRole("button", { name: /ya, batalkan/i }).click();
        const res = await tBatal;
        if (res.status() === 200) dibatalkan = true;
        expect(res.status()).toBe(200);
        await expect(page.getByText("Surat Jalan Dibatalkan").first()).toBeVisible();
        const cek = await api<TransferMentah>(page, auth, "GET", `/transferstok/${transfer.id}`);
        expect(cek.data.status).toBe("BATAL");
        await expect.soft(page.getByRole("button", { name: /kirim barang sekarang/i }), "tombol aksi hilang setelah batal").toHaveCount(0);
      });
    } finally {
      if (!dibatalkan) await tutupSuratJalanUji(page, auth, transfer.id);
    }
  });

  test("?tab=draf membuka tab Belum Dikirim dengan status PENDING; klik tab menulis ?tab=, tab bawaan menghapusnya", async ({ page }) => {
    const berstatus = (status: string) => (r: import("@playwright/test").Response) =>
      r.request().method() === "GET" && POLA_DAFTAR.test(r.url()) && new URL(r.url()).searchParams.get("status") === status;
    const tDraf = page.waitForResponse(berstatus("PENDING"));
    await page.goto(`${URL_DAFTAR}?tab=draf`, { waitUntil: "commit" });
    expect((await tDraf).status()).toBe(200);
    await expect(page.getByRole("button", { name: "Belum Dikirim", exact: true })).toHaveAttribute("aria-pressed", "true");
    const tDikirim = page.waitForResponse(berstatus("DIKIRIM"));
    await page.getByRole("button", { name: "Dalam Perjalanan", exact: true }).click();
    await tDikirim;
    await expect(page).toHaveURL(`${URL_DAFTAR}?tab=dikirim`);
    await page.getByRole("button", { name: "Semua", exact: true }).click();
    await expect(page).toHaveURL(URL_DAFTAR);
    await expect(page.getByRole("button", { name: "Semua", exact: true })).toHaveAttribute("aria-pressed", "true");
  });

  test("daftar yang gagal dimuat menampilkan pesan galat, bukan tabel kosong", async ({ page }) => {
    // Setiap GET daftar dijawab 500; React Query mengulang sekali (retry 1).
    await page.route(POLA_DAFTAR, (route) => route.fulfill(JAWAB_GAGAL));
    await page.goto(URL_DAFTAR, { waitUntil: "commit" });
    await expect(page.getByRole("alert").filter({ hasText: "Gagal memuat surat jalan" })).toBeVisible();
    await expect(page.locator("table")).toHaveCount(0);
  });
});