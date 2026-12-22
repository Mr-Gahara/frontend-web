import type { Page } from "@playwright/test";

/*
 * Tata letak PDF laporan backend (kePdf, tanpa kompresi) untuk PW80 dan
 * butir 204: setiap teks dibaca dari operator Tj, lalu lebarnya diukur browser
 * dengan Arial, yang metriknya sama dengan Helvetica bawaan PDF. Pengukurnya
 * sengaja bukan tabel lebar milik backend, agar kekeliruan tabel itu terlihat.
 */
export interface TeksPdf {
  halaman: number;
  x: number;
  y: number;
  ukuran: number;
  isi: string;
  tebal: boolean;
  lebar: number;
}

export async function bacaTeksPdf(page: Page, berkas: Buffer): Promise<{ lebarHalaman: number; teks: TeksPdf[] }> {
  const pdf = berkas.toString("latin1");
  const lebarHalaman = Number(pdf.match(/\/MediaBox \[0 0 ([\d.]+)/)?.[1]);
  const mentah = [...pdf.matchAll(/stream\n([\s\S]*?)\nendstream/g)].flatMap(([, isi], halaman) =>
    [...isi.matchAll(/BT \/(F[12]) ([\d.]+) Tf ([\d.-]+) ([\d.-]+) Td \(((?:\\.|[^\\)])*)\) Tj ET/g)].map(([, huruf, ukuran, x, y, teks]) => ({
      halaman: halaman + 1,
      tebal: huruf === "F2",
      ukuran: Number(ukuran),
      x: Number(x),
      y: Number(y),
      isi: teks.replace(/\\(.)/g, "$1"),
    })),
  );
  // Diukur pada 100 px lalu diskalakan, agar pembulatan huruf kecil tidak ikut.
  const lebar = await page.evaluate((daftar) => {
    const k = document.createElement("canvas").getContext("2d")!;
    return daftar.map((t) => {
      k.font = `${t.tebal ? "bold " : ""}100px Arial, "Liberation Sans", Helvetica`;
      return (k.measureText(t.isi).width * t.ukuran) / 100;
    });
  }, mentah);
  return { lebarHalaman, teks: mentah.map((t, i) => ({ ...t, lebar: lebar[i] })) };
}

/** Teks sebaris yang saling menimpa atau melewati tepi halaman; kosong berarti terbaca. */
export function salahTataLetak({ lebarHalaman, teks }: { lebarHalaman: number; teks: TeksPdf[] }): string[] {
  const salah: string[] = [];
  const urut = [...teks].sort((a, b) => a.halaman - b.halaman || b.y - a.y || a.x - b.x);
  urut.forEach((t, i) => {
    const kanan = t.x + t.lebar;
    if (t.x < 0 || kanan > lebarHalaman) salah.push(`hal ${t.halaman}: "${t.isi}" keluar halaman (${t.x.toFixed(1)} sampai ${kanan.toFixed(1)})`);
    const b = urut[i + 1];
    if (b && b.halaman === t.halaman && b.y === t.y && kanan > b.x + 0.5) {
      salah.push(`hal ${t.halaman}: "${t.isi}" menimpa "${b.isi}" sejauh ${(kanan - b.x).toFixed(1)} pt`);
    }
  });
  return salah;
}
