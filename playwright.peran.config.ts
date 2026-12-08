import { defineConfig } from "@playwright/test";
import dasar from "./playwright.config";

/**
 * Kelompok pengujian per peran template bawaan (PW64,
 * docs/referensi/peta-uji-peran.md), terpisah dari suite penuh: spec ada di
 * tests/peran, di luar testDir suite penuh (tests/e2e), dan dijalankan lewat
 * `npm run test:e2e:peran`. Pengaturan lain, termasuk saklar tur di
 * storageState, sama dengan suite penuh.
 */
export default defineConfig({
  ...dasar,
  testDir: "./tests/peran",
  timeout: 600_000,
  // Satu aksi yang tertahan tidak menghabiskan waktu seluruh test peran
  // (uji coba pertama: CRUD Manajer dan Supervisor tertahan 10 menit).
  // Trace disimpan saat gagal (PW79): kegagalan selang-seling di run kelompok
  // utuh tidak dapat ditelusuri tanpa trace, dan run berikutnya belum tentu
  // mengulangnya.
  use: { ...dasar.use, actionTimeout: 15_000, navigationTimeout: 30_000, trace: "retain-on-failure" },
});
