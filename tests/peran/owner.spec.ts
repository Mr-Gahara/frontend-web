import { writeFileSync } from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { bukaDenganAuth, login } from "../helpers/transfer-uji";
import { ambilIdNyata, ID_UJI } from "../helpers/id-rute-uji";
import { PETA_AKSI, periksaAksi } from "../helpers/aksi-peran-uji";
import { DIR_HASIL, Rekaman, SEMUA_RUTE } from "../helpers/peran-uji";

/*
 * Pemindai tombol aksi sebagai Owner (PW73). Owner memegang seluruh izin toko,
 * sehingga setiap kontrol aksi yang tampil baginya harus sudah dipetakan di
 * PETA_AKSI dan setiap tombol kepala laman harus tampil. Izinnya dibaca dari
 * token sesi, bukan dari peta. Aturan yang tidak pernah terlihat (bergantung
 * status atau data) dicatat sebagai tidak teramati dan diuji di paket
 * modulnya (PW66 sampai PW71, PW74), bukan dianggap lolos.
 */
test("Owner: seluruh tombol aksi terpetakan, 1280 dan 390 px", async ({ page }) => {
  const rekaman = new Rekaman({ id: "owner", nama: "Owner (Ridho)" }, "hasil-aksi.json");
  try {
    await login(page);
    const token = (await bukaDenganAuth(page, "/dashboard"))();
    const muatan = JSON.parse(Buffer.from(token.replace(/^Bearer /, "").split(".")[1], "base64url").toString());
    const dimiliki: string[] = muatan.permissions ?? [];
    expect(dimiliki.length, "izin Owner terbaca dari token").toBeGreaterThan(100);
    const idNyata = await ambilIdNyata(page, () => token);
    const { salah, teramati, belumDipetakan } = await periksaAksi(page, {
      rute: SEMUA_RUTE.filter((r) => r !== "/dashboard"),
      alamat: (r) => r.replace("[id]", idNyata.get(r) ?? ID_UJI),
      dimiliki,
      rekaman,
    });
    const tidakTeramati = Object.entries(PETA_AKSI).flatMap(([rute, aturan]) =>
      aturan.filter((a) => !teramati.has(a)).map((a) => `${rute} ${a.pola.source}`),
    );
    writeFileSync(
      path.join(DIR_HASIL, "owner", "pemetaan-aksi.json"),
      JSON.stringify(
        { belumDipetakan: Object.fromEntries([...belumDipetakan].map(([r, s]) => [r, [...s]])), tidakTeramati },
        null,
        2,
      ),
    );
    test.info().annotations.push({ type: "tidak teramati", description: tidakTeramati.join("\n") });
    expect(salah).toEqual([]);
  } finally {
    rekaman.simpan();
  }
});
