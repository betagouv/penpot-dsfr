import { strFromU8, strToU8, zipSync } from 'fflate';
import { describe, expect, it } from 'vitest';

import { getEntryData, readPenpotManifest, readZipEntries } from './penpot-archive';
import { crc32, mergePenpotArchives } from './penpot-bundle';

const libraryId = '11111111-1111-1111-1111-111111111111';
const fileId = '22222222-2222-2222-2222-222222222222';
const otherLibraryId = '33333333-3333-3333-3333-333333333333';

function buildArchive(manifest: object, entries: Record<string, Uint8Array> = {}): Uint8Array {
  return zipSync({ 'manifest.json': strToU8(JSON.stringify({ type: 'penpot/export-files', version: 1, relations: [], ...manifest })), ...entries });
}

const library = buildArchive(
  { files: [{ id: libraryId, name: 'Library' }] },
  { [`files/${libraryId}.json`]: strToU8('{"name":"Library"}'), 'objects/shared.png': new Uint8Array([1, 2, 3]) }
);
const file = buildArchive(
  {
    files: [{ id: fileId, name: 'File' }],
    externalLibraries: [
      { id: libraryId, name: 'Library', slug: 'library', usedBy: [fileId] },
      { id: otherLibraryId, name: 'Other', slug: 'other', usedBy: [fileId] },
    ],
  },
  { [`files/${fileId}.json`]: strToU8('{"name":"File"}'), 'objects/shared.png': new Uint8Array([1, 2, 3]) }
);

describe('crc32()', () => {
  it('should compute the standard CRC-32', () => {
    expect(crc32(strToU8('123456789'))).toBe(0xcbf43926);
  });
});

describe('mergePenpotArchives()', () => {
  it('should merge the files and turn the bundled external libraries into relations', () => {
    const bundle = mergePenpotArchives([library, file]);
    const manifest = readPenpotManifest(bundle.archive);

    expect(manifest.files.map((file) => file.id)).toStrictEqual([libraryId, fileId]);
    expect(manifest.relations).toStrictEqual([[fileId, libraryId]]);
    expect(manifest.externalLibraries).toStrictEqual([{ id: otherLibraryId, name: 'Other', slug: 'other', usedBy: [fileId] }]);
  });

  it('should copy every entry once with its content', () => {
    const bundle = mergePenpotArchives([library, file]);
    const entries = readZipEntries(bundle.archive);

    expect(entries.map((entry) => entry.name).sort()).toStrictEqual(
      ['manifest.json', `files/${libraryId}.json`, `files/${fileId}.json`, 'objects/shared.png'].sort()
    );
    expect(
      strFromU8(
        getEntryData(
          bundle.archive,
          entries.find((entry) => entry.name === `files/${fileId}.json`)!
        )
      )
    ).toBe('{"name":"File"}');
    expect(bundle.entriesCount).toBe(4);
  });

  it('should reject the same file twice', () => {
    expect(() => mergePenpotArchives([library, library])).toThrow(/several archives/);
  });

  it('should write a ZIP64 archive beyond 65535 entries', () => {
    // Each source stays below 65535 entries, fflate not writing ZIP64 archives
    const sources = [1, 2, 3, 4].map((index) => {
      const id = `00000000-0000-0000-0000-00000000000${index}`;
      const entries: Record<string, Uint8Array> = {};
      for (let i = 0; i < 20_000; i++) entries[`files/${id}/pages/${i}.json`] = strToU8('{}');

      return buildArchive({ files: [{ id, name: `File ${index}` }] }, entries);
    });

    const bundle = mergePenpotArchives(sources);

    expect(readZipEntries(bundle.archive)).toHaveLength(80_000 + 1);
    expect(readPenpotManifest(bundle.archive).files).toHaveLength(4);
  }, 60_000);
});
