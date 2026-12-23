import { KOMPONEN_SYARAT, type NilaiSyarat, type SyaratSistem } from "./syarat-sistem";

/**
 * Dari 768 px baris kedua kartu sejajar lewat subgrid: satu baris kepala
 * ditambah satu per komponen. Angka span mengikuti panjang KOMPONEN_SYARAT (8).
 */
function KartuSyarat({ id, judul, arti, nilai }: { id: string; judul: string; arti: string; nilai: NilaiSyarat }) {
  return (
    <section aria-labelledby={id} className="min-w-0 rounded-2xl bg-krem p-4 sm:p-6 md:row-span-9 md:grid md:grid-rows-subgrid">
      <div className="flex flex-col gap-1 pb-4">
        <h3 id={id} className="text-besar font-bold">
          {judul}
        </h3>
        <p className="text-isi leading-relaxed text-navy/80">{arti}</p>
      </div>
      <dl className="flex flex-col border-b border-navy/15 text-isi md:row-span-8 md:grid md:grid-rows-subgrid">
        {KOMPONEN_SYARAT.map((k) => (
          <div key={k.kunci} className="flex flex-col gap-1 border-t border-navy/15 py-2.5 lg:flex-row lg:gap-4">
            <dt className="shrink-0 font-semibold text-navy/70 lg:w-40">{k.label}</dt>
            <dd className="min-w-0 break-words">{nilai[k.kunci]}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Kartu Minimum dan Rekomendasi: bertumpuk di HP, berdampingan dari 768 px (SS1a). */
export function BagianSyaratSistem({ syarat, className }: { syarat: SyaratSistem; className?: string }) {
  return (
    <section aria-labelledby="judul-syarat-sistem" className={className}>
      <div className="flex flex-col gap-4">
        <h2 id="judul-syarat-sistem" className="text-subjudul font-bold">
          Syarat sistem
        </h2>
        <div className="grid gap-4 md:grid-cols-2 md:gap-x-6 md:gap-y-0">
          <KartuSyarat
            id="judul-syarat-minimum"
            judul="Minimum"
            arti="Aplikasi bisa dipakai penuh: kasir, cetak struk, absensi, dan notifikasi. Mungkin terasa lebih lambat."
            nilai={syarat.minimum}
          />
          <KartuSyarat
            id="judul-syarat-rekomendasi"
            judul="Rekomendasi"
            arti="Aplikasi berjalan lancar."
            nilai={syarat.rekomendasi}
          />
        </div>
        {syarat.catatan.length > 0 && (
          <ul aria-label="Catatan syarat sistem" className="flex list-disc flex-col gap-1.5 pl-5">
            {syarat.catatan.map((c) => (
              <li key={c} className="text-isi leading-relaxed text-navy/80">
                {c}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
