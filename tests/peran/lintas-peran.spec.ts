import { expect, test, type Page } from "@playwright/test";
import { login } from "../helpers/transfer-uji";
import { alurIzinCuti, alurLokasiLain, alurMesinKasir, alurOpname, alurPengajuan, alurPerangkat } from "../helpers/lintas-peran-uji";
import { Rekaman } from "../helpers/peran-uji";
import { Catatan } from "../helpers/skenario-peran-uji";

/*
 * Uji per peran PW76: alur lintas peran, pengaju dan penyetuju dari template
 * bawaan yang berbeda (referensi/peta-uji-peran.md, Skenario PW76; definisi
 * selesai di referensi/antrean-web.md). Satu test per alur, karena satu alur
 * melibatkan beberapa template (dialog PW76). Setiap test menulis rekamannya
 * ke lintas/hasil-pw76-<alur>.json.
 */
const ALUR: [string, string, (page: Page, c: Catatan) => Promise<void>][] = [
  ["pengajuan", "permintaan dan pengembalian: Supervisor mengajukan, Manajer dan GM memutuskan, mengirim, dan menerima", alurPengajuan],
  ["lokasi-lain", "disetujui pengguna lokasi lain (P66) dan pengaju sendiri (P20)", alurLokasiLain],
  ["opname", "opname: Staff dan Supervisor menghitung, Manajer dan GM meninjau", alurOpname],
  ["izin-cuti", "izin cuti: Staff mengajukan, lonceng Manajer dan GM, Manajer menolak", alurIzinCuti],
  ["perangkat", "perangkat menunggu izin: HP baru Kasir, lonceng dan persetujuan GM", alurPerangkat],
  ["mesin-kasir", "mesin kasir: Manajer memasang, Kasir membuka dan menjual, Supervisor membaca, Manajer menutup", alurMesinKasir],
];

for (const [kode, judul, jalankan] of ALUR) {
  test(`lintas peran, ${judul} (PW76)`, async ({ page }) => {
    test.setTimeout(20 * 60_000);
    const rekaman = new Rekaman({ id: "lintas", nama: "Lintas peran" }, `hasil-pw76-${kode}.json`);
    const c = new Catatan(page, rekaman);
    try {
      await login(page);
      await jalankan(page, c);
      expect(c.salah).toEqual([]);
    } finally {
      rekaman.simpan();
    }
  });
}
