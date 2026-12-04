import { Release } from '@tutorial/src/config/release';

// Release as it is expected for the DSFR v1.15 converted with figpot v2
export const releaseFixture: Release = {
  repository: 'betagouv/penpot-dsfr',
  tag: 'release-fixture',
  name: 'DSFR on Penpot - v1.15',
  publishedAt: '2026-05-28T19:10:22Z',
  htmlUrl: 'https://github.com/betagouv/penpot-dsfr/releases',
  files: {
    pictogrammes: {
      assetName: 'dsfr_pictogrammes_v1-15.penpot',
      downloadUrl: 'https://github.com/betagouv/penpot-dsfr/releases',
      size: 2409140,
      fileName: 'DSFR - Pictogrammes - V1.15 (Community)',
    },
    fondamentaux: {
      assetName: 'dsfr_fondamentaux_v1-15.penpot',
      downloadUrl: 'https://github.com/betagouv/penpot-dsfr/releases',
      size: 35512349,
      fileName: 'DSFR - Fondamentaux - v1.15 (Community)',
    },
    composants: {
      assetName: 'dsfr_composants_v1-15.penpot',
      downloadUrl: 'https://github.com/betagouv/penpot-dsfr/releases',
      size: 93188371,
      fileName: 'DSFR - Composants - v1.15 (Community)',
    },
    modeles: {
      assetName: 'dsfr_modeles_v1-15.penpot',
      downloadUrl: 'https://github.com/betagouv/penpot-dsfr/releases',
      size: 16548891,
      fileName: 'DSFR - Modèles - V1.15 (Community)',
    },
    beta: {
      assetName: 'dsfr_beta_v1-15.penpot',
      downloadUrl: 'https://github.com/betagouv/penpot-dsfr/releases',
      size: 6001417,
      fileName: 'DSFR - Bêta - V1.15 (Community)',
    },
  },
  core: {
    assetName: 'dsfr_core_v1-15.penpot',
    downloadUrl: 'https://github.com/betagouv/penpot-dsfr/releases',
    size: 131109860,
    fileKeys: ['pictogrammes', 'fondamentaux', 'composants'],
  },
};
