"use client";

import { useState } from "react";
import { HalamanGalat } from "@/components/galat/halaman-galat";
import { pulihkanSesi } from "@/lib/auth/pemulihan-sesi";
import { useSession } from "@/lib/auth/useSession";

/**
 * Menahan halaman yang butuh sesi selama sesinya belum dapat dipulihkan
 * karena server terganggu (PW134). SessionProvider mencoba sendiri berkala;
 * tombolnya mencoba saat itu juga. Begitu pulih, isinya tampil tanpa klik.
 */
export function PenahanSesiTerganggu({ children }: { children: React.ReactNode }) {
  const { status } = useSession();
  const [mencoba, setMencoba] = useState(false);
  if (status !== "terganggu") return <>{children}</>;

  const cobaLagi = () => {
    setMencoba(true);
    void pulihkanSesi().finally(() => setMencoba(false));
  };
  return <HalamanGalat kode={503} onCobaLagi={cobaLagi} sedangMencoba={mencoba} />;
}
