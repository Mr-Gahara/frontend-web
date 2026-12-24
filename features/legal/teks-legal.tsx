import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Potongan tata letak teks legal (PW87): judul bagian, paragraf, daftar, dan tabel. */
export const EMAIL_DUKUNGAN = "dukungan@tachyonpos.com";

export function Email() {
  return (
    <a href={`mailto:${EMAIL_DUKUNGAN}`} className="font-bold underline underline-offset-2 break-all">
      {EMAIL_DUKUNGAN}
    </a>
  );
}

export function Bagian({ judul, children }: { judul: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-subjudul font-bold">{judul}</h2>
      {children}
    </section>
  );
}

export function P({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("text-besar leading-relaxed text-navy/85", className)}>{children}</p>;
}

export function Daftar({ children, bernomor = false }: { children: ReactNode; bernomor?: boolean }) {
  const Tag = bernomor ? "ol" : "ul";
  return (
    <Tag
      className={cn(
        "flex flex-col gap-1.5 pl-6 text-besar leading-relaxed text-navy/85",
        bernomor ? "list-decimal" : "list-disc",
      )}
    >
      {children}
    </Tag>
  );
}

/** Tabel yang digulir di dalam wadahnya bila layar sempit; setiap baris berisi sel sebanyak kepalanya. */
export function Tabel({ kepala, baris }: { kepala: string[]; baris: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-navy/15">
      <table className="w-full border-collapse text-left text-isi">
        <thead className="bg-krem">
          <tr>
            {kepala.map((k) => (
              <th key={k} scope="col" className="px-4 py-2.5 font-bold">
                {k}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {baris.map((sel, i) => (
            <tr key={i} className="border-t border-navy/15 align-top">
              {sel.map((isi, k) => (
                <td key={k} className="px-4 py-2.5">
                  {isi}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function JudulLaman({ judul, children }: { judul: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-2 md:gap-3">
      <span className="font-mono text-mikro uppercase tracking-[0.08em] text-cokelat md:text-kecil">Informasi legal</span>
      <h1 className="text-judul font-bold md:text-tampilan">{judul}</h1>
      {children}
    </div>
  );
}
