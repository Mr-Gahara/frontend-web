"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Box, CalendarClock, Layers, Tags } from "lucide-react";
import { bolehBukaHalaman } from "@/lib/auth/permissions";
import { useSession } from "@/lib/auth/useSession";
import { cn } from "@/lib/utils";

const tabs = [
  {
    label: "Dasbor Timeline",
    href: "/dashboard/outlet/reservasi",
    icon: CalendarClock,
  },
  {
    label: "Aset (Meja/Unit)",
    href: "/dashboard/outlet/reservasi/aset",
    icon: Layers,
  },
  {
    label: "Kategori Aset",
    href: "/dashboard/outlet/reservasi/tipeAset",
    icon: Box,
  },
  {
    label: "Tarif Harga",
    href: "/dashboard/outlet/reservasi/tarif",
    icon: Tags,
  },
];

export function ReservasiNavTabs() {
  const pathname = usePathname();
  const { permissions } = useSession();
  // Tab yang lamannya ditolak gerbang rute tidak ditampilkan (PW135).
  const tampil = tabs.filter((tab) => bolehBukaHalaman(tab.href, permissions));

  return (
    <div className="w-full mb-6">
      <nav
        className="flex flex-row overflow-x-auto overflow-y-hidden w-full border-b border-navy/10 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
        aria-label="Navigasi Reservasi"
      >
        {tampil.map(({ label, href, icon: Icon }) => {
          // Logika Penting:
          // Karena base path "/dashboard/reservasi" akan selalu match dengan `startsWith` 
          // untuk sub-rute lainnya, kita pakai strict match (===) khusus untuk tab utama.
          // Buat Reservasi bukan turunan tab mana pun; reservasi barunya tampil
          // di timeline, sehingga tab Dasbor Timeline yang menyala (CV18a).
          const isActive =
            href === "/dashboard/outlet/reservasi"
              ? pathname === href || pathname === "/dashboard/outlet/reservasi/buatReservasi"
              : pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-1 items-center justify-center gap-2 py-3 px-4 text-isi font-bold whitespace-nowrap transition-all border-b-4 rounded-none bg-transparent cursor-pointer -mb-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-navy/50 focus-visible:rounded-t-md",
                isActive
                  ? "border-navy text-navy shadow-none"
                  : "border-transparent text-navy/50 hover:text-navy/80 hover:bg-transparent hover:border-navy/20"
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}