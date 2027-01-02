import { expect, test, type Page } from "@playwright/test";
import { BASIS, api, bukaDenganAuth, login, type Auth } from "../../helpers/transfer-uji";
import {
  NAMA_ASET_BOOKING,
  NAMA_PELANGGAN_BOOKING,
  batalkanBooking,
  bersihkanSisaBooking,
  buatBooking,
  siapkanFixtureBooking,
  tanggalLokal,
  unik,
} from "../../helpers/reservasi-uji";

/*
 * Nama pelanggan yang diganti langsung tampil di booking dan membership
 * (PW128, B412), serta daftar penjualan (PW139). Halaman tujuan dibuka lebih dulu agar cache web dan cache
 * backend sama-sama berisi nama lama, lalu perpindahan halaman lewat sidebar:
 * page.goto dan reload membuang cache React Query dan menyembunyikan nama
 * yang basi. Pelanggan fixture booking dipulihkan namanya di finally.
 */

const URL_RESERVASI = BASIS + "/dashboard/outlet/reservasi";
const URL_MEMBERSHIP = BASIS + "/dashboard/outlet/membership";
const URL_PENJUALAN = BASIS + "/dashboard/outlet/penjualan";
const URL_PELANGGAN = BASIS + "/dashboard/outlet/pelanggan";
const PREFIKS_PAKET = "E2E Paket Segar";
/** Jauh di bawah cache 60 detik (booking) dan 5 menit (membership, penjualan) di web. */
const BATAS_SEGAR = 10_000;

type Mentah = { id?: string; _id?: string };
const idDari = (x: Mentah) => String(x.id ?? x._id);

/** Pindah halaman di klien lewat sidebar, tanpa memuat ulang aplikasi. */
async function lewatSidebar(page: Page, menu: string, url: string) {
  await page.locator('[data-sidebar="sidebar"]').getByRole("button", { name: menu, exact: true }).click();
  await page.waitForURL(url);
}

/** Penjualan berada di submenu Keuangan, yang dapat masih tertutup. */
async function bukaPenjualanLewatSidebar(page: Page) {
  const sidebar = page.locator("[data-sidebar=\"sidebar\"]");
  const tautan = sidebar.locator("[data-sidebar=\"menu-sub-button\"]").getByText("Penjualan", { exact: true });
  if (!(await tautan.isVisible())) await sidebar.getByRole("button", { name: "Keuangan", exact: true }).click();
  await tautan.click();
  await page.waitForURL(URL_PENJUALAN);
}

/** Mengganti nama pelanggan lewat dialog Edit di laman Pelanggan. */
async function gantiNama(page: Page, lama: string, baru: string) {
  await page.getByPlaceholder("Cari nama pelanggan...").fill(lama);
  const baris = page.locator("tbody tr").filter({ has: page.getByText(lama, { exact: true }) });
  await expect(baris).toHaveCount(1, { timeout: 15_000 });
  await baris.getByRole("button", { name: "Buka menu" }).click();
  await page.getByRole("menuitem", { name: "Edit" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel(/^Nama Pelanggan/).fill(baru);
  const tPut = page.waitForResponse((r) => r.request().method() === "PUT" && /\/api\/pelanggan\/[0-9a-f]{24}$/i.test(r.url()));
  await dialog.getByRole("button", { name: "Simpan Perubahan" }).click();
  expect((await tPut).status(), "PUT /pelanggan/:id").toBe(200);
  await expect(dialog).toBeHidden({ timeout: 15_000 });
}

async function pulihkanNama(page: Page, auth: Auth, id: string) {
  const r = await api(page, auth, "PUT", "/pelanggan/" + id, { namaPelanggan: NAMA_PELANGGAN_BOOKING });
  expect.soft(r.status, "pulihkan nama pelanggan uji: " + r.pesan).toBe(200);
}

/** Satu jam mulai semenit lalu, tetapi tidak sebelum tengah malam hari ini. */
function rentangSekarang() {
  const kini = new Date();
  const mulai = new Date(kini.getTime() - 60_000);
  if (tanggalLokal(mulai) !== tanggalLokal(kini)) mulai.setTime(kini.getTime());
  mulai.setMilliseconds(0);
  return { mulai, selesai: new Date(mulai.getTime() + 60 * 60_000) };
}

test.describe("Nama pelanggan yang diganti langsung tampil (PW128, B412)", () => {
  test.describe.configure({ timeout: 90_000 });

  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test("di daftar dan detail booking", async ({ page }) => {
    const auth = await bukaDenganAuth(page, URL_RESERVASI);
    const fx = await siapkanFixtureBooking(page, auth);
    await bersihkanSisaBooking(page, auth, fx);
    const { mulai, selesai } = rentangSekarang();
    const baru = "E2E Nama Baru " + unik();
    const barisAset = page
      .locator("div.group")
      .filter({ has: page.getByText(NAMA_ASET_BOOKING, { exact: true }) });
    const namaDiDetail = async (id: string) => {
      const r = await api<{ dataPelanggan: { namaPelanggan: string } }>(page, auth, "GET", "/sesibooking/" + id);
      expect(r.status, "GET /sesibooking/:id: " + r.pesan).toBe(200);
      return r.data.dataPelanggan.namaPelanggan;
    };
    let penjualanId: string | undefined;
    try {
      const b = await buatBooking(page, auth, fx, mulai, selesai);
      penjualanId = b.dataPenjualan?.id;
      await page.goto(URL_RESERVASI);
      await expect(barisAset.getByText(NAMA_PELANGGAN_BOOKING, { exact: true })).toBeVisible({ timeout: 15_000 });
      // Mengisi cache detail di backend dengan nama lama.
      expect(await namaDiDetail(b.id)).toBe(NAMA_PELANGGAN_BOOKING);

      await lewatSidebar(page, "Pelanggan", URL_PELANGGAN);
      await gantiNama(page, NAMA_PELANGGAN_BOOKING, baru);
      await lewatSidebar(page, "Sesi Booking & Reservasi", URL_RESERVASI);
      await expect(barisAset.getByText(baru, { exact: true })).toBeVisible({ timeout: BATAS_SEGAR });
      await expect(barisAset.getByText(NAMA_PELANGGAN_BOOKING, { exact: true })).toHaveCount(0);
      expect(await namaDiDetail(b.id), "detail booking sesudah nama diganti").toBe(baru);
    } finally {
      await pulihkanNama(page, auth, fx.pelangganId);
      await batalkanBooking(page, auth, penjualanId);
    }
  });

  test("di daftar penjualan", async ({ page }) => {
    const auth = await bukaDenganAuth(page, URL_PENJUALAN);
    const fx = await siapkanFixtureBooking(page, auth);
    await bersihkanSisaBooking(page, auth, fx);
    const { mulai, selesai } = rentangSekarang();
    const baru = "E2E Nama Baru " + unik();
    let penjualanId: string | undefined;
    try {
      penjualanId = (await buatBooking(page, auth, fx, mulai, selesai)).dataPenjualan?.id;
      await page.goto(URL_PENJUALAN);
      const baris = page.locator("tbody tr").filter({ has: page.locator(`a[href$="/penjualan/${penjualanId}"]`) });
      await expect(baris).toContainText(NAMA_PELANGGAN_BOOKING, { timeout: 15_000 });

      await lewatSidebar(page, "Pelanggan", URL_PELANGGAN);
      await gantiNama(page, NAMA_PELANGGAN_BOOKING, baru);
      await bukaPenjualanLewatSidebar(page);
      await expect(baris).toContainText(baru, { timeout: BATAS_SEGAR });
    } finally {
      await pulihkanNama(page, auth, fx.pelangganId);
      await batalkanBooking(page, auth, penjualanId);
    }
  });

  test("di daftar member", async ({ page }) => {
    const auth = await bukaDenganAuth(page, URL_MEMBERSHIP);
    const fx = await siapkanFixtureBooking(page, auth);
    await bersihkanSisaBooking(page, auth, fx);
    const { mulai, selesai } = rentangSekarang();
    const baru = "E2E Nama Baru " + unik();
    const namaPaket = `${PREFIKS_PAKET} ${unik()}`;
    const barisMember = page.getByRole("row").filter({ hasText: namaPaket });
    let penjualanId: string | undefined;
    let paketId: string | undefined;
    let memberId: string | undefined;
    try {
      penjualanId = (await buatBooking(page, auth, fx, mulai, selesai)).dataPenjualan?.id;
      const paket = await api<Mentah>(page, auth, "POST", "/paketmembership", {
        namaPaket,
        harga: 100_000,
        durasiHari: 30,
      });
      expect(paket.status, "buat paket uji: " + paket.pesan).toBe(201);
      paketId = idDari(paket.data);
      const member = await api<Mentah>(page, auth, "POST", "/membership", {
        pelangganID: fx.pelangganId,
        paketMembershipID: paketId,
        penjualanID: penjualanId,
        tanggalMulai: tanggalLokal(new Date()),
      });
      expect(member.status, "buat membership uji: " + member.pesan).toBe(201);
      memberId = idDari(member.data);
      await page.goto(URL_MEMBERSHIP);
      await expect(barisMember).toContainText(NAMA_PELANGGAN_BOOKING, { timeout: 15_000 });

      await lewatSidebar(page, "Pelanggan", URL_PELANGGAN);
      await gantiNama(page, NAMA_PELANGGAN_BOOKING, baru);
      await lewatSidebar(page, "Membership", URL_MEMBERSHIP);
      await expect(barisMember).toContainText(baru, { timeout: BATAS_SEGAR });
    } finally {
      await pulihkanNama(page, auth, fx.pelangganId);
      // Membership dihapus lebih dulu: ia menunjuk paket dan penjualan booking.
      if (memberId) expect.soft((await api(page, auth, "DELETE", "/membership/" + memberId)).status).toBeLessThan(300);
      if (paketId) expect.soft((await api(page, auth, "DELETE", "/paketmembership/" + paketId)).status).toBeLessThan(300);
      await batalkanBooking(page, auth, penjualanId);
    }
  });
});
