"use client";

/**
 * Pemulihan sesi saat aplikasi dimuat.
 *
 * Access token hanya hidup di memori, sehingga hilang setiap reload dan
 * tidak ada di tab baru. Sumber kebenarannya adalah cookie refresh
 * httpOnly milik backend. Komponen ini memulihkan sesi dengan memanggil
 * endpoint refresh: token akun dulu, lalu token pengguna.
 *
 * Refresh dikoordinasikan antar tab (lihat lib/auth/sessionChannel.ts)
 * karena backend memutar tokenVersion setiap refresh web, sehingga dua
 * refresh bersamaan akan membuat salah satunya membawa cookie basi.
 * Alurnya, termasuk saat server terganggu, di lib/auth/pemulihan-sesi.ts.
 */

import { useEffect } from "react";
import { mulaiPemulihan } from "@/lib/auth/pemulihan-sesi";

export function SessionProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => mulaiPemulihan(), []);

  return <>{children}</>;
}