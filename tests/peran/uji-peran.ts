import { expect, test } from "@playwright/test";
import { login } from "../helpers/transfer-uji";
import { jalankanCrudWakil, MODUL_TEMPLATE } from "../helpers/crud-peran-uji";
import { periksaAksi } from "../helpers/aksi-peran-uji";
import { ID_UJI } from "../helpers/id-rute-uji";
import {
  Rekaman,
  TERBUKA_PETA,
  TUJUAN_LOGIN,
  harapanTerbuka,
  masukPeran,
  peranTemplate,
  periksaLonceng,
  periksaMatriksRute,
  periksaSidebar,
  SEMUA_RUTE,
  type IdTemplate,
} from "../helpers/peran-uji";

/**
 * Mendaftarkan kelompok uji satu template bawaan (PW64): matriks rute dan
 * tujuan sesudah login, sidebar di 1280 dan 390 px beserta lonceng, dan CRUD
 * wakil per modul yang dijanjikan template, serta tombol aksi di setiap laman
 * terbuka menurut izin route backend (PW73). Setiap test menulis rekamannya
 * (harapan, hasil, foto) untuk diperiksa manual.
 */
export function daftarkanUjiPeran(id: IdTemplate) {
  const peran = peranTemplate(id);

  test(`${peran.nama}: tujuan sesudah login dan matriks seluruh rute`, async ({ page }) => {
    const rekaman = new Rekaman(peran, "hasil-rute.json");
    try {
      await login(page);
      const { idNyata } = await masukPeran(page, peran);

      // Tujuan /dashboard (GR10a): pengalihan selesai sebelum laman dinilai.
      await page.goto("/dashboard");
      await page.waitForURL((u) => u.pathname !== "/dashboard");
      await page.waitForLoadState("networkidle");
      const tiba = new URL(page.url()).pathname;
      rekaman.tambah({
        jenis: "tujuan-login",
        rute: "/dashboard",
        alamat: "/dashboard",
        harapan: `dialihkan ke ${TUJUAN_LOGIN[id]}`,
        hasil: `dialihkan ke ${tiba}`,
        cocok: tiba === TUJUAN_LOGIN[id],
        catatan: "",
        foto: await rekaman.foto(page, "tujuan-login"),
      });

      const { salah, terbuka } = await periksaMatriksRute(page, peran, idNyata, rekaman);
      test.info().annotations.push({ type: "rute terbuka", description: String(terbuka) });
      expect.soft(tiba, "tujuan sesudah login").toBe(TUJUAN_LOGIN[id]);
      expect.soft(terbuka, "jumlah rute terbuka sama dengan peta PW61").toBe(TERBUKA_PETA[id]);
      expect(salah).toEqual([]);
    } finally {
      rekaman.simpan();
    }
  });

  test(`${peran.nama}: sidebar di 1280 dan 390 px, dan lonceng`, async ({ page }) => {
    const rekaman = new Rekaman(peran, "hasil-sidebar.json");
    try {
      await login(page);
      await masukPeran(page, peran);
      const salah: string[] = [];
      const ruang = harapanTerbuka(peran, "/dashboard/gudang") ? (["outlet", "gudang"] as const) : (["outlet"] as const);
      for (const lebar of [1280, 390]) {
        await page.setViewportSize({ width: lebar, height: lebar > 768 ? 800 : 844 });
        for (const r of ruang) {
          await page.goto(r === "outlet" ? TUJUAN_LOGIN[id] : "/dashboard/gudang");
          await page.waitForLoadState("networkidle");
          salah.push(...(await periksaSidebar(page, peran, r, rekaman)));
        }
      }
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(TUJUAN_LOGIN[id]);
      await page.waitForLoadState("networkidle");
      salah.push(...(await periksaLonceng(page, peran, rekaman)));
      expect(salah).toEqual([]);
    } finally {
      rekaman.simpan();
    }
  });

  test(`${peran.nama}: tombol aksi di seluruh laman terbuka, 1280 dan 390 px`, async ({ page }) => {
    const rekaman = new Rekaman(peran, "hasil-aksi.json");
    try {
      await login(page);
      const { idNyata } = await masukPeran(page, peran);
      const { salah } = await periksaAksi(page, {
        rute: SEMUA_RUTE.filter((r) => r !== "/dashboard" && harapanTerbuka(peran, r)),
        alamat: (r) => r.replace("[id]", idNyata.get(r) ?? ID_UJI),
        dimiliki: peran.izinDaftar,
        rekaman,
      });
      expect(salah).toEqual([]);
    } finally {
      rekaman.simpan();
    }
  });

  if (MODUL_TEMPLATE[id].length) {
    test(`${peran.nama}: CRUD wakil per modul yang dijanjikan template`, async ({ page }) => {
      const rekaman = new Rekaman(peran, "hasil-crud.json");
      try {
        await login(page);
        const salah = await jalankanCrudWakil(page, id, rekaman);
        expect(salah).toEqual([]);
      } finally {
        rekaman.simpan();
      }
    });
  }
}
