import * as React from "react"

const MOBILE_BREAKPOINT = 1025  // cover iPad (768px) dan iPad Pro (1024px)

function langganan(ubah: () => void) {
  const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
  mql.addEventListener("change", ubah)
  return () => mql.removeEventListener("change", ubah)
}

/** False di server dan saat hidrasi, lalu mengikuti lebar layar. */
export function useIsMobile() {
  return React.useSyncExternalStore(
    langganan,
    () => window.innerWidth < MOBILE_BREAKPOINT,
    () => false,
  )
}
