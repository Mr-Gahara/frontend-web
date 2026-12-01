import { test, expect, type Page } from "@playwright/test";
import { BASIS, bukaDenganAuth, login, type Auth } from "../../helpers/transfer-uji";
import { pantauPermintaan } from "../../helpers/reservasi-uji";
import {
  batalkanPenjualanUji,
  bukaAksiBaris,
  buatDraftLewatUi,
  detailPenjualan,
  hapusDraft,
  metodeUji,
  siapkanFixture,
  simpanLewatApi,
} from "../../helpers/penjualan-uji";
import { teksAkunTujuan } from "../../../features/pembayaran/payload";
import { api } from "../../helpers/transfer-uji";
import { saldoAkun } from "../../helpers/akun-kas-uji";
import { formatRupiah } from "../../../lib/format";

/*
 * Spec form pembayaran penjualan, ditulis ulang untuk backend 465b438
 * (keputusan penyesuaian 465b438). Spec lama lolos tanpa membuktikan apa
 * pun: test utamanya menunggu teks "berhasil" yang masih tampil dari toast
 * buat invoice, dan alurnya (bayar DRAFT, pilih akun kas) tidak berlaku
 * lagi. Setiap test membuat penjualan uji sendiri lewat helper bersama lalu
 * membersihkannya: DRAFT dihapus, penjualan tersimpan di-void. Pembayaran
 * yang berhasil diuji spec alur penjualan, kecuali pembayaran tunai dengan
 * uang diterima dan kembalian (PW38, UT1a sampai UT4a) di akhir berkas ini.
 * Label isian nominal "Jumlah Bayar" sejak PW38 (sebelumnya "Jumlah
 * Diterima", UT2a).
 */
const DAFTAR = BASIS + "/dashboard/outlet/penjualan";
const POLA_BAYAR = /\/api\/pembayaran(\?|$)/i;

async function siapkanTersimpan(page: Page, auth: Auth) {
  const fx = await siapkanFixture(page, auth, 20);
  const penjualan = await buatDraftLewatUi(page, 1);
  await simpanLewatApi(page, auth, penjualan.id, fx);
  return penjualan;
}

test.describe("Form pembayaran penjualan", () => {
  test.setTimeout(120_000);

  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test("halaman bayar untuk DRAFT menampilkan pesan dan tautan ke detail, tanpa form", async ({ page }) => {
    const auth = await bukaDenganAuth(page, DAFTAR);
    await siapkanFixture(page, auth, 20);
    const penjualan = await buatDraftLewatUi(page, 1);
    try {
      await page.goto(`${DAFTAR}/${penjualan.id}/pembayaran`);
      await expect(page.getByText(/penjualan masih draft/i)).toBeVisible();
      await expect(page.getByRole("heading", { name: /terima pembayaran/i })).toHaveCount(0);
      await page.getByRole("button", { name: /ke detail penjualan/i }).click();
      await expect(page).toHaveURL(new RegExp(`/penjualan/${penjualan.id}$`));
    } finally {
      await hapusDraft(page, auth, penjualan.id);
    }
  });

  test("penjualan tersimpan: menu daftar, akun tujuan dari metode, validasi, uang pas, dan batal tanpa POST", async ({
    page,
  }) => {
    const auth = await bukaDenganAuth(page, DAFTAR);
    const penjualan = await siapkanTersimpan(page, auth);
    try {
      await test.step("menu Terima Pembayaran di daftar membuka form", async () => {
        await page.goto(DAFTAR);
        await bukaAksiBaris(page, penjualan.noReferensi, /terima pembayaran/i);
        await expect(page.getByRole("heading", { name: /terima pembayaran/i })).toBeVisible();
        await expect(
          page.getByRole("combobox").filter({ hasText: /pilih akun kas/i }),
          "isian akun kas sudah tidak ada",
        ).toHaveCount(0);
      });

      await test.step("tanpa metode: pesan metode dan dialog tidak muncul", async () => {
        await page.getByRole("button", { name: /proses pembayaran/i }).click();
        await expect(page.getByText("Silakan pilih Metode Pembayaran.")).toBeVisible();
        await expect(page.getByRole("alertdialog")).toHaveCount(0);
      });

      await test.step("akun kas tujuan mengikuti metode yang dipilih", async () => {
        await expect(page.getByLabel("Akun Kas Tujuan")).toHaveText("Pilih metode pembayaran lebih dulu.");
        const metode = await metodeUji(page, auth);
        await page.getByRole("combobox").filter({ hasText: /pilih metode/i }).click();
        await page.getByRole("option", { name: metode.namaPembayaran, exact: true }).click();
        await expect(page.getByLabel("Akun Kas Tujuan")).toHaveText(teksAkunTujuan(metode));
      });

      await test.step("jumlah kosong dan jumlah melebihi sisa tagihan ditolak form", async () => {
        const jumlah = page.getByLabel(/jumlah bayar/i);
        await jumlah.clear();
        await page.getByRole("button", { name: /proses pembayaran/i }).click();
        await expect(page.getByText("Jumlah pembayaran tidak valid.")).toBeVisible();
        await jumlah.fill("999999999999");
        await page.getByRole("button", { name: /proses pembayaran/i }).click();
        await expect(page.getByText(/jumlah bayar tidak boleh melebihi sisa tagihan/i)).toBeVisible();
        await expect(page.getByRole("alertdialog")).toHaveCount(0);
      });

      await test.step("uang pas mengisi sisa tagihan dari backend, simulasi sisa Rp 0", async () => {
        const { sisaTagihan } = await detailPenjualan(page, auth, penjualan.id);
        await page.getByRole("button", { name: /bayar uang pas/i }).click();
        await expect(page.getByLabel(/jumlah bayar/i)).toHaveValue(new Intl.NumberFormat("id-ID").format(sisaTagihan));
        const simulasi = page.getByText(/simulasi setelah pembayaran/i).locator("..");
        await expect(simulasi.getByText(/^rp\s*0$/i)).toBeVisible();
      });

      await test.step("batal di dialog konfirmasi: dialog tertutup, tanpa POST, dan tetap di form", async () => {
        const kirim = pantauPermintaan(page, "POST", POLA_BAYAR);
        await page.getByRole("button", { name: /proses pembayaran/i }).click();
        const dialog = page.getByRole("alertdialog");
        await expect(dialog).toBeVisible();
        await dialog.getByRole("button", { name: /^batal$/i }).click();
        await expect(dialog).toBeHidden();
        await expect(page.getByRole("heading", { name: /terima pembayaran/i })).toBeVisible();
        expect(kirim.jumlah(), "batal tidak mengirim POST /pembayaran").toBe(0);
        kirim.lepas();
      });
    } finally {
      await batalkanPenjualanUji(page, auth, penjualan.id);
    }
  });

  test("tunai: uang diterima opsional, kembalian di simulasi dan konfirmasi, kas sebesar jumlah bayar, dan riwayat (PW38)", async ({
    page,
  }) => {
    type Metode = { id: string; namaPembayaran: string; kategori: string; isActive: boolean; akunKas?: { id: string } | null };
    const auth = await bukaDenganAuth(page, DAFTAR);
    const semua = (await api<Metode[]>(page, auth, "GET", "/metodepembayaran")).data ?? [];
    const mesin = (await api<{ akunKasID: string }[]>(page, auth, "GET", "/sesikasir/perangkat")).data ?? [];
    const laci = new Set(mesin.map((m) => m.akunKasID));
    const tunai = semua.find((m) => m.isActive && m.kategori === "tunai" && m.akunKas?.id && !laci.has(m.akunKas.id));
    const nonTunai = semua.find((m) => m.isActive && m.kategori !== "tunai" && m.akunKas?.id);
    expect(tunai, "metode tunai aktif yang bukan laci mesin kasir").toBeTruthy();
    expect(nonTunai, "metode non-tunai aktif").toBeTruthy();

    const penjualan = await siapkanTersimpan(page, auth);
    try {
      const { sisaTagihan } = await detailPenjualan(page, auth, penjualan.id);
      const jumlah = Math.min(10000, sisaTagihan);
      const diterima = jumlah + 5000;
      await page.goto(`${DAFTAR}/${penjualan.id}/pembayaran`);
      const pilihMetode = async (nama: string) => {
        const pemicu = [/pilih metode/i, tunai!.namaPembayaran, nonTunai!.namaPembayaran];
        await page.getByRole("combobox").filter({ hasText: new RegExp(pemicu.map((t) => (typeof t === "string" ? t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") : t.source)).join("|"), "i") }).click();
        await page.getByRole("option", { name: nama, exact: true }).click();
      };

      await test.step("non-tunai tanpa isian uang diterima; tunai memunculkannya", async () => {
        await pilihMetode(nonTunai!.namaPembayaran);
        await expect(page.getByLabel(/uang diterima/i)).toHaveCount(0);
        await pilihMetode(tunai!.namaPembayaran);
        await expect(page.getByLabel(/uang diterima/i)).toBeVisible();
      });

      await test.step("uang diterima kurang dari jumlah bayar ditahan tanpa POST", async () => {
        const kirim = pantauPermintaan(page, "POST", POLA_BAYAR);
        await page.getByLabel(/jumlah bayar/i).fill(String(jumlah));
        await page.getByLabel(/uang diterima/i).fill(String(jumlah - 1));
        await page.getByRole("button", { name: /proses pembayaran/i }).click();
        await expect(page.getByText("Uang diterima tidak boleh kurang dari jumlah bayar.")).toBeVisible();
        await expect(page.getByRole("alertdialog")).toHaveCount(0);
        expect(kirim.jumlah()).toBe(0);
        kirim.lepas();
      });

      await test.step("berganti ke non-tunai mengosongkan uang diterima", async () => {
        await pilihMetode(nonTunai!.namaPembayaran);
        await pilihMetode(tunai!.namaPembayaran);
        await expect(page.getByLabel(/uang diterima/i)).toHaveValue("");
      });

      await test.step("kembalian di simulasi dan dialog; POST membawa uangDiterima, kas sebesar jumlah bayar", async () => {
        const saldoAwal = await saldoAkun(page, auth, tunai!.akunKas!.id);
        await page.getByLabel(/uang diterima/i).fill(String(diterima));
        const simulasi = page.getByText(/simulasi setelah pembayaran/i).locator("..");
        await expect(simulasi.getByText("Uang Diterima")).toBeVisible();
        await expect(simulasi.getByText("Kembalian").locator("..")).toContainText(formatRupiah(5000));

        await page.getByRole("button", { name: /proses pembayaran/i }).click();
        const dialog = page.getByRole("alertdialog");
        await expect(dialog).toContainText(`Uang diterima ${formatRupiah(diterima)}, kembalian ${formatRupiah(5000)}.`);
        const tunggu = page.waitForResponse((r) => r.request().method() === "POST" && POLA_BAYAR.test(r.url()));
        await dialog.getByRole("button", { name: /ya, catat pembayaran/i }).click();
        const res = await tunggu;
        const body = await res.json();
        expect(res.status(), JSON.stringify(body).slice(0, 200)).toBe(201);
        expect(res.request().postDataJSON()).toMatchObject({ jumlahBayar: jumlah, uangDiterima: diterima });
        expect(res.request().postDataJSON()).not.toHaveProperty("kembalian");
        expect(body.data).toMatchObject({ uangDiterima: diterima, kembalian: 5000 });
        expect(await saldoAkun(page, auth, tunai!.akunKas!.id), "kas bertambah sebesar jumlah bayar").toBe(saldoAwal + jumlah);
      });

      await test.step("riwayat detail menampilkan uang diterima dan kembalian di bawah nominal", async () => {
        await page.goto(`${DAFTAR}/${penjualan.id}`);
        await expect(page.getByText(`Diterima ${formatRupiah(diterima)} · Kembali ${formatRupiah(5000)}`)).toBeVisible();
      });
    } finally {
      await batalkanPenjualanUji(page, auth, penjualan.id);
    }
  });
});
