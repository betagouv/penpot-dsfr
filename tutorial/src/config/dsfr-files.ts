export const dsfrFileKeys = ['pictogrammes', 'fondamentaux', 'composants', 'modeles', 'beta'] as const;

export type DsfrFileKey = (typeof dsfrFileKeys)[number];

export interface DsfrFileDefinition {
  key: DsfrFileKey;
  label: string;
  description: string;
  // Optional files are not libraries used by product teams, they only present structures (pages, patterns...)
  optional: boolean;
  // Used to find the right asset into a GitHub release (`dsfr_composants_v1-14.penpot`...)
  assetPattern: RegExp;
  // Shown when importing the file, to explain differences with the Figma file
  note?: string;
  // Proprietary fonts needed in the Penpot team so the file renders correctly (they cannot be provided, only added from the user computer)
  extraFonts?: ExtraFont[];
}

export interface ExtraFont {
  family: string;
  // Only the variants really used by the file, so users do not add more than needed
  variants: string[];
  // Font files of these variants, as installed by Windows and macOS
  fileNames: string[];
  // Where the file uses it, completing "Ce fichier utilise aussi la police X"
  usage: string;
}

// The order matters: a file can only reference libraries imported in previous steps
export const dsfrFiles: Record<DsfrFileKey, DsfrFileDefinition> = {
  pictogrammes: {
    key: 'pictogrammes',
    label: 'Pictogrammes',
    description: 'Les pictogrammes illustratifs du DSFR.',
    optional: false,
    assetPattern: /pictogramme/i,
  },
  fondamentaux: {
    key: 'fondamentaux',
    label: 'Fondamentaux',
    description: 'Les couleurs, typographies, icônes, grilles et autres éléments de base.',
    optional: false,
    assetPattern: /fondamentaux/i,
  },
  composants: {
    key: 'composants',
    label: 'Composants',
    description: 'Les composants d’interface (boutons, en-tête, formulaires…) à utiliser dans vos maquettes.',
    note: 'Pour rester fluide dans Penpot, ce fichier ne contient pas les planches d’exemples présentant chaque composant en contexte (desktop et mobile).',
    optional: false,
    assetPattern: /composants/i,
  },
  modeles: {
    key: 'modeles',
    label: 'Modèles',
    description:
      'Des pages types déjà assemblées avec les composants (connexion, création de compte, formulaires, pages d’erreur), à reprendre dans vos maquettes.',
    optional: true,
    assetPattern: /mod[eè]les/i,
    // Only 6 texts of the server error pages (desktop and mobile), probably to render without web fonts (checked on v1.15)
    extraFonts: [{ family: 'Arial', variants: ['Regular'], fileNames: ['Arial.ttf'], usage: 'pour les pages d’erreur serveur' }],
  },
  beta: {
    key: 'beta',
    label: 'Bêta',
    description: 'Les composants en cours de conception, pas encore stabilisés.',
    optional: true,
    assetPattern: /b[eê]ta/i,
  },
};

// The required files are also released merged into a single `.penpot` file (`npm run release:bundle`), imported at once with
// the links between them: no import order to respect. Its name must not match the `assetPattern` of a single file
export function getCoreBundleAssetName(composantsAssetName: string): string {
  return composantsAssetName.replace(/composants/i, 'core');
}
export const coreBundleAssetPattern = /^dsfr_core_.*\.penpot$/i;

export const requiredDsfrFileKeys = dsfrFileKeys.filter((key) => !dsfrFiles[key].optional);
export const optionalDsfrFileKeys = dsfrFileKeys.filter((key) => dsfrFiles[key].optional);
