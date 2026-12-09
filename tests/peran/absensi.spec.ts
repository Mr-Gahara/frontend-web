import { expect, test } from "@playwright/test";
import { bukaDenganAuth, login } from "../helpers/transfer-uji";
import { Rekaman, peranTemplate, type IdTemplate, type LokasiUji } from "../helpers/peran-uji";
import {
  absenMasuk,
  absenPulang,
  Catatan,
  kembaliKeOwner,
  periksaPenonton,
  pulihkanAbsensi,
  siapkanAbsensi,
  type DataAbsensi,
} from "../helpers/absensi-peran-uji";

/*
 * Uji per peran PW81: monitoring dan rekap absensi dengan data nyata
 * (referensi/peta-uji-peran.md, Skenario PW81). Penonton pemegang
 * read-absensi: Supervisor, Manajer, dan General Manajer, masing-masing tanpa
 * lokasi kerja serta berlokasi kerja Outlet dan Gudang. Guest, Staff, dan
 * Kasir tidak memegang read-absensi; penolakannya diuji PW64, PW71, dan PW77.
 * Satu test, karena kedua absensi uji dibagi semua penonton: masuk, sembilan
 * penonton memeriksa sedang bekerja, pulang, sembilan penonton memeriksa
 * pulang dan rekap.
 */
const PENONTON: [IdTemplate, LokasiUji][] = [
  ["supervisor", null],
  ["supervisor", "Outlet"],
  ["supervisor", "Gudang"],
  ["manajer", null],
  ["manajer", "Outlet"],
  ["manajer", "Gudang"],
  ["general-manajer", null],
  ["general-manajer", "Outlet"],
  ["general-manajer", "Gudang"],
];

test("Absensi per peran: monitoring sedang bekerja dan pulang, rekap per lokasi kerja (PW81)", async ({ page }) => {
  test.setTimeout(40 * 60_000);
  const rekaman = new Rekaman({ id: "lintas", nama: "Absensi per peran" }, "hasil-pw81.json");
  const c = new Catatan(page, rekaman);
  const penonton = PENONTON.map(([id, lokasi]) => peranTemplate(id, lokasi));
  let d: DataAbsensi | null = null;
  try {
    await login(page);
    const owner = await bukaDenganAuth(page, "/dashboard");
    d = await siapkanAbsensi(page, owner);
    await absenMasuk(page, owner, d, c);
    for (const p of penonton) await periksaPenonton(page, p, d, "masuk", c);
    await absenPulang(page, await kembaliKeOwner(page), d, c);
    for (const p of penonton) await periksaPenonton(page, p, d, "pulang", c);
    expect(c.salah).toEqual([]);
  } finally {
    rekaman.simpan();
    await pulihkanAbsensi(page, d, penonton);
  }
});
