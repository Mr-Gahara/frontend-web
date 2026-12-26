import { expect, type Locator, test } from "@playwright/test";
import { api, bukaDenganAuth, login } from "../../helpers/transfer-uji";
import { tanpaLuberWadah } from "../../helpers/tata-letak-uji";
import {
  type AbsenUji,
  absenMasukBerfoto,
  celahKosong,
  hariWIB,
  idPengguna,
  isiJam,
  isoHariIni,
  POLA_RIWAYAT,
  RUTE_RIWAYAT,
  saringStaf,
  tambahMenit,
  tombolAbsen,
} from "../../helpers/riwayat-absensi-uji";
import { siapkanPeranDanPengguna } from "../../helpers/terkunci-uji";
import { peranTemplate } from "../../helpers/peran-uji";

/*
 * Tab Riwayat laman Absensi (PW83, RA1a sampai RA5a; backend B420, B421):
 * absen manual lalu koreksinya lewat layar, dibandingkan dengan data yang
 * dibaca ulang dari backend. Batas level role diuji di
 * tests/peran/riwayat-absensi.spec.ts.
 */
const STAF = peranTemplate("staff");

/** Gambar benar-benar terbaca, bukan hanya elemennya ada. */
const terbaca = (foto: Locator) =>
  expect.poll(() => foto.evaluate((e) => (e as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);

test.describe("Riwayat absensi", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test("saringan bawaan mengirim lokasi ruang dan awal bulan sampai hari ini", async ({ page }) => {
    const t = page.waitForResponse((r) => POLA_RIWAYAT.test(r.url()));
    await bukaDenganAuth(page, RUTE_RIWAYAT);
    const res = await t;
    expect(res.status()).toBe(200);
    const q = new URL(res.url()).searchParams;
    expect(q.get("locationID")).toBeTruthy();
    expect(q.get("dari")).toBe(`${hariWIB().slice(0, 7)}-01`);
    expect(q.get("sampai")).toBe(hariWIB());
    await expect(page.getByRole("tab", { name: "Riwayat" })).toHaveAttribute("aria-selected", "true");
  });

  test("Owner mencatat absen manual lalu mengoreksinya; waktu dan riwayat tersimpan", async ({ page }) => {
    await siapkanPeranDanPengguna(page, STAF);
    const auth = await bukaDenganAuth(page, RUTE_RIWAYAT);
    const id = await idPengguna(page, auth, STAF.nama);
    const masuk = await celahKosong(page, auth, id);
    const pulang = tambahMenit(masuk.jam, masuk.menit, 10);
    const pulangBaru = tambahMenit(masuk.jam, masuk.menit, 20);
    await saringStaf(page, STAF.nama, id);

    await page.getByRole("button", { name: "Absen manual" }).click();
    const manual = page.getByRole("dialog", { name: "Absen manual" });
    await manual.getByRole("combobox", { name: "Staf" }).click();
    await page.getByRole("option", { name: STAF.nama, exact: true }).click();
    await isiJam(manual, "Jam masuk", masuk);
    await isiJam(manual, "Jam pulang", pulang);
    await manual.getByRole("textbox", { name: "Alasan" }).fill("Uji absen manual");
    const tBuat = page.waitForResponse((r) => /\/api\/absensi\/manual$/.test(r.url()));
    await manual.getByRole("button", { name: "Simpan absen" }).click();
    const resBuat = await tBuat;
    expect(resBuat.status(), await resBuat.text()).toBe(201);
    const dibuat = ((await resBuat.json()) as { data: AbsenUji }).data;
    expect(dibuat).toMatchObject({ manual: true, dikoreksi: false, waktuMasuk: isoHariIni(masuk), waktuSelesai: isoHariIni(pulang) });
    await expect(manual).toBeHidden();

    // Daftar dimuat ulang sendiri; barisnya berlencana Manual.
    const tombol = tombolAbsen(page, STAF.nama, `${masuk.jam}:${masuk.menit}`);
    await expect(tombol).toBeVisible();
    await expect(page.getByRole("row").filter({ has: tombol })).toContainText("Manual");
    await tombol.click();
    const detail = page.getByRole("dialog", { name: "Detail absen" });
    await expect(detail.getByText("Dicatat sebagai absen manual")).toBeVisible();
    await expect(detail.getByText("Alasan: Uji absen manual")).toBeVisible();
    await expect(detail.getByText("Absen manual, tanpa foto")).toHaveCount(2);

    await detail.getByRole("button", { name: "Koreksi" }).click();
    const koreksi = page.getByRole("dialog", { name: "Koreksi absen" });
    await isiJam(koreksi, "Jam pulang", pulangBaru);
    await koreksi.getByRole("textbox", { name: "Alasan" }).fill("Uji koreksi");
    const tKoreksi = page.waitForRequest((r) => r.method() === "PATCH" && r.url().endsWith(`/absensi/${dibuat.id}/koreksi`));
    await koreksi.getByRole("button", { name: "Simpan koreksi" }).click();
    const req = await tKoreksi;
    expect(Object.keys(req.postDataJSON()).sort()).toEqual(["alasan", "waktuSelesai"]);
    expect((await req.response())!.status()).toBe(200);
    await expect(koreksi).toBeHidden();

    const tersimpan = await api<AbsenUji>(page, auth, "GET", `/absensi/${dibuat.id}`);
    expect(tersimpan.data).toMatchObject({ dikoreksi: true, waktuMasuk: isoHariIni(masuk), waktuSelesai: isoHariIni(pulangBaru) });
    await expect(page.getByRole("row").filter({ has: tombol })).toContainText("Dikoreksi");
    await expect(page.getByRole("row").filter({ has: tombol })).toContainText("20 mnt");

    // Absen kedua di waktu yang sama ditolak backend, dan pesannya tampil di dialog.
    await page.getByRole("button", { name: "Absen manual" }).click();
    await manual.getByRole("combobox", { name: "Staf" }).click();
    await page.getByRole("option", { name: STAF.nama, exact: true }).click();
    await isiJam(manual, "Jam masuk", masuk);
    await isiJam(manual, "Jam pulang", pulang);
    await manual.getByRole("textbox", { name: "Alasan" }).fill("Uji tumpang tindih");
    await manual.getByRole("button", { name: "Simpan absen" }).click();
    await expect(manual.getByRole("alert")).toContainText("tumpang tindih");
  });

  test("tanggal masuk kemarin menggeser tanggal pulang, dan durasinya tampil sebelum disimpan", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await bukaDenganAuth(page, RUTE_RIWAYAT);
    await page.getByRole("button", { name: "Absen manual" }).click();
    const manual = page.getByRole("dialog", { name: "Absen manual" });
    await isiJam(manual, "Jam masuk", { jam: "08", menit: "00" });
    await isiJam(manual, "Jam pulang", { jam: "17", menit: "00" });
    await expect(manual.getByText("Durasi kerja: 9 jam")).toBeVisible();

    const [t, b, h] = hariWIB(new Date(Date.now() - 24 * 60 * 60_000)).split("-").map(Number);
    await manual.getByRole("button", { name: /^Tanggal masuk, / }).click();
    await page.locator(`button[data-day="${b}/${h}/${t}"]`).click();
    const teks = (await manual.getByRole("button", { name: /^Tanggal masuk, / }).getAttribute("aria-label"))!;
    expect(teks).toContain(String(h).padStart(2, "0"));
    await expect(manual.getByRole("button", { name: teks.replace("masuk", "pulang"), exact: true })).toBeVisible();
    await expect(manual.getByText("Durasi kerja: 9 jam")).toBeVisible();
    expect(await manual.evaluate((e) => e.scrollWidth <= e.clientWidth), "dialog tidak melebar di 390 px").toBe(true);
    await manual.getByRole("button", { name: "Batal" }).click();
  });

  test("foto masuk dan pulang tampil di detail, dapat diperbesar, dan yang sudah dihapus dijelaskan", async ({ page }) => {
    await siapkanPeranDanPengguna(page, STAF);
    const auth = await bukaDenganAuth(page, RUTE_RIWAYAT);
    const id = await idPengguna(page, auth, STAF.nama);
    const { absen, pulang } = await absenMasukBerfoto(page, auth, id);
    const jam = new Date(absen.waktuMasuk).toLocaleTimeString("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit" });
    const detail = page.getByRole("dialog", { name: "Detail absen" });
    const fotoMasuk = detail.getByRole("img", { name: /^Foto masuk / });
    try {
      await saringStaf(page, STAF.nama, id);
      await tombolAbsen(page, STAF.nama, jam).click();
      await terbaca(fotoMasuk);
      await expect(detail.getByText("Belum absen pulang")).toBeVisible();
      await detail.getByRole("button", { name: "Tutup" }).click();
      await expect(detail).toBeHidden();
    } finally {
      await pulang();
    }

    await tombolAbsen(page, STAF.nama, jam).click();
    await terbaca(fotoMasuk);
    await terbaca(detail.getByRole("img", { name: /^Foto pulang / }));
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await detail.evaluate((e) => e.scrollWidth <= e.clientWidth), "dialog tidak melebar di 390 px").toBe(true);
    await detail.getByRole("button", { name: "Perbesar foto pulang" }).click();
    const besar = page.getByRole("dialog", { name: "Foto pulang" });
    await terbaca(besar.getByRole("img"));
    await page.keyboard.press("Escape");
    await expect(besar).toBeHidden();
    await page.setViewportSize({ width: 1280, height: 900 });
    await detail.getByRole("button", { name: "Tutup" }).click();
    await expect(detail).toBeHidden();

    // simulasi: foto dihapus otomatis baru sesudah 6 bulan, sehingga 404-nya dibuat di sini
    await page.route(/\/api\/absensi\/[^/]+\/foto\/masuk$/, (r) =>
      r.fulfill({ status: 404, json: { status: "error", message: "Foto tidak ditemukan." } }),
    );
    await tombolAbsen(page, STAF.nama, jam).click();
    await expect(detail.getByText("Foto tidak tersedia lagi.")).toBeVisible();
    await terbaca(detail.getByRole("img", { name: /^Foto pulang / }));
  });

  for (const lebar of [390, 768, 1024, 1280]) {
    test(`tanpa luberan di ${lebar} px`, async ({ page }) => {
      await page.setViewportSize({ width: lebar, height: 900 });
      const t = page.waitForResponse((r) => POLA_RIWAYAT.test(r.url()));
      await bukaDenganAuth(page, RUTE_RIWAYAT);
      expect((await t).status()).toBe(200);
      await expect(page.getByRole("group", { name: "Saring riwayat" })).toBeVisible();
      await expect(page.locator('[data-slot="skeleton"]')).toHaveCount(0);
      await tanpaLuberWadah(page, `riwayat absensi ${lebar} px`);
    });
  }
});
