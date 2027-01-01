import { test, expect, type Page } from "@playwright/test";
import { VERSI_SYARAT } from "@/features/legal/berlaku";
import { KOMPONEN_SYARAT, SYARAT_SISTEM, teksSyaratAndroid } from "@/features/unduh-android/syarat-sistem";

/**
 * Laman unduhan aplikasi Android /unduh (PW95, frontend-web#26; keputusan
 * UA1a sampai UA4a di modul/unduh-android.md). Laman publik tanpa sesi,
 * dibuka juga dari dialog pembaruan aplikasi (MB18).
 *
 * versi.json disajikan Caddy dari folder volume VPS (backend-js AR108),
 * sehingga di dev dan e2e path-nya dijawab 404 oleh Next. Keadaan gagal
 * memakai 404 sungguhan itu; keadaan berhasil memakai tiruan.
 */

const VERSI = "**/berkas/android/versi.json";
const SHA = "3f".repeat(32);
const ISI_SAH = {
  versionCode: 1,
  versionName: "1.0.0",
  url: "http://localhost:3000/unduh",
  apk: "/berkas/android/tachyon-pos-1.0.0.apk",
  ukuran: 50_659_123,
  sha256: SHA,
  minVersionCode: 1,
  tanggal: "2027-01-15",
  catatan: "Rilis pertama.",
};

async function tiruVersi(page: Page, isi: unknown) {
  await page.route(VERSI, (route) =>
    // simulasi: versi.json disajikan Caddy di produksi (AR108), tidak ada di dev
    // maupun e2e; Next selalu menjawab 404 untuk path ini.
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(isi) }),
  );
}

/** Pencatat permintaan /api/ di luar pemulihan sesi bawaan setiap laman. */
function catatApiToko(page: Page): string[] {
  const tercatat: string[] = [];
  page.on("request", (r) => {
    const url = new URL(r.url());
    if (!url.pathname.startsWith("/api/")) return;
    if (/\/api\/(akun\/auth\/refreshtoken|pengguna\/pin-refresh)$/.test(url.pathname)) return;
    tercatat.push(`${r.method()} ${url.pathname}`);
  });
  return tercatat;
}

const kartu = (page: Page) => page.locator("section[aria-labelledby=judul-versi]");

test.describe("Laman unduhan Android (tamu)", () => {
  for (const lebar of [390, 1280]) {
    test(`${lebar} px: terbuka tanpa login dan menampilkan info versi dari versi.json`, async ({ page }) => {
      await page.setViewportSize({ width: lebar, height: 900 });
      const apiToko = catatApiToko(page);
      await tiruVersi(page, ISI_SAH);
      await page.goto("/unduh");

      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Unduh Tachyon POS untuk Android");
      await expect(page).toHaveURL(/\/unduh$/);
      await expect(page).toHaveTitle("Unduh aplikasi Android · Tachyon POS");
      await expect(kartu(page).getByRole("heading", { name: "Versi 1.0.0" })).toBeVisible();
      for (const [label, nilai] of [
        ["Tanggal rilis", "15 Januari 2027"],
        ["Ukuran", "48,3 MB"],
        ["Syarat", teksSyaratAndroid(SYARAT_SISTEM)],
      ]) {
        await expect(kartu(page).locator("dt", { hasText: label }).locator("+ dd")).toHaveText(nilai);
      }
      // SHA-256 sah di versi.json, tetapi tidak ditampilkan (UA5a).
      await expect(kartu(page).locator("dt")).toHaveText(["Tanggal rilis", "Ukuran", "Syarat"]);
      await expect(page.getByText(SHA)).toHaveCount(0);
      await expect(kartu(page).getByText("Rilis pertama.")).toBeVisible();
      await expect(page.getByRole("link", { name: "Unduh APK" })).toHaveAttribute(
        "href",
        "http://localhost:3000/berkas/android/tachyon-pos-1.0.0.apk",
      );

      // Panduan teks saja (UA3a): empat langkah, tanpa gambar.
      await expect(page.locator("#judul-panduan + p + ol > li")).toHaveCount(4);
      await expect(page.locator("main img")).toHaveCount(0);

      // Tanpa sidebar, tanpa gulir samping, tanpa data toko.
      await expect(page.locator("[data-sidebar], [data-slot=sidebar]")).toHaveCount(0);
      const lebarGulir = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(lebarGulir).toBeLessThanOrEqual(lebar);
      await page.waitForLoadState("networkidle");
      expect(apiToko).toEqual([]);
    });
  }

  test("contoh versi.json di tiket: field kosong, 0, atau tidak sah disembunyikan (UA2a)", async ({ page }) => {
    await tiruVersi(page, {
      ...ISI_SAH,
      ukuran: 0,
      sha256: "<sha256 berkas apk>",
      tanggal: "2027-01-xx",
      catatan: "",
    });
    await page.goto("/unduh");
    await expect(kartu(page).getByRole("heading", { name: "Versi 1.0.0" })).toBeVisible();
    await expect(kartu(page).locator("dt")).toHaveText(["Syarat"]);
    await expect(kartu(page).getByText("Catatan rilis")).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Unduh APK" })).toBeVisible();
  });

  test("versi.json belum ada (404 sungguhan): pesan galat, tanpa diulang, lalu Coba lagi berhasil", async ({ page }) => {
    let permintaan = 0;
    page.on("request", (r) => {
      if (r.url().endsWith("/berkas/android/versi.json")) permintaan++;
    });
    const pertama = page.waitForResponse((r) => r.url().endsWith("/berkas/android/versi.json"));
    await page.goto("/unduh");
    expect((await pertama).status()).toBe(404);

    const galat = kartu(page).getByRole("alert");
    await expect(galat.getByRole("heading", { name: "Info versi belum dapat dibaca" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Unduh APK" })).toHaveCount(0);
    await page.waitForLoadState("networkidle");
    expect(permintaan, "404 tidak diulang (keputusan rancangan 40)").toBe(1);

    await tiruVersi(page, ISI_SAH);
    await galat.getByRole("button", { name: "Coba lagi" }).click();
    await expect(kartu(page).getByRole("heading", { name: "Versi 1.0.0" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Unduh APK" })).toBeVisible();
    expect(permintaan).toBe(2);
  });

  test("isi tidak sah (tanpa apk, atau bukan JSON): pesan galat, bukan halaman rusak", async ({ page }) => {
    await tiruVersi(page, { ...ISI_SAH, apk: "" });
    await page.goto("/unduh");
    await expect(kartu(page).getByRole("alert")).toContainText("Info versi belum dapat dibaca");

    await page.unroute(VERSI);
    await page.route(VERSI, (route) =>
      // simulasi: berkas versi.json rusak di folder VPS tidak dapat dibuat di dev.
      route.fulfill({ status: 200, contentType: "application/json", body: "{bukan json" }),
    );
    await kartu(page).getByRole("button", { name: "Coba lagi" }).click();
    await expect(kartu(page).getByRole("alert")).toContainText("Info versi belum dapat dibaca");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("tanpa harga, plan, ajakan upgrade, maupun tautan ke /daftar atau laman utama (UA4a)", async ({ page }) => {
    await tiruVersi(page, ISI_SAH);
    await page.goto("/unduh");
    await expect(page.getByRole("link", { name: "Unduh APK" })).toBeVisible();

    const teks = await page.locator("body").innerText();
    expect(teks).not.toMatch(/Rp\s?\d|harga|\bpaket\b|\bplan\b|upgrade|naik paket|langganan|coba gratis|daftar/i);
    const tautan = await page.locator("a").evaluateAll((a) => a.map((el) => el.getAttribute("href")));
    // Sejak PW87 kaki laman memuat tautan legal publik (keputusan Nizar, frontend-web#14).
    expect(tautan).toEqual([
      "http://localhost:3000/berkas/android/tachyon-pos-1.0.0.apk",
      // Syarat Layanan ditautkan selama VERSI_SYARAT terisi (PW109).
      ...(VERSI_SYARAT ? ["/syarat-layanan"] : []),
      "/kebijakan-privasi",
      "/hapus-akun",
    ]);
    await expect(page.getByText("C.V. TACHYON TECH LABS")).toBeVisible();
  });

  test("syarat sistem belum disetujui (MB41): bagiannya tidak tampil (SS2a)", async ({ page }) => {
    test.skip(SYARAT_SISTEM !== null, "Tabel MB41 sudah diisi; diuji skenario berikutnya.");
    await tiruVersi(page, ISI_SAH);
    await page.goto("/unduh");
    await expect(kartu(page).locator("dt", { hasText: "Syarat" }).locator("+ dd")).toHaveText("Android 7.0 atau lebih baru");
    await expect(page.getByText("Syarat sistem")).toHaveCount(0);
  });

  for (const lebar of [390, 768, 1280]) {
    test(`${lebar} px: syarat sistem Minimum dan Rekomendasi sama dengan konstanta, tanpa melebar (SS1a)`, async ({ page }) => {
      const syarat = SYARAT_SISTEM;
      test.skip(syarat === null, "Menunggu tabel MB41 yang disetujui (frontend-flutter#67).");
      if (!syarat) return;
      await page.setViewportSize({ width: lebar, height: 900 });
      await tiruVersi(page, ISI_SAH);
      await page.goto("/unduh");

      const kotak = [];
      for (const [nama, nilai] of [
        ["Minimum", syarat.minimum],
        ["Rekomendasi", syarat.rekomendasi],
      ] as const) {
        const bagian = page.getByRole("region", { name: nama, exact: true });
        await expect(bagian.locator("dt")).toHaveText(KOMPONEN_SYARAT.map((k) => k.label));
        await expect(bagian.locator("dd")).toHaveText(KOMPONEN_SYARAT.map((k) => nilai[k.kunci]));
        kotak.push((await bagian.boundingBox())!);
      }
      const [minimum, rekomendasi] = kotak;
      const panduan = (await page.getByRole("region", { name: "Cara memasang" }).boundingBox())!;
      if (lebar < 768) {
        expect(rekomendasi.y, "bertumpuk").toBeGreaterThanOrEqual(minimum.y + minimum.height);
        expect(panduan.y, "sebelum panduan").toBeGreaterThanOrEqual(rekomendasi.y + rekomendasi.height);
      } else {
        expect(rekomendasi.y, "berdampingan").toBeCloseTo(minimum.y, 0);
        const garis = await page.locator("[aria-labelledby=judul-syarat-sistem] dt").evaluateAll((e) =>
          e.map((x) => Math.round(x.getBoundingClientRect().top)),
        );
        expect(garis.slice(0, KOMPONEN_SYARAT.length), "baris kedua kartu sejajar").toEqual(garis.slice(KOMPONEN_SYARAT.length));
        expect(rekomendasi.x).toBeGreaterThanOrEqual(minimum.x + minimum.width);
        expect(minimum.y, "di bawah panduan").toBeGreaterThanOrEqual(panduan.y + panduan.height);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(lebar);
    });
  }
});
