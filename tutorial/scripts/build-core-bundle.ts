// Merge the required DSFR files of the release into a single `.penpot` file, to add to the release so users import them at
// once (see `src/utils/penpot-bundle.ts`)
//
// It uses the files downloaded by `npm run release:prepare` for the release described in `src/generated/release.json`, so:
// 1. `npm run release:prepare` (with `RELEASE_TAG` if needed)
// 2. `npm run release:bundle`, then upload the file with the printed command
// 3. `npm run release:prepare` again, so the tutorial proposes the bundle
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { dsfrFiles, getCoreBundleAssetName, requiredDsfrFileKeys } from '@tutorial/src/config/dsfr-files';
import { Release } from '@tutorial/src/config/release';
import { mergePenpotArchives, penpotImportLimits } from '@tutorial/src/utils/penpot-bundle';

const rootDirectory = path.resolve(import.meta.dirname, '..');
const cacheDirectory = path.resolve(rootDirectory, 'node_modules/.cache/penpot-dsfr-releases');
const releaseFile = path.resolve(rootDirectory, 'src/generated/release.json');

const toMiB = (size: number) => `${Math.round(size / 1024 / 1024)} MiB`;

function main() {
  const release = JSON.parse(readFileSync(releaseFile, 'utf8')) as Release;
  const releaseCacheDirectory = path.join(cacheDirectory, release.tag);
  console.log(`bundling the required files of the release "${release.tag}"`);

  const archives = requiredDsfrFileKeys.map((key) => {
    const file = release.files[key];
    if (!file) throw new Error(`the release has no "${dsfrFiles[key].label}" file`);

    const archivePath = path.join(releaseCacheDirectory, file.assetName);
    if (!existsSync(archivePath)) throw new Error(`"${archivePath}" is missing, run \`npm run release:prepare\` first`);
    console.log(`- ${file.assetName}`);

    return new Uint8Array(readFileSync(archivePath));
  });

  const bundle = mergePenpotArchives(archives);

  console.log(`${bundle.entriesCount} entries (Penpot limit: ${penpotImportLimits.maxZipEntries})`);
  console.log(`${toMiB(bundle.textSize)} of JSON once decompressed (Penpot limit: ${toMiB(penpotImportLimits.maxTextTotalSize)})`);
  console.log(`relations: ${bundle.manifest.relations.length}, libraries left to link by name: ${bundle.manifest.externalLibraries?.length ?? 0}`);

  if (bundle.entriesCount > penpotImportLimits.maxZipEntries || bundle.textSize > penpotImportLimits.maxTextTotalSize) {
    throw new Error('the bundle exceeds the default import limits of Penpot, most instances would refuse it');
  }

  const assetName = getCoreBundleAssetName(release.files.composants!.assetName);
  const outputPath = path.join(releaseCacheDirectory, assetName);
  writeFileSync(outputPath, bundle.archive);

  console.log(`\nbundle written (${toMiB(bundle.archive.length)}): ${outputPath}`);
  console.log(`to add it to the release (\`--clobber\` replaces a previous one):`);
  console.log(`  gh release upload ${release.tag} "${outputPath}" --repo ${release.repository} --clobber`);
  console.log('then run `npm run release:prepare` again so the tutorial proposes it');
}

try {
  main();
} catch (error) {
  console.error(error);
  process.exit(1);
}
