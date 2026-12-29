import { Suspense } from "react";
import { PenahanSesiTerganggu } from "@/components/galat/sesi-terganggu";
import { HalamanSetup } from "@/features/setup/halaman-setup";

export default function SetupPage() {
  return (
    <PenahanSesiTerganggu>
      <Suspense fallback={null}>
        <HalamanSetup />
      </Suspense>
    </PenahanSesiTerganggu>
  );
}