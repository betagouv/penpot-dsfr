export const penpotUrl = 'https://penpot.app';
// Instance run by the SIG (the team managing the DSFR), proposed by default to administrations
export const penpotSigUrl = 'https://penpot.systeme-de-design.gouv.fr';
// Public instance of the Penpot editor, only for specific cases
export const penpotSaasUrl = 'https://design.penpot.app';
export const marianneFontUrl = 'https://www.info.gouv.fr/marque-de-letat/la-typographie';
// Built into the public folder by `scripts/prepare-marianne.ts`
export const marianneArchiveName = 'marianne-penpot.zip';
// Converts Figma files into Penpot ones
export const importerUrl = 'https://importer.penpot.dev/';
// Same tool run on a computer of the organization, for confidential mockups
// TODO: not published yet, confirm its name with Penpot before merging
export const importerDockerImage = 'penpotapp/importer:latest';
export const importerLocalUrl = 'http://127.0.0.1:4321';
// It only listens on this computer, and needs memory for large files
export const importerDockerCommand = `docker run --rm -p 127.0.0.1:4321:4321 ${importerDockerImage}`;
// Given to the importer for every library that is not uploaded, otherwise it detaches their components. The file does not
// need to exist: the relink script then finds the DSFR library of each component
export const importerPlaceholderLink = `${penpotSigUrl}/#/workspace?file-id=d5f2a1c4-0000-4000-8000-000000000001`;
export const dsfrDocumentationUrl = 'https://www.systeme-de-design.gouv.fr/';
export const supportEmail = 'penpot-dsfr@beta.gouv.fr';
// Official guide to use the DSFR on Figma, its synchronization part explains how to update the libraries and the files using them
export const figmaLibraryUpdateGuideUrl =
  'https://www.systeme-de-design.gouv.fr/version-courante/fr/premiers-pas/vous-etes-designer/premiers-pas-sur-figma';
