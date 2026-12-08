// Build the archive of the Marianne font proposed by the tutorial, with only the 12 files to add to a Penpot team: the official
// archive has several formats in nested folders (people picked the wrong ones), and its website refuses automated downloads
//
// The files come from a public repository of the French Ministry of Education, at a fixed commit and with their checksums
import { zipSync } from 'fflate';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { marianneArchiveName } from '@tutorial/src/config/tutorial';

const sourceUrl = 'https://forge.apps.education.fr/fonts/marianne/-/raw/5b100e673b972bae45ee81082b28e10ee1d45bd6/public/';
const checksums: Record<string, string> = {
  'Marianne-Bold.woff': 'bbc69638576e4072f48c1f3651a14b747e6cddee08daf29ce991b3f8d48e2269',
  'Marianne-Bold_Italic.woff': '66cfe8cd046cdd190760e4d1b2f248395b41bb41a3f6773007d3d2ef31cba4d2',
  'Marianne-ExtraBold.woff': '8a4c4e192452f6b69d73924728f67ece62d01db7d578df4b45e97427c3965e57',
  'Marianne-ExtraBold_Italic.woff': '66d90f90ab0e57e3828aab17686c33f09d6301f1b4fcf00d87be00eadc3460ed',
  'Marianne-Light.woff': '9c477cfb04f8972c8c28eddbc8e06c8ef32b2354d9104ab5cb298f3b43eb4909',
  'Marianne-Light_Italic.woff': '265e996141ece0973f6c47a7b8b2eb9c82dc861d2e8e4268c3fe837f89d22b07',
  'Marianne-Medium.woff': 'cbcbc8d9e65677279b7463e3a789c560f1591486f0147c35450bcb4ff3b923ab',
  'Marianne-Medium_Italic.woff': 'e4ecbbd944a916fd242f8e18fbf4058bb793ee92957786d50240705f48e0baf7',
  'Marianne-Regular.woff': '39773b4116df4d369604a4cda39e187c9f243567eeef435d023e3f951746615a',
  'Marianne-Regular_Italic.woff': '932862ac320c3f09e94ce9f51787ff3c3fdeff063e084f0632a7f64a57d7a91b',
  'Marianne-Thin.woff': '4e039aca91cc2315a09facb71961f2f42a10d062a94d6da5a2befe60e8a79b70',
  'Marianne-Thin_Italic.woff': 'be20420d20d5a87e5759ba5481e3338da7fc4901dc56f381c84dc76f20caeaaf',
};
const outputPath = path.resolve(import.meta.dirname, '../public', marianneArchiveName);

async function download(name: string, checksum: string): Promise<[string, Uint8Array]> {
  const response = await fetch(`${sourceUrl}${name}`);
  if (!response.ok) throw new Error(`"${name}" cannot be downloaded (status ${response.status})`);

  const content = new Uint8Array(await response.arrayBuffer());
  if (createHash('sha256').update(content).digest('hex') !== checksum) throw new Error(`"${name}" is not the expected file`);

  return [name, content];
}

async function main() {
  if (existsSync(outputPath)) return;

  const files = await Promise.all(Object.entries(checksums).map(([name, checksum]) => download(name, checksum)));
  mkdirSync(path.dirname(outputPath), { recursive: true });
  // Already compressed by their format
  writeFileSync(outputPath, zipSync(Object.fromEntries(files), { level: 0 }));
  console.log(`Marianne archive written: ${outputPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
