import { daftarkanUjiPeran } from "./uji-peran";
import type { IdTemplate, LokasiUji } from "../helpers/peran-uji";

/*
 * Variasi lokasi kerja per template bawaan (PW75; dialog 9 Desember 2026;
 * docs/referensi/peta-uji-peran.md, Skenario PW75). Kelompok PW64 menguji
 * Guest, Staff, dan Kasir berlokasi kerja Outlet dan Supervisor ke atas tanpa
 * lokasi kerja; di sini kedua varian lainnya untuk setiap template, dengan
 * isi yang sama (tujuan login, matriks rute, sidebar, lonceng, tombol aksi,
 * dan CRUD wakil) pada pengguna uji yang sama, lalu lokasi bawaan dipulihkan.
 * General Manajer memegang akses-lintas-outlet, sehingga lokasi kerjanya
 * diharapkan tidak membatasi apa pun.
 */
const VARIAN: [IdTemplate, LokasiUji][] = [
  ["guest", "Gudang"],
  ["guest", null],
  ["staff", "Gudang"],
  ["staff", null],
  ["kasir", "Gudang"],
  ["kasir", null],
  ["supervisor", "Outlet"],
  ["supervisor", "Gudang"],
  ["manajer", "Outlet"],
  ["manajer", "Gudang"],
  ["general-manajer", "Outlet"],
  ["general-manajer", "Gudang"],
];

for (const [id, lokasi] of VARIAN) daftarkanUjiPeran(id, lokasi);
