import { readFileSync } from "node:fs";
import ExcelJS from "exceljs";
import { expect, test, type Page, type Response } from "@playwright/test";
import { saldoAkun } from "../../helpers/akun-kas-uji";
import { bukaPanelFilter, pilihanPanel, terapkanPanelFilter } from "../../helpers/filter-uji";
import { unik } from "../../helpers/reservasi-uji";
import {
  PERANGKAT_UJI,
  bersihkanMesinUji,
  bukaKasirLewatAplikasi,
  detailSesi,
  sesiBuka,
  siapkanLaciUji,
} from "../../helpers/sesi-kasir-uji";
import { api, bukaDenganAuth, login, type Auth } from "../../helpers/transfer-uji";
import {
  LABEL_STATUS_PERIODE,
  URL_LAPORAN_TUTUP_KASIR,
  angkaStruk,
  judulLaporan,
  subjudulLaporan,
  teksSesiPeriode,
  waktuBaris,
  waktuStruk,
} from "../../../features/sesi-kasir/laporan";
import type { PeriodeKasir, PeriodeKasirDetail } from "../../../types/sesiKasir";

/*
 * Laporan Tutup Kasir (PW10, desain A; B375, B376): daftar periode dan
 * laporan bersusunan struk, dengan angka dari respons nyata. Sesi dibuka
 * lewat API aplikasi dan ditutup lewat API sebagai data milik Mesin Kasir
 * (keputusan rancangan butir 23); yang diuji di sini tampilan laporannya.
 */

const POLA_DAFTAR = /\/api\/sesikasir\/periode\?/i;
const tungguDaftar = (page: Page, syarat: (q: URLSearchParams) => boolean = () => true) =>
  page.waitForResponse(
    (r) => r.request().method() === "GET" && POLA_DAFTAR.test(r.url()) && syarat(new globalThis.URL(r.url()).searchParams),
  );
const isi = async <T>(r: Response) => ((await r.json()) as { data: T }).data;

async function detailPeriode(page: Page, auth: Auth, id: string): Promise<PeriodeKasirDetail> {
  const baca = await api<PeriodeKasirDetail>(page, auth, "GET", "/sesikasir/periode/" + id);
  expect(baca.status, "baca periode: " + baca.pesan).toBe(200);
  return baca.data;
}

const PX_PER_MM = 96 / 25.4;

const baris = (page: Page) => page.getByRole("row").filter({ has: page.getByRole("cell") });

/**
 * Jumlah lembar bila dicetak ke kertas printer berukuran tetap (mm). Seperti
 * dialog cetak, isi dikecilkan ke kertas bila @page meminta ukuran lain
 * (preferCSSPageSize dimatikan).
 */
async function jumlahLembar(page: Page, lebarMm: number, tinggiMm: number) {
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  const pdf = await page.pdf({ width: `${lebarMm}mm`, height: `${tinggiMm}mm`, preferCSSPageSize: false });
  return [...pdf.toString("latin1").matchAll(/\/MediaBox\s*\[/g)].length;
}

test.describe("Laporan Tutup Kasir", () => {
  test("menu Laporan membuka daftar; setiap baris sama dengan respons, dan filter periode dikirim ke server", async ({
    page,
  }) => {
    await login(page);
    const tAwal = tungguDaftar(page);
    await bukaDenganAuth(page, URL_LAPORAN_TUTUP_KASIR);
    const awal = await tAwal;
    expect(awal.status()).toBe(200);
    const q = new globalThis.URL(awal.url()).searchParams;
    expect(q.get("page"), "halaman pertama").toBe("1");
    expect(q.get("limit"), "ukuran bawaan").toBe("10");
    expect(q.get("dari"), "tanpa periode bawaan").toBeNull();

    await expect(page.getByRole("link", { name: "Tutup Kasir", exact: true })).toHaveAttribute("aria-current", "page");
    await expect(page.getByRole("heading", { name: "Laporan Tutup Kasir", level: 2 })).toBeVisible();
    // TH1a menetralkan padding anak langsung layout Keuangan; kartu tetap
    // berpadding karena berada di dalam pembungkus SP1a (28 November 2026).
    const kartu = page.getByRole("region", { name: "Laporan Tutup Kasir" });
    const padding = await kartu.evaluate((el) => getComputedStyle(el).paddingLeft);
    expect(padding, "padding kartu Laporan Tutup Kasir di desktop").toBe("24px");

    const data = await isi<PeriodeKasir[]>(awal);
    test.skip(data.length === 0, "belum ada periode laporan tutup kasir");
    await expect(baris(page)).toHaveCount(data.length);
    for (const [i, p] of data.entries()) {
      const b = baris(page).nth(i);
      await expect(b).toContainText(waktuBaris(p.dibukaPada));
      await expect(b).toContainText(p.ditutupPada ? waktuBaris(p.ditutupPada) : "Belum ditutup");
      await expect(b).toContainText(teksSesiPeriode(p));
      await expect(b).toContainText(LABEL_STATUS_PERIODE[p.status]);
      await expect(b.getByRole("link")).toHaveAttribute("href", `${URL_LAPORAN_TUTUP_KASIR}/${p.id}`);
    }

    // Filter: Hari ini dikirim sebagai dari dan sampai, lalu Atur ulang semua kembali tanpa periode.
    const kini = new Date();
    const hari = `${kini.getFullYear()}-${String(kini.getMonth() + 1).padStart(2, "0")}-${String(kini.getDate()).padStart(2, "0")}`;
    const panel = await bukaPanelFilter(page);
    await pilihanPanel(panel, "Periode cepat", "Hari ini").click();
    const tHariIni = tungguDaftar(page, (p) => p.get("dari") === hari && p.get("sampai") === hari && p.get("page") === "1");
    await terapkanPanelFilter(panel);
    expect((await tHariIni).status()).toBe(200);
    const pil = page.getByRole("group", { name: "Filter aktif" });
    await expect(pil.getByRole("button", { name: /^Hapus filter Dibuka Hari ini · / })).toBeVisible();
    // Kunci tanpa filter masih segar di cache (staleTime), sehingga dibuktikan dari tampilan.
    await pil.getByRole("button", { name: "Atur ulang semua" }).click();
    await expect(pil).toBeHidden();
    await expect(baris(page)).toHaveCount(data.length);
    await expect(baris(page).first()).toContainText(waktuBaris(data[0].dibukaPada));
  });

  test("periode berjalan: badge karamel, keterangan tanpa laporan, dan tautan dari rincian sesi; sesudah ditutup laporannya sama dengan respons", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await login(page);
    const auth: Auth = await bukaDenganAuth(page, URL_LAPORAN_TUTUP_KASIR);
    const lain = (await sesiBuka(page, auth)).filter((s) => s.installationId !== PERANGKAT_UJI.installationId);
    test.skip(lain.length > 0, "mesin kasir lain masih buka, sehingga periode uji tidak tertutup oleh sesi uji");
    const laci = await siapkanLaciUji(page, auth);
    await bersihkanMesinUji(page, auth, laci.id);
    const nama = `E2E Kasir Laporan ${unik()}`;

    try {
      const pasang = await api(page, auth, "POST", "/sesikasir/perangkat", {
        installationId: PERANGKAT_UJI.installationId,
        namaPerangkat: nama,
        akunKasID: laci.id,
      });
      expect(pasang.status, "pasang mesin kasir uji: " + pasang.pesan).toBe(200);
      const saldo = await saldoAkun(page, auth, laci.id);
      const sesi = await bukaKasirLewatAplikasi(saldo);
      const periodeID = (await detailSesi(page, auth, sesi.id)).periodeKasirID;
      expect(periodeID, "sesi baru bergabung ke periode (B376)").toBeTruthy();

      // Daftar: periode berjalan paling atas, badge Berjalan berwarna lain dari Selesai.
      const tDaftar = tungguDaftar(page);
      await page.reload();
      const data = await isi<PeriodeKasir[]>(await tDaftar);
      expect(data[0]?.id, "periode berjalan terbaru di atas").toBe(periodeID);
      const badgeBerjalan = baris(page).first().getByText("Berjalan", { exact: true });
      await expect(badgeBerjalan).toBeVisible();
      const selesai = data.findIndex((p) => p.status === "TUTUP");
      if (selesai >= 0) {
        const warna = (l: ReturnType<Page["getByText"]>) => l.evaluate((el) => getComputedStyle(el).backgroundColor);
        const badgeSelesai = baris(page).nth(selesai).getByText("Selesai", { exact: true });
        expect(await warna(badgeBerjalan), "Berjalan dan Selesai berbeda warna").not.toBe(await warna(badgeSelesai));
      }

      // Detail periode BUKA: keterangan, tanpa struk.
      await baris(page).first().getByRole("link").click();
      await expect(page).toHaveURL(new RegExp(`${URL_LAPORAN_TUTUP_KASIR}/${periodeID}$`));
      await expect(page.getByText("Laporan tersedia setelah semua mesin kasir di outlet ditutup.")).toBeVisible({
        timeout: 20_000,
      });
      await expect(page.getByRole("article", { name: "Struk laporan tutup kasir" })).toHaveCount(0);
      await expect(page.getByRole("button", { name: "Cetak struk" }), "periode BUKA tidak dicetak").toHaveCount(0);
      await expect(page.getByRole("button", { name: "Unduh" }), "periode BUKA tidak diunduh").toHaveCount(0);

      // Rincian sesi menautkan ke periodenya.
      await page.goto(`/dashboard/outlet/keuangan/mesinKasir/${sesi.id}`);
      await page.getByRole("link", { name: "Lihat laporan tutup kasir" }).click();
      await expect(page).toHaveURL(new RegExp(`${URL_LAPORAN_TUTUP_KASIR}/${periodeID}$`));

      // Sesi terakhir ditutup menutup periode; laporan dipotret backend.
      const tutup = await api(page, auth, "POST", `/sesikasir/${sesi.id}/tutup`, { nominal: saldo });
      expect(tutup.status, "tutup sesi uji: " + tutup.pesan).toBe(200);
      await page.reload();
      const struk = page.getByRole("article", { name: "Struk laporan tutup kasir" });
      await expect(struk).toBeVisible({ timeout: 20_000 });
      const periode = await detailPeriode(page, auth, periodeID as string);
      expect(periode.status).toBe("TUTUP");
      const lap = periode.laporan!;
      expect(lap, "laporan dipotret").toBeTruthy();

      await expect(page.getByText("Selesai", { exact: true })).toBeVisible();
      await expect(page.getByRole("heading", { level: 2, name: judulLaporan(periode.dibukaPada) })).toBeVisible();
      await expect(page.getByText(subjudulLaporan(periode, lap.outlet?.nama), { exact: true })).toBeVisible();

      const bagian = struk.getByRole("region", { name: "Transaksi penjualan" });
      await expect(bagian).toContainText(lap.kasir.join(", "));
      await expect(bagian).toContainText(waktuStruk(lap.dibukaPada));
      await expect(bagian).toContainText(waktuStruk(lap.ditutupPada));
      const nilai = async (label: string) =>
        struk.locator("dl > div").filter({ has: page.getByText(label, { exact: true }) }).first().locator("dd");
      for (const [label, angka] of [
        ["Modal awal", lap.modalAwal],
        ["Total penerimaan kasir", lap.totalPenerimaanKasir],
        ["Total penerimaan invoice", lap.totalPenerimaanInvoice],
        ["Total penerimaan", lap.totalPenerimaan],
        ["Saldo akhir", lap.saldoAkhir],
        ["Transaksi selesai", lap.transaksiSelesai],
        ["Belum terbayar", lap.transaksiBelumTerbayar],
        ["Total sistem", lap.totalSistem],
        ["Tunai aktual", lap.tunaiAktual],
        ["Selisih", lap.selisih],
        ["Total produk terjual", lap.totalProdukTerjual],
      ] as const) {
        await expect(await nilai(label), label).toHaveText(angkaStruk(angka));
      }
      for (const m of lap.penerimaanPerMetode) {
        await expect(await nilai(m.namaMetodePembayaran), m.namaMetodePembayaran).toHaveText(angkaStruk(m.jumlah));
      }
    } finally {
      await bersihkanMesinUji(page, auth, laci.id);
    }
  });

  test("sesi sebelum periode tidak bertautan, dan laporan yang tidak ada menampilkan pesan", async ({ page }) => {
    await login(page);
    const auth = await bukaDenganAuth(page, URL_LAPORAN_TUTUP_KASIR);
    // Periode struk ada sejak backend AR48 (26 November 2026).
    const lama = await api<{ id: string; periodeKasirID: string | null }[]>(
      page,
      auth,
      "GET",
      "/sesikasir?status=TUTUP&sampai=2026-11-25&limit=1",
    );
    expect(lama.status).toBe(200);
    const sesi = (lama.data ?? []).find((s) => s.periodeKasirID === null);
    if (sesi) {
      await page.goto(`/dashboard/outlet/keuangan/mesinKasir/${sesi.id}`);
      await expect(page.getByText("Sesi ini dibuka sebelum laporan tutup kasir tersedia.")).toBeVisible({ timeout: 20_000 });
      await expect(page.getByRole("link", { name: "Lihat laporan tutup kasir" })).toHaveCount(0);
    } else {
      test.info().annotations.push({ type: "dilewati sebagian", description: "tidak ada sesi tanpa periode" });
    }

    await page.goto(`${URL_LAPORAN_TUTUP_KASIR}/6a0000000000000000000000`);
    await expect(page.getByText("Laporan tutup kasir tidak ditemukan.")).toBeVisible({ timeout: 20_000 });
    await page.getByRole("link", { name: "Kembali ke Laporan Tutup Kasir" }).click();
    await expect(page).toHaveURL(new RegExp(`${URL_LAPORAN_TUTUP_KASIR}$`));
  });

  test("cetak struk: tombol memanggil cetak browser, dan halaman cetak hanya struk mengikuti kertas printer (PW11, PW131)", async ({
    page,
  }) => {
    await login(page);
    const tDaftar = tungguDaftar(page);
    const auth = await bukaDenganAuth(page, URL_LAPORAN_TUTUP_KASIR);
    const tutup = (await isi<PeriodeKasir[]>(await tDaftar)).find((p) => p.status === "TUTUP");
    test.skip(!tutup, "belum ada periode tertutup");
    const lap = (await detailPeriode(page, auth, tutup!.id)).laporan!;

    await page.goto(`${URL_LAPORAN_TUTUP_KASIR}/${tutup!.id}`);
    const tombol = page.getByRole("button", { name: "Cetak struk" });
    await expect(tombol).toBeVisible({ timeout: 20_000 });
    // Dialog cetak browser tidak dapat dikendalikan Playwright; window.print dicatat.
    await page.evaluate(() => {
      (window as unknown as { jumlahCetak: number }).jumlahCetak = 0;
      window.print = () => {
        (window as unknown as { jumlahCetak: number }).jumlahCetak += 1;
      };
    });
    await tombol.click();
    expect(await page.evaluate(() => (window as unknown as { jumlahCetak: number }).jumlahCetak)).toBe(1);

    // Di layar salinan cetak tersembunyi; saat cetak hanya salinan itu yang tampil.
    const cetak = page.getByRole("article", { name: "Struk cetak laporan tutup kasir" });
    await expect(cetak).toBeHidden();
    await page.emulateMedia({ media: "print" });
    await expect(cetak).toBeVisible();
    await expect(page.getByRole("article", { name: "Struk laporan tutup kasir" })).toBeHidden();
    await expect(page.getByRole("button", { name: "Cetak struk" })).toBeHidden();
    await expect(page.getByRole("heading", { name: "Manajemen Keuangan" })).toBeHidden();
    const lebarArea = await page.locator("[data-area-cetak]").evaluate((el) => el.getBoundingClientRect().width);
    expect(Math.abs(lebarArea - (80 / 25.4) * 96), "area cetak selebar 80 mm").toBeLessThan(1);
    await expect(cetak.getByRole("region", { name: "Transaksi penjualan" })).toContainText(waktuStruk(lap.ditutupPada));
    await expect(cetak).toContainText(angkaStruk(lap.totalProdukTerjual));

    // Printer termal hanya punya hitam: teks dan garis dicetak hitam penuh.
    const warna = await cetak.evaluate((el) => ({
      teks: getComputedStyle(el.querySelector("dt")!).color,
      garis: getComputedStyle(el.querySelector("hr")!).borderTopColor,
    }));
    expect(warna).toEqual({ teks: "rgb(0, 0, 0)", garis: "rgb(0, 0, 0)" });

    // Kertas 58 mm (area cetak 48 mm): lebar struk menyesuaikan, tidak melebar ke luar kertas.
    expect(await jumlahLembar(page, 48, 3276), "satu lembar di kertas panjang 58 mm").toBe(1);
    const ukuranAwal = page.viewportSize()!;
    for (const { kertas, mm } of [{ kertas: "58 mm", mm: 48 }, { kertas: "80 mm", mm: 72.1 }, { kertas: "A4", mm: 210 }]) {
      const lebar = Math.floor(mm * PX_PER_MM);
      await page.setViewportSize({ width: lebar, height: 1000 });
      const letak = await cetak.evaluate((el) => {
        const r = el.getBoundingClientRect();
        // Tepi kanan teks paling luar, termasuk teks yang meluber dari kotaknya.
        const jangkauan = document.createRange();
        jangkauan.selectNodeContents(el);
        const teks = Math.max(...[...jangkauan.getClientRects()].map((k) => k.right));
        return { kiri: r.left, kanan: r.right, lebar: r.width, teks };
      });
      expect(letak.teks, `teks tidak keluar dari struk di kertas ${kertas}`).toBeLessThanOrEqual(letak.kanan + 0.5);
      expect(letak.kanan, `struk tidak keluar dari kertas ${kertas}`).toBeLessThanOrEqual(lebar + 0.5);
      expect(Math.abs(letak.kiri - (lebar - letak.kanan)), `struk di tengah kertas ${kertas}`).toBeLessThanOrEqual(1);
      expect(Math.abs(letak.lebar - Math.min(lebar, 80 * PX_PER_MM)), `lebar struk di kertas ${kertas}`).toBeLessThanOrEqual(1);
    }
    await page.setViewportSize(ukuranAwal);
    await page.emulateMedia({ media: "screen" });
  });

  test("cetak struk: struk biasa satu lembar, struk panjang berlanjut ke lembar berikutnya, tidak dikecilkan ke satu lembar (PW131)", async ({ page }) => {
    await login(page);
    const tDaftar = tungguDaftar(page);
    await bukaDenganAuth(page, URL_LAPORAN_TUTUP_KASIR);
    const tutup = (await isi<PeriodeKasir[]>(await tDaftar)).find((p) => p.status === "TUTUP");
    test.skip(!tutup, "belum ada periode tertutup");
    // simulasi: jumlah produk terjual di periode nyata tidak dapat ditentukan, sedangkan uji ini butuh struk pendek
    // dan struk yang pasti melebihi satu lembar; hanya daftar produk di respons laporan nyata yang diganti
    let jumlahProduk = 5;
    await page.route(`**/sesikasir/periode/${tutup!.id}*`, async (route) => {
      const res = await route.fetch();
      const badan = (await res.json()) as { data: PeriodeKasirDetail };
      badan.data.laporan!.produkTerjual = Array.from({ length: jumlahProduk }, (_, i) => ({
        produkID: `uji-${i}`,
        namaProduk: `Produk Uji ${i + 1}`,
        jumlah: i + 1,
      }));
      await route.fulfill({ response: res, json: badan });
    });
    await page.goto(`${URL_LAPORAN_TUTUP_KASIR}/${tutup!.id}`);
    await expect(page.getByRole("button", { name: "Cetak struk" })).toBeVisible({ timeout: 20_000 });
    await page.emulateMedia({ media: "print" });
    const cetak = page.getByRole("article", { name: "Struk cetak laporan tutup kasir" });
    await expect(cetak.getByText("Produk Uji 5", { exact: true })).toBeVisible();
    expect(await jumlahLembar(page, 72.1, 297), "struk biasa di kertas 297 mm").toBe(1);

    jumlahProduk = 60;
    await page.reload();
    await expect(cetak.getByText("Produk Uji 60", { exact: true })).toBeVisible();
    const tinggiMm = (await cetak.evaluate((el) => el.getBoundingClientRect().height)) / PX_PER_MM;
    expect(tinggiMm, "struk uji lebih panjang dari kertas").toBeGreaterThan(297);

    // Kertas bawaan BP-LITE80L 72,1 x 297 mm: dikecilkan berarti satu lembar saja.
    expect(await jumlahLembar(page, 72.1, 297), "lembar di kertas 297 mm").toBeGreaterThanOrEqual(Math.ceil(tinggiMm / 297));
    expect(await jumlahLembar(page, 72.1, 3276), "satu lembar di kertas panjang").toBe(1);
  });

  test("unduh PDF dan Excel: berkas dari backend, isi Excel sama dengan laporan (PW12)", async ({ page }) => {
    await login(page);
    const tDaftar = tungguDaftar(page);
    const auth = await bukaDenganAuth(page, URL_LAPORAN_TUTUP_KASIR);
    const tutup = (await isi<PeriodeKasir[]>(await tDaftar)).find((p) => p.status === "TUTUP");
    test.skip(!tutup, "belum ada periode tertutup");
    const lap = (await detailPeriode(page, auth, tutup!.id)).laporan!;
    await page.goto(`${URL_LAPORAN_TUTUP_KASIR}/${tutup!.id}`);
    const tombol = page.getByRole("button", { name: "Unduh" });
    await expect(tombol).toBeVisible({ timeout: 20_000 });

    const unduh = async (label: string, format: string) => {
      const tRes = page.waitForResponse(
        (r) =>
          new globalThis.URL(r.url()).pathname === `/api/sesikasir/periode/${tutup!.id}` &&
          new globalThis.URL(r.url()).searchParams.get("format") === format,
      );
      const tBerkas = page.waitForEvent("download");
      await tombol.click();
      await page.getByRole("menuitem", { name: label, exact: true }).click();
      const res = await tRes;
      expect(res.status(), `unduh ${label}`).toBe(200);
      const berkas = await tBerkas;
      expect(berkas.suggestedFilename()).toBe(`laporan_tutup_kasir_${tutup!.id}.${format}`);
      return { res, path: await berkas.path() };
    };

    // Menu hanya PDF dan Excel: backend menolak format lain.
    await tombol.click();
    await expect(page.getByRole("menuitem")).toHaveText(["PDF", "Excel"]);
    await page.keyboard.press("Escape");

    const pdf = await unduh("PDF", "pdf");
    expect(pdf.res.headers()["content-type"]).toMatch(/application\/pdf/);
    expect(readFileSync(pdf.path).subarray(0, 5).toString("latin1"), "berkas PDF").toBe("%PDF-");

    const xlsx = await unduh("Excel", "xlsx");
    expect(xlsx.res.headers()["content-type"]).toMatch(/spreadsheetml/);
    const buku = new ExcelJS.Workbook();
    await buku.xlsx.readFile(xlsx.path);
    const baris: unknown[][] = [];
    buku.worksheets[0].eachRow({ includeEmpty: false }, (r) => {
      baris.push((r.values as unknown[]).slice(1).map((v) => (v === undefined ? null : v)));
    });
    // Waktu ditulis backend dalam WIB: YYYY-MM-DD HH:mm.
    const wib = (iso: string) => {
      const b = Object.fromEntries(
        new Intl.DateTimeFormat("en-CA", {
          timeZone: "Asia/Jakarta",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          hourCycle: "h23",
        })
          .formatToParts(new Date(iso))
          .map((x) => [x.type, x.value]),
      );
      return `${b.year}-${b.month}-${b.day} ${b.hour}:${b.minute}`;
    };
    expect(baris).toEqual([
      ["Uraian", "Nilai"],
      ["Toko", lap.toko.namaToko ?? ""],
      ["Outlet", lap.outlet?.nama ?? ""],
      ["Kasir", lap.kasir.join(", ")],
      ["Buka", wib(lap.dibukaPada)],
      ["Tutup", wib(lap.ditutupPada)],
      ["Modal awal", lap.modalAwal],
      ...lap.penerimaanPerMetode.map((m) => [m.namaMetodePembayaran, m.jumlah]),
      ["Total penerimaan kasir", lap.totalPenerimaanKasir],
      ["Total penerimaan invoice", lap.totalPenerimaanInvoice],
      ["Total penerimaan", lap.totalPenerimaan],
      ["Saldo akhir", lap.saldoAkhir],
      ["Transaksi selesai", lap.transaksiSelesai],
      ["Belum terbayar", lap.transaksiBelumTerbayar],
      ["Total sistem", lap.totalSistem],
      ["Tunai aktual", lap.tunaiAktual],
      ["Selisih", lap.selisih],
      ...lap.produkTerjual.map((p) => [p.namaProduk, p.jumlah]),
      ["Total produk terjual", lap.totalProdukTerjual],
    ]);
  });

  test("HP: daftar dan laporan tampil tanpa gulir ke samping", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await login(page);
    const tDaftar = tungguDaftar(page);
    await bukaDenganAuth(page, URL_LAPORAN_TUTUP_KASIR);
    const data = await isi<PeriodeKasir[]>(await tDaftar);
    const tanpaGulir = async (konteks: string) => {
      const lebar = await page.evaluate(() => ({ isi: document.documentElement.scrollWidth, layar: window.innerWidth }));
      expect(lebar.isi, `${konteks}: lebar isi tidak melebihi layar`).toBeLessThanOrEqual(lebar.layar);
    };
    await expect(page.getByRole("heading", { name: "Laporan Tutup Kasir", level: 2 })).toBeVisible();
    await tanpaGulir("daftar laporan");
    const tutup = data.find((p) => p.status === "TUTUP");
    test.skip(!tutup, "belum ada periode tertutup");
    await page.goto(`${URL_LAPORAN_TUTUP_KASIR}/${tutup!.id}`);
    const struk = page.getByRole("article", { name: "Struk laporan tutup kasir" });
    await expect(struk).toBeVisible({ timeout: 20_000 });
    await tanpaGulir("laporan");
    // Token --font-mono di @theme aktif app/globals.css (PW16): kelas font-mono
    // menjadi Geist Mono, bukan tumpukan bawaan Tailwind (ui-monospace dst.).
    await expect(struk).toHaveClass(/(^|\s)font-mono(\s|$)/);
    const huruf = await struk.evaluate((el) => getComputedStyle(el).fontFamily);
    expect(huruf, "huruf kelas font-mono").toMatch(/^"Geist Mono"/);
  });
});
