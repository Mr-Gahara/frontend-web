import { expect, test, type Page, type Response } from "@playwright/test";
import { BASIS, api, bukaDenganAuth, login } from "../../helpers/transfer-uji";
import { hapusLewatApi, unik } from "../../helpers/reservasi-uji";

/*
 * Daftar member dimuat ulang sesudah pelanggan dihapus (PW137). Perpindahan
 * halaman lewat sidebar, karena page.goto membuang cache React Query. Nama
 * "Pelanggan dihapus" baru dikirim backend mulai dad94da, sehingga yang
 * dibuktikan permintaan barunya, bukan teks namanya.
 */

const URL_MEMBERSHIP = BASIS + "/dashboard/outlet/membership";
const URL_PELANGGAN = BASIS + "/dashboard/outlet/pelanggan";
const adalahDaftarMember = (r: Response) =>
  r.request().method() === "GET" && /\/api\/membership(\?|$)/.test(r.url());

async function lewatSidebar(page: Page, menu: string, url: string) {
  await page.locator('[data-sidebar="sidebar"]').getByRole("button", { name: menu, exact: true }).click();
  await page.waitForURL(url);
}

test("sesudah pelanggan dihapus, daftar member dimuat ulang tanpa menunggu 5 menit", async ({ page }) => {
  test.setTimeout(60_000);
  await login(page);
  const auth = await bukaDenganAuth(page, URL_MEMBERSHIP);
  const nama = "E2E Hapus Member " + unik();
  const buat = await api<{ id: string }>(page, auth, "POST", "/pelanggan", { namaPelanggan: nama, tipePelanggan: "umum" });
  expect(buat.status, "buat pelanggan uji: " + buat.pesan).toBe(201);
  let terhapus = false;
  try {
    await page.goto(URL_MEMBERSHIP);
    await expect(page.getByRole("heading", { name: "Manajemen Membership" })).toBeVisible({ timeout: 15_000 });
    await page.waitForLoadState("networkidle");

    let permintaan = 0;
    page.on("response", (r) => {
      if (adalahDaftarMember(r)) permintaan += 1;
    });
    await lewatSidebar(page, "Pelanggan", URL_PELANGGAN);
    await page.getByPlaceholder("Cari nama pelanggan...").fill(nama);
    const baris = page.locator("tbody tr").filter({ has: page.getByText(nama, { exact: true }) });
    await expect(baris).toHaveCount(1, { timeout: 15_000 });
    expect(permintaan, "daftar member masih dari cache sebelum hapus").toBe(0);

    await baris.getByRole("button", { name: "Buka menu" }).click();
    await page.getByRole("menuitem", { name: "Hapus" }).click();
    const tHapus = page.waitForResponse((r) => r.request().method() === "DELETE" && /\/api\/pelanggan\/[0-9a-f]{24}$/i.test(r.url()));
    await page.getByRole("alertdialog").getByRole("button", { name: "Hapus", exact: true }).click();
    expect((await tHapus).status(), "DELETE /pelanggan/:id").toBe(200);
    terhapus = true;
    await expect(page.getByRole("alertdialog")).toBeHidden({ timeout: 15_000 });

    await lewatSidebar(page, "Membership", URL_MEMBERSHIP);
    await expect(page.getByRole("heading", { name: "Manajemen Membership" })).toBeVisible({ timeout: 15_000 });
    await expect.poll(() => permintaan, { message: "GET /membership sesudah hapus", timeout: 10_000 }).toBeGreaterThan(0);
  } finally {
    if (!terhapus) await hapusLewatApi(page, auth, "/pelanggan", buat.data.id);
  }
});
