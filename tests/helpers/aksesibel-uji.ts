import path from "path";
import type { Page } from "@playwright/test";

/*
 * Pemeriksaan nama aksesibel untuk pembaca layar (PW40). axe-core
 * (devDependency) menjalankan aturan nama saja, bukan seluruh WCAG: tombol,
 * tautan, isian, Select, combobox, kotak cari Command, dan kontrol
 * bersarang. `kontrolTanpaLabel` menambah satu syarat yang tidak diperiksa
 * axe: pemicu Select dan combobox yang berisi teks dianggap bernama oleh
 * axe, padahal yang terbaca hanya nilainya, bukan label isiannya.
 */

const AXE = path.join(process.cwd(), "node_modules/axe-core/axe.min.js");

export const ATURAN_NAMA = [
  "button-name",
  "link-name",
  "label",
  "select-name",
  "aria-input-field-name",
  "aria-toggle-field-name",
  "aria-command-name",
  "input-button-name",
  "nested-interactive",
] as const;

export type Pelanggaran = { aturan: string; contoh: string[] };

/** Pelanggaran aturan nama axe di halaman (atau di dalam `lingkup`). */
export async function pelanggaranNama(page: Page, lingkup?: string): Promise<Pelanggaran[]> {
  if (!(await page.evaluate(() => "axe" in window))) await page.addScriptTag({ path: AXE });
  return page.evaluate(
    async ({ aturan, lingkup }) => {
      const axe = (window as unknown as { axe: { run: (c: unknown, o: unknown) => Promise<{ violations: { id: string; nodes: { html: string }[] }[] }> } }).axe;
      const hasil = await axe.run(lingkup ?? document, { runOnly: { type: "rule", values: aturan } });
      return hasil.violations.map((v) => ({ aturan: v.id, contoh: v.nodes.slice(0, 5).map((n) => n.html.slice(0, 160)) }));
    },
    { aturan: [...ATURAN_NAMA], lingkup },
  );
}

/**
 * Isian, pemicu Select, combobox, dan kotak centang yang tampil tanpa label
 * tersambung (`<label for>`, label pembungkus, `aria-label`, atau
 * `aria-labelledby`). Input tersembunyi milik Radix (`aria-hidden`) dilewati;
 * tombol radio bernama dari isinya, sehingga tidak ikut diperiksa.
 */
export async function kontrolTanpaLabel(page: Page, lingkup = "main, [role=dialog]"): Promise<string[]> {
  return page.evaluate((lingkup) => {
    const pilih = [
      "input:not([type=hidden]):not([aria-hidden=true])",
      "textarea",
      "button[role=combobox]",
      "[role=checkbox]",
      "[role=switch]",
    ]
      .flatMap((s) => lingkup.split(",").map((l) => `${l.trim()} ${s}`))
      .join(", ");
    const kontrol = [...new Set(document.querySelectorAll<HTMLElement>(pilih))];
    return kontrol
      .filter((el) => el.getClientRects().length > 0)
      .filter((el) => {
        const label = (el as HTMLInputElement).labels;
        return !(label && label.length) && !el.closest("label") && !el.getAttribute("aria-label") && !el.getAttribute("aria-labelledby");
      })
      .map((el) => el.outerHTML.slice(0, 160));
  }, lingkup);
}
