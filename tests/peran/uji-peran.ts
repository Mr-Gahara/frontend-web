import { expect, test, type Page } from "@playwright/test";
import { login } from "../helpers/transfer-uji";
import { masukUlang } from "../helpers/masuk-uji";
import { siapkanPeranDanPengguna } from "../helpers/terkunci-uji";
import { jalankanCrudWakil, MODUL_TEMPLATE } from "../helpers/crud-peran-uji";
import { periksaAksi } from "../helpers/aksi-peran-uji";
import { ID_UJI } from "../helpers/id-rute-uji";
import {
  Rekaman,
  TERBUKA_PETA,
  harapanTerbuka,
  masukPeran,
  menuDiharapkan,
  peranTemplate,
  periksaLonceng,
  periksaMatriksRute,
  periksaSidebar,
  ruangKerja,
  SEMUA_RUTE,
  tujuanLogin,
  type IdTemplate,
  type LokasiUji,
} from "../helpers/peran-uji";

/** Nama varian lokasi kerja untuk judul test dan nama berkas rekaman. */
const namaLokasi = (l: LokasiUji) => (l === null ? "tanpa lokasi kerja" : `lokasi kerja ${l}`);
const akhiranLokasi = (l: LokasiUji) => (l === null ? "tanpa-lokasi" : l.toLowerCase());

/**
 * Mendaftarkan kelompok uji satu template bawaan (PW64): matriks rute dan
 * tujuan sesudah login, sidebar di 1280 dan 390 px beserta lonceng, dan CRUD
 * wakil per modul yang dijanjikan template, serta tombol aksi di setiap laman
 * terbuka menurut izin route backend (PW73). Setiap test menulis rekamannya
 * (harapan, hasil, foto) untuk diperiksa manual.
 *
 * Dengan `lokasi` (PW75), test yang sama dijalankan untuk varian lokasi kerja
 * lain dari pengguna uji yang sama: harapan rute, tujuan login, sidebar, dan
 * lonceng mengikuti lokasi kerja (LK3a), sidebar juga diperiksa di Profil dan
 * di laman ruang yang ditolak, dan CRUD wakil hanya untuk modul yang ruangnya
 * terbuka. Lokasi kerja bawaan dipulihkan di akhir setiap test.
 */
export function daftarkanUjiPeran(id: IdTemplate, lokasi?: LokasiUji) {
  const varian = lokasi !== undefined;
  const peran = varian ? peranTemplate(id, lokasi) : peranTemplate(id);
  const judul = varian ? `${peran.nama}, ${namaLokasi(lokasi)}` : peran.nama;
  const berkas = (nama: string) => (varian ? `${nama}-${akhiranLokasi(lokasi)}.json` : `${nama}.json`);
  const tujuan = tujuanLogin(peran);
  // Varian dipulihkan ke lokasi kerja bawaan PW64 sebagai Owner.
  const pulihkan = async (page: Page) => {
    if (!varian) return;
    await masukUlang(page);
    await siapkanPeranDanPengguna(page, peranTemplate(id));
  };

  test(`${judul}: tujuan sesudah login dan matriks seluruh rute`, async ({ page }) => {
    const rekaman = new Rekaman(peran, berkas("hasil-rute"));
    try {
      await login(page);
      const { idNyata } = await masukPeran(page, peran);

      // Tujuan /dashboard (GR10a, LK3a): pengalihan selesai sebelum laman dinilai.
      await page.goto("/dashboard");
      await page.waitForURL((u) => u.pathname !== "/dashboard");
      await page.waitForLoadState("networkidle");
      const tiba = new URL(page.url()).pathname;
      rekaman.tambah({
        jenis: "tujuan-login",
        rute: "/dashboard",
        alamat: "/dashboard",
        harapan: `dialihkan ke ${tujuan}`,
        hasil: `dialihkan ke ${tiba}`,
        cocok: tiba === tujuan,
        catatan: varian ? namaLokasi(lokasi) : "",
        foto: await rekaman.foto(page, "tujuan-login"),
      });

      const { salah, terbuka } = await periksaMatriksRute(page, peran, idNyata, rekaman);
      test.info().annotations.push({ type: "rute terbuka", description: String(terbuka) });
      expect.soft(tiba, "tujuan sesudah login").toBe(tujuan);
      if (!varian) expect.soft(terbuka, "jumlah rute terbuka sama dengan peta PW61").toBe(TERBUKA_PETA[id]);
      expect(salah).toEqual([]);
    } finally {
      rekaman.simpan();
      await pulihkan(page);
    }
  });

  test(`${judul}: sidebar di 1280 dan 390 px, dan lonceng`, async ({ page }) => {
    const rekaman = new Rekaman(peran, berkas("hasil-sidebar"));
    try {
      await login(page);
      await masukPeran(page, peran);
      const salah: string[] = [];
      // Bawaan PW64: ruang yang boleh dimasuki. Varian PW75: kedua ruang
      // (juga yang ditolak) dan Profil, tempat sidebar mengikuti lokasi kerja.
      const laman = varian
        ? [harapanTerbuka(peran, "/dashboard/outlet") ? "/dashboard/outlet" : "/dashboard/outlet/penjualan", "/dashboard/gudang", "/dashboard/profil"]
        : harapanTerbuka(peran, "/dashboard/gudang")
          ? [tujuan, "/dashboard/gudang"]
          : [tujuan];
      for (const lebar of [1280, 390]) {
        await page.setViewportSize({ width: lebar, height: lebar > 768 ? 800 : 844 });
        for (const alamat of laman) {
          await page.goto(alamat);
          await page.waitForLoadState("networkidle");
          const menu = menuDiharapkan(peran, alamat);
          const konteks = varian ? `${alamat.replace("/dashboard/", "").replace("/dashboard", "dashboard")} menu ${menu ?? "kosong"}` : undefined;
          salah.push(...(await periksaSidebar(page, peran, menu, rekaman, konteks)));
        }
      }
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(tujuan);
      await page.waitForLoadState("networkidle");
      salah.push(...(await periksaLonceng(page, peran, rekaman)));
      expect(salah).toEqual([]);
    } finally {
      rekaman.simpan();
      await pulihkan(page);
    }
  });

  test(`${judul}: tombol aksi di seluruh laman terbuka, 1280 dan 390 px`, async ({ page }) => {
    const rekaman = new Rekaman(peran, berkas("hasil-aksi"));
    try {
      await login(page);
      const { idNyata } = await masukPeran(page, peran);
      const { salah } = await periksaAksi(page, {
        rute: SEMUA_RUTE.filter((r) => r !== "/dashboard" && harapanTerbuka(peran, r)),
        alamat: (r) => r.replace("[id]", idNyata.get(r) ?? ID_UJI),
        dimiliki: peran.izinDaftar,
        rekaman,
        berlokasiKerja: ruangKerja(peran) !== null,
      });
      expect(salah).toEqual([]);
    } finally {
      rekaman.simpan();
      await pulihkan(page);
    }
  });

  if (MODUL_TEMPLATE[id].length) {
    test(`${judul}: CRUD wakil per modul yang dijanjikan template`, async ({ page }) => {
      const rekaman = new Rekaman(peran, berkas("hasil-crud"));
      try {
        await login(page);
        const salah = await jalankanCrudWakil(page, id, rekaman, peran);
        expect(salah).toEqual([]);
      } finally {
        rekaman.simpan();
        await pulihkan(page);
      }
    });
  }
}
