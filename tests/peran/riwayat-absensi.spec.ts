import { expect, test } from "@playwright/test";
import { api, bukaDenganAuth, login } from "../helpers/transfer-uji";
import { masukPeran, peranTemplate } from "../helpers/peran-uji";
import { siapkanPeranDanPengguna } from "../helpers/terkunci-uji";
import { masukUlang } from "../helpers/masuk-uji";
import {
  type AbsenUji,
  celahKosong,
  idPengguna,
  isoHariIni,
  RUTE_RIWAYAT,
  saringStaf,
  tambahMenit,
  tombolAbsen,
} from "../helpers/riwayat-absensi-uji";

/*
 * Koreksi absen menurut level role (PW83, RA4a; backend P103, B422): Manajer
 * hanya mengoreksi dan mencatat absen staf di bawahnya. Tombol yang hilang di
 * web dicocokkan dengan jawaban 403 backend untuk absen yang sama.
 */
test("Manajer: koreksi hanya untuk staf di bawahnya, sama dengan jawaban backend", async ({ page }) => {
  const manajer = peranTemplate("manajer");
  const atasan = peranTemplate("general-manajer");
  const bawahan = peranTemplate("staff");
  await login(page);
  for (const p of [bawahan, atasan, manajer]) await siapkanPeranDanPengguna(page, p);

  const owner = await bukaDenganAuth(page, "/dashboard");
  const lokasi = await api<{ id?: string; _id?: string; tipe: string }[]>(page, owner, "GET", "/location");
  const outlet = lokasi.data.find((l) => l.tipe === "Outlet")!;
  const absen: Record<string, { id: string; jam: string; staf: string }> = {};
  for (const p of [bawahan, atasan, manajer]) {
    const staf = await idPengguna(page, owner, p.nama);
    const masuk = await celahKosong(page, owner, staf);
    const r = await api<AbsenUji>(page, owner, "POST", "/absensi/manual", {
      penggunaID: staf,
      lokasiID: outlet.id ?? outlet._id,
      waktuMasuk: isoHariIni(masuk),
      waktuSelesai: isoHariIni(tambahMenit(masuk.jam, masuk.menit, 10)),
      alasan: "Uji level role",
    });
    expect(r.status, `absen manual ${p.nama}: ${r.pesan}`).toBe(201);
    absen[p.nama] = { id: r.data.id, jam: `${masuk.jam}:${masuk.menit}`, staf };
  }

  await masukUlang(page);
  await masukPeran(page, manajer);
  const auth = await bukaDenganAuth(page, RUTE_RIWAYAT);
  for (const [p, boleh] of [
    [bawahan, true],
    [atasan, false],
    [manajer, false],
  ] as const) {
    const a = absen[p.nama];
    const backend = await api(page, auth, "PATCH", `/absensi/${a.id}/koreksi`, { keterangan: "Uji level", alasan: "Uji level role" });
    expect(backend.status, `backend, ${p.nama}: ${backend.pesan}`).toBe(boleh ? 200 : 403);

    await saringStaf(page, p.nama, a.staf);
    await tombolAbsen(page, p.nama, a.jam).click();
    const detail = page.getByRole("dialog", { name: "Detail absen" });
    await expect(detail.getByRole("region", { name: "Riwayat koreksi" })).toBeVisible();
    await expect(detail.getByRole("button", { name: "Koreksi", exact: true })).toHaveCount(boleh ? 1 : 0);
    await detail.getByRole("button", { name: "Tutup" }).click();
    await expect(detail).toBeHidden();
  }

  await page.getByRole("button", { name: "Absen manual" }).click();
  await page.getByRole("dialog", { name: "Absen manual" }).getByRole("combobox", { name: "Staf" }).click();
  const pilihan = await page.getByRole("option").allInnerTexts();
  expect(pilihan).toContain(bawahan.nama);
  expect(pilihan).not.toContain(atasan.nama);
  expect(pilihan).not.toContain(manajer.nama);

  // Foto mengikuti izin detail absennya (RA2a, B423): Staff tanpa read-absensi
  // ditolak untuk absen orang lain; absen manualnya sendiri memang tanpa foto.
  await masukUlang(page);
  await masukPeran(page, bawahan);
  const staff = await bukaDenganAuth(page, "/dashboard");
  for (const [p, status] of [
    [atasan, 403],
    [bawahan, 404],
  ] as const) {
    const foto = await api(page, staff, "GET", `/absensi/${absen[p.nama].id}/foto/masuk`);
    expect(foto.status, `foto ${p.nama}: ${foto.pesan}`).toBe(status);
  }
});
