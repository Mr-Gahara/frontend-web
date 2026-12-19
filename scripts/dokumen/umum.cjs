// Bagian bersama pemeriksa dokumentasi: daftar berkas, pembaca baris, git.
const fs = require("fs");
const path = require("path");
const { execFileSync, execSync } = require("child_process");

const REPO = path.join(__dirname, "..", "..");
const DOCS = path.join(REPO, "docs");

/** Seluruh berkas .md di docs/, terurut. */
function daftarDokumen() {
  const hasil = [];
  (function jelajah(dir) {
    for (const nama of fs.readdirSync(dir).sort()) {
      const p = path.join(dir, nama);
      if (fs.statSync(p).isDirectory()) jelajah(p);
      else if (nama.endsWith(".md")) hasil.push(p);
    }
  })(DOCS);
  return hasil;
}

/**
 * Isi berkas dengan akhir baris dinormalkan ke \n. Checkout Windows dengan
 * core.autocrlf=true menyimpan .md sebagai CRLF, dan \r yang tersisa membuat
 * baris tampak kepanjangan atau path tampak tidak ada (PW96, keputusan Nizar
 * 11 Desember 2026: normalkan di skrip, bukan .gitattributes).
 */
function bacaTeks(f) {
  return fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n");
}

/** Baris berkas beserta nomornya dan penanda apakah baris itu bagian blok kode. */
function bacaBaris(f) {
  let dalamKode = false;
  return bacaTeks(f)
    .split("\n")
    .map((teks, i) => {
      const pagar = /^\s*```/.test(teks);
      const baris = { teks, nomor: i + 1, pagar, kode: dalamKode || pagar };
      if (pagar) dalamKode = !dalamKode;
      return baris;
    });
}

function relatif(f) {
  return path.relative(DOCS, f);
}

/**
 * Bash untuk perintah pemeriksa (pipa, awk, find, xargs). Di Linux dan macOS
 * /bin/bash; di Windows bash bawaan Git for Windows, dicari dari
 * `git --exec-path` (<akar Git>/mingw64/libexec/git-core), dengan folder
 * usr/bin-nya didahulukan di PATH agar grep, awk, find, dan wc milik Git yang
 * terpakai, bukan find.exe Windows (PW96).
 */
function shellBash() {
  if (process.platform !== "win32") return { shell: "/bin/bash", env: process.env };
  const execPath = execFileSync("git", ["--exec-path"], { encoding: "utf8" }).trim();
  const akarGit = path.resolve(execPath, "..", "..", "..");
  const usrBin = path.join(akarGit, "usr", "bin");
  const bash = path.join(usrBin, "bash.exe");
  if (!fs.existsSync(bash)) throw new Error(`bash Git for Windows tidak ditemukan di ${bash}`);
  const kunciPath = Object.keys(process.env).find((k) => k.toUpperCase() === "PATH") ?? "PATH";
  return { shell: bash, env: { ...process.env, [kunciPath]: usrBin + path.delimiter + (process.env[kunciPath] ?? "") } };
}

let shellTerpilih = null;

/** Menjalankan perintah shell dari akar repo; melempar bila gagal. */
function jalankan(perintah) {
  shellTerpilih ??= shellBash();
  return execSync(perintah, {
    cwd: REPO,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
    ...shellTerpilih,
  }).trim();
}

/** Seperti jalankan, tetapi mengembalikan null bila perintah gagal. */
function cobaJalankan(perintah) {
  try {
    return jalankan(perintah);
  } catch {
    return null;
  }
}

/** Isi berkas di HEAD, atau null bila berkas belum ada di HEAD. */
function isiDiHead(f) {
  return cobaJalankan(`git show "HEAD:${path.relative(REPO, f)}"`);
}

function temuanBaru(f, nomor, jenis, teks = "") {
  return `${relatif(f)}:${nomor}: ${jenis}${teks ? ": " + String(teks).trim().slice(0, 90) : ""}`;
}

module.exports = { REPO, DOCS, daftarDokumen, bacaTeks, bacaBaris, relatif, jalankan, cobaJalankan, isiDiHead, temuanBaru };