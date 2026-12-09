import { DsfrFileKey, dsfrFileKeys, dsfrFiles } from '@tutorial/src/config/dsfr-files';
import { Release } from '@tutorial/src/config/release';

export type FileStepId = `file-${DsfrFileKey}`;
// `situation` is a detour from the last step to change the answer given at the start, so it is not part of the progress
// `core` imports the required files at once, when the release has their bundle (otherwise one step per file)
export type StepId = 'welcome' | 'before-import' | 'core' | 'optional-files' | 'fonts' | 'figma' | 'relink' | 'end' | 'situation' | FileStepId;

// How the Figma files are saved on the computer before being converted: one by one by hand, or all at once with a script
export type FigmaExportMethod = 'manual' | 'script';
// Where the Figma files are converted: on the online tool, or on a computer of the organization for confidential mockups
export type ConversionPlace = 'online' | 'local';

export interface TutorialState {
  stepId: StepId;
  optionalFiles: DsfrFileKey[];
  // Asked first: starting from scratch needs no version check, transferring Figma mockups does
  hasFigmaFiles: boolean | null;
  // DSFR version of the Figma mockups to transfer, components of another version than the converted one may lose their link
  dsfrVersion: string | null;
  figmaExportMethod: FigmaExportMethod | null;
  // Missing from a progress stored before this question, read as online
  conversionPlace?: ConversionPlace;
  // Items of the "before starting" checklist ticked by the user, only a reminder that never blocks
  checkedPrerequisites: string[];
}

export const initialTutorialState: TutorialState = {
  stepId: 'welcome',
  optionalFiles: [],
  hasFigmaFiles: null,
  dsfrVersion: null,
  figmaExportMethod: null,
  conversionPlace: 'online',
  checkedPrerequisites: [],
};

export function toFileStepId(key: DsfrFileKey): FileStepId {
  return `file-${key}`;
}

export function getFileKeyFromStepId(stepId: StepId): DsfrFileKey | null {
  return stepId.startsWith('file-') ? (stepId.slice('file-'.length) as DsfrFileKey) : null;
}

export function getAvailableFileKeys(release: Release): DsfrFileKey[] {
  return dsfrFileKeys.filter((key) => !!release.files[key]);
}

export function getSteps(state: Pick<TutorialState, 'optionalFiles' | 'hasFigmaFiles'>, release: Release): StepId[] {
  const availableFileKeys = getAvailableFileKeys(release);
  const requiredFileSteps: StepId[] = release.core ? ['core'] : availableFileKeys.filter((key) => !dsfrFiles[key].optional).map(toFileStepId);
  const optionalFileKeys = availableFileKeys.filter((key) => dsfrFiles[key].optional);
  // Keep the definition order whatever the selection order is
  const optionalFileSteps = optionalFileKeys.filter((key) => state.optionalFiles.includes(key)).map(toFileStepId);

  return [
    'welcome',
    // The font the files need: before the imports, Penpot should one day link the texts to the font while importing them
    'before-import',
    ...requiredFileSteps,
    ...(optionalFileKeys.length > 0 ? (['optional-files'] as const) : []),
    ...optionalFileSteps,
    // Once all the files are imported, since it relinks the fonts of every file of the team at once (temporary, until Penpot does it)
    'fonts',
    // Relinking the mockups is temporary, until Penpot can swap the library of a file
    ...(state.hasFigmaFiles ? (['figma', 'relink'] as const) : []),
    'end',
  ];
}

// Where the detour leads once the answer is changed, the DSFR is already installed
export function getStepAfterSituation(state: Pick<TutorialState, 'hasFigmaFiles'>): StepId {
  return state.hasFigmaFiles ? 'figma' : 'end';
}

// The DSFR stepper only supports up to 8 steps, so it displays phases grouping the detailed steps
export function getStepPhase(stepId: StepId): string {
  const fileKey = getFileKeyFromStepId(stepId);
  if (fileKey) {
    // The required files imported one by one (release without their bundle) share the phase of the bundle
    return dsfrFiles[fileKey].optional ? 'Compléments' : 'Bibliothèques';
  }

  switch (stepId) {
    case 'welcome':
      return 'Bienvenue';
    case 'before-import':
      return 'Réglages';
    case 'core':
      return 'Bibliothèques';
    case 'optional-files':
      return 'Compléments';
    case 'fonts':
      return 'Police';
    case 'figma':
    case 'relink':
      return 'Maquettes existantes';
    default:
      return 'Conception';
  }
}

// Step right after the DSFR is installed (files imported and their fonts relinked), it displays a success message
export function isFirstStepAfterImports(steps: StepId[], stepId: StepId): boolean {
  const index = steps.indexOf(stepId);

  return index > 0 && steps[index - 1] === 'fonts';
}

export function getPhases(steps: StepId[]): string[] {
  return Array.from(new Set(steps.map(getStepPhase)));
}

export function getStepTitle(stepId: StepId): string {
  const fileKey = getFileKeyFromStepId(stepId);
  if (fileKey) {
    return `Importer le fichier « ${dsfrFiles[fileKey].label} »`;
  }

  switch (stepId) {
    case 'welcome':
      return 'Bienvenue';
    case 'before-import':
      return 'Avant d’importer le DSFR';
    case 'core':
      return 'Importer les bibliothèques du DSFR';
    case 'optional-files':
      return 'Fichiers complémentaires';
    case 'fonts':
      return 'Relier les textes à la police Marianne';
    case 'figma':
      return 'Transférer vos maquettes Figma';
    case 'relink':
      return 'Relier vos maquettes au DSFR';
    case 'end':
      return 'Commencer à concevoir';
    case 'situation':
      return 'Modifier votre situation';
    default:
      return '';
  }
}
