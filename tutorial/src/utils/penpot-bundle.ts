import { deflateSync, strToU8 } from 'fflate';

import {
  CENTRAL_DIRECTORY_HEADER_SIGNATURE,
  END_OF_CENTRAL_DIRECTORY_SIGNATURE,
  InvalidPenpotArchiveError,
  LOCAL_FILE_HEADER_SIGNATURE,
  MANIFEST_ENTRY_NAME,
  METHOD_DEFLATED,
  PenpotManifest,
  UINT16_MAX,
  UINT32_MAX,
  ZIP64_END_OF_CENTRAL_DIRECTORY_LOCATOR_SIGNATURE,
  ZIP64_END_OF_CENTRAL_DIRECTORY_SIGNATURE,
  getEntryCompressedData,
  readPenpotManifest,
  readZipEntries,
} from './penpot-archive';

// Merges several `.penpot` files (binfile v3) into one, so users import the DSFR libraries at once instead of one by one in the
// right order. A `.penpot` file can hold several Penpot files: Penpot imports all of them, then creates the links between them
// listed as `relations` in the manifest (the same as exporting a file "with its libraries").
//
// Each file exported alone lists the libraries it uses as `externalLibraries` (Penpot 2.19+), only linked at import when a
// shared file of the team has the same name. Those part of the bundle become `relations`, linked whatever the team holds.
//
// Entries are copied without being decompressed, only the manifest is written again.

// Limits of a single import job on Penpot 2.19+ (`app.binfile.common`), configurable by the instance administrator
export const penpotImportLimits = {
  maxZipEntries: 500 * 1000,
  // Decompressed size of all the JSON entries together
  maxTextTotalSize: 500 * 1024 * 1024,
};

interface ExternalLibrary {
  id: string;
  name: string;
  slug: string;
  usedBy: string[];
}

export interface PenpotBundleManifest extends PenpotManifest {
  relations: [string, string][];
  externalLibraries?: ExternalLibrary[];
}

export interface PenpotBundle {
  archive: Uint8Array;
  manifest: PenpotBundleManifest;
  entriesCount: number;
  // Decompressed size of the JSON entries, checked by Penpot against `penpotImportLimits.maxTextTotalSize`
  textSize: number;
}

interface OutputEntry {
  name: string;
  method: number;
  crc32: number;
  uncompressedSize: number;
  data: Uint8Array;
}

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

export function crc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of data) crc = CRC32_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

// Names are UTF-8 (general purpose flag bit 11), and sizes are known before the data so no data descriptor is needed.
// ZIP64 is only used for the number of entries (more than 65535 in big DSFR files): the archive must stay under 4 GB.
const UTF8_FLAG = 0x0800;
const VERSION_DEFAULT = 20;
const VERSION_ZIP64 = 45;
// 1980-01-01 00:00, the dates of the entries are not used by Penpot
const DOS_DATE = (1 << 5) | 1;

function writeZip(entries: OutputEntry[]): Uint8Array {
  const parts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const name = strToU8(entry.name);
    if (offset > UINT32_MAX || entry.data.length > UINT32_MAX || entry.uncompressedSize > UINT32_MAX) {
      throw new InvalidPenpotArchiveError('the merged archive would exceed 4 GB, which is not supported');
    }

    const local = new Uint8Array(30 + name.length);
    const localView = new DataView(local.buffer);
    localView.setUint32(0, LOCAL_FILE_HEADER_SIGNATURE, true);
    localView.setUint16(4, VERSION_DEFAULT, true);
    localView.setUint16(6, UTF8_FLAG, true);
    localView.setUint16(8, entry.method, true);
    localView.setUint16(12, DOS_DATE, true);
    localView.setUint32(14, entry.crc32, true);
    localView.setUint32(18, entry.data.length, true);
    localView.setUint32(22, entry.uncompressedSize, true);
    localView.setUint16(26, name.length, true);
    local.set(name, 30);

    const central = new Uint8Array(46 + name.length);
    const centralView = new DataView(central.buffer);
    centralView.setUint32(0, CENTRAL_DIRECTORY_HEADER_SIGNATURE, true);
    centralView.setUint16(4, VERSION_ZIP64, true);
    centralView.setUint16(6, VERSION_DEFAULT, true);
    centralView.setUint16(8, UTF8_FLAG, true);
    centralView.setUint16(10, entry.method, true);
    centralView.setUint16(14, DOS_DATE, true);
    centralView.setUint32(16, entry.crc32, true);
    centralView.setUint32(20, entry.data.length, true);
    centralView.setUint32(24, entry.uncompressedSize, true);
    centralView.setUint16(28, name.length, true);
    centralView.setUint32(42, offset, true);
    central.set(name, 46);

    parts.push(local, entry.data);
    centralParts.push(central);
    offset += local.length + entry.data.length;
  }

  const centralDirectoryOffset = offset;
  const centralDirectorySize = centralParts.reduce((size, part) => size + part.length, 0);
  if (centralDirectoryOffset + centralDirectorySize > UINT32_MAX) {
    throw new InvalidPenpotArchiveError('the merged archive would exceed 4 GB, which is not supported');
  }
  // Not `push(...centralParts)`: too many arguments for the call stack with big files
  for (const part of centralParts) parts.push(part);
  offset += centralDirectorySize;

  if (entries.length >= UINT16_MAX) {
    const zip64 = new Uint8Array(56 + 20);
    const zip64View = new DataView(zip64.buffer);
    zip64View.setUint32(0, ZIP64_END_OF_CENTRAL_DIRECTORY_SIGNATURE, true);
    zip64View.setBigUint64(4, 44n, true);
    zip64View.setUint16(12, VERSION_ZIP64, true);
    zip64View.setUint16(14, VERSION_ZIP64, true);
    zip64View.setBigUint64(24, BigInt(entries.length), true);
    zip64View.setBigUint64(32, BigInt(entries.length), true);
    zip64View.setBigUint64(40, BigInt(centralDirectorySize), true);
    zip64View.setBigUint64(48, BigInt(centralDirectoryOffset), true);
    // Locator: signature, disk of the ZIP64 record, its offset, total number of disks
    zip64View.setUint32(56, ZIP64_END_OF_CENTRAL_DIRECTORY_LOCATOR_SIGNATURE, true);
    zip64View.setBigUint64(64, BigInt(offset), true);
    zip64View.setUint32(72, 1, true);
    parts.push(zip64);
    offset += zip64.length;
  }

  const end = new Uint8Array(22);
  const endView = new DataView(end.buffer);
  const count = Math.min(entries.length, UINT16_MAX);
  endView.setUint32(0, END_OF_CENTRAL_DIRECTORY_SIGNATURE, true);
  endView.setUint16(8, count, true);
  endView.setUint16(10, count, true);
  endView.setUint32(12, centralDirectorySize, true);
  endView.setUint32(16, centralDirectoryOffset, true);
  parts.push(end);
  offset += end.length;

  const archive = new Uint8Array(offset);
  let position = 0;
  for (const part of parts) {
    archive.set(part, position);
    position += part.length;
  }

  return archive;
}

export function mergeManifests(manifests: PenpotManifest[]): PenpotBundleManifest {
  const files = manifests.flatMap((manifest) => manifest.files);
  const fileIds = new Set<string>();
  for (const file of files) {
    if (fileIds.has(file.id)) throw new InvalidPenpotArchiveError(`the file "${file.name}" is present in several archives`);
    fileIds.add(file.id);
  }

  const relations = new Map<string, [string, string]>();
  const addRelation = (fileId: string, libraryId: string) => relations.set(`${fileId}>${libraryId}`, [fileId, libraryId]);
  const externalLibraries = new Map<string, ExternalLibrary>();

  for (const manifest of manifests) {
    for (const [fileId, libraryId] of (manifest.relations as [string, string][] | undefined) ?? []) addRelation(fileId, libraryId);

    for (const library of (manifest.externalLibraries as ExternalLibrary[] | undefined) ?? []) {
      if (fileIds.has(library.id)) {
        library.usedBy.forEach((fileId) => addRelation(fileId, library.id));
      } else {
        const known = externalLibraries.get(library.id);
        externalLibraries.set(library.id, known ? { ...known, usedBy: Array.from(new Set([...known.usedBy, ...library.usedBy])) } : library);
      }
    }
  }

  const { externalLibraries: _ignored, ...base } = manifests[0];

  return {
    ...base,
    files,
    relations: Array.from(relations.values()),
    ...(externalLibraries.size > 0 ? { externalLibraries: Array.from(externalLibraries.values()) } : {}),
  };
}

// The archives must be given in dependency order (libraries first), which is also the order Penpot creates the files in
export function mergePenpotArchives(archives: Uint8Array[]): PenpotBundle {
  const sources = archives.map((archive) => {
    const entries = readZipEntries(archive);

    return { archive, entries, manifest: readPenpotManifest(archive, entries) };
  });
  const manifest = mergeManifests(sources.map((source) => source.manifest));

  const manifestData = strToU8(JSON.stringify(manifest));
  const outputEntries: OutputEntry[] = [
    {
      name: MANIFEST_ENTRY_NAME,
      method: METHOD_DEFLATED,
      crc32: crc32(manifestData),
      uncompressedSize: manifestData.length,
      data: deflateSync(manifestData),
    },
  ];
  const seen = new Map<string, { crc32: number; size: number }>();

  for (const { archive, entries } of sources) {
    for (const entry of entries) {
      if (entry.name === MANIFEST_ENTRY_NAME || entry.name.endsWith('/')) continue;

      // Storage objects (images…) shared by several files have the same id: kept once
      const known = seen.get(entry.name);
      if (known) {
        if (known.crc32 !== entry.crc32 || known.size !== entry.uncompressedSize) {
          throw new InvalidPenpotArchiveError(`the entry "${entry.name}" differs between archives`);
        }
        continue;
      }
      seen.set(entry.name, { crc32: entry.crc32, size: entry.uncompressedSize });

      outputEntries.push({
        name: entry.name,
        method: entry.method,
        crc32: entry.crc32,
        uncompressedSize: entry.uncompressedSize,
        data: getEntryCompressedData(archive, entry),
      });
    }
  }

  return {
    archive: writeZip(outputEntries),
    manifest,
    entriesCount: outputEntries.length,
    textSize: outputEntries.filter((entry) => entry.name.endsWith('.json')).reduce((size, entry) => size + entry.uncompressedSize, 0),
  };
}
