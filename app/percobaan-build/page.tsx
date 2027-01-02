"use client";

import { useSearchParams } from "next/navigation";

/* Percobaan PW117: useSearchParams tanpa Suspense lolos tsc, gagal di next build. */
export default function PercobaanBuild() {
  return <p>{useSearchParams().get("a")}</p>;
}
