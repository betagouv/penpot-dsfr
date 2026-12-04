import { fr } from '@codegouvfr/react-dsfr';
import { Checkbox } from '@codegouvfr/react-dsfr/Checkbox';

import { DsfrFileKey, dsfrFiles } from '@tutorial/src/config/dsfr-files';
import { Release } from '@tutorial/src/config/release';
import { formatFileSize } from '@tutorial/src/utils/format';

export interface OptionalFilesStepProps {
  release: Release;
  fileKeys: DsfrFileKey[];
  selectedFileKeys: DsfrFileKey[];
  onChange: (selectedFileKeys: DsfrFileKey[]) => void;
  hasFigmaFiles: boolean | null;
}

export function OptionalFilesStep({ release, fileKeys, selectedFileKeys, onChange, hasFigmaFiles }: OptionalFilesStepProps) {
  return (
    <>
      <p>
        Les bibliothèques essentielles sont installées. D’autres fichiers du DSFR peuvent vous servir d’inspiration : ils ne sont pas nécessaires pour
        concevoir vos maquettes, mais permettent de partir de pages déjà construites.
      </p>
      {/* Only matters for mockups to transfer: their elements coming from these files are kept linked to the DSFR */}
      {hasFigmaFiles && (
        <p className={fr.cx('fr-text--sm')}>
          Vos maquettes Figma utilisent des éléments de ces fichiers, par exemple un composant de la Bêta ? Importez-les aussi : sinon, une fois vos
          maquettes transférées dans Penpot, ces éléments ne seront plus reliés au DSFR et ne recevront pas ses mises à jour.
        </p>
      )}
      <Checkbox
        legend="Quels fichiers souhaitez-vous importer en plus ?"
        hintText="Vous pouvez n’en sélectionner aucun."
        options={fileKeys.map((key) => ({
          label: `${dsfrFiles[key].label} (${formatFileSize(release.files[key]!.size)})`,
          hintText: dsfrFiles[key].description,
          nativeInputProps: {
            name: 'optional-files',
            value: key,
            checked: selectedFileKeys.includes(key),
            onChange: (event) =>
              onChange(event.target.checked ? [...selectedFileKeys, key] : selectedFileKeys.filter((selectedKey) => selectedKey !== key)),
          },
        }))}
      />
    </>
  );
}
