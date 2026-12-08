import { fr } from '@codegouvfr/react-dsfr';
import { Alert } from '@codegouvfr/react-dsfr/Alert';
import { Select } from '@codegouvfr/react-dsfr/Select';

import { getPreviousMinorVersions } from '@tutorial/src/config/release';
import { figmaLibraryUpdateGuideUrl } from '@tutorial/src/config/tutorial';

const previousVersionsCount = 10;
// Versions before the listed ones
export const olderVersionValue = 'older';

export interface DsfrVersionSelectProps {
  // The version converted for Penpot
  latestVersion: string;
  value: string | null;
  onChange: (version: string) => void;
  // Without mockups to transfer, the installed version is the one used and there is nothing to choose
  disabled?: boolean;
}

export function DsfrVersionSelect({ latestVersion, value, onChange, disabled = false }: DsfrVersionSelectProps) {
  const previousVersions = getPreviousMinorVersions(latestVersion, previousVersionsCount);
  const isOutdated = !disabled && value !== null && value !== latestVersion;

  return (
    <>
      <Select
        label="Version du DSFR de vos maquettes"
        hint={
          disabled ? (
            'Sans maquettes à transférer, vous concevrez directement avec la version installée par ce parcours, la plus récente disponible pour Penpot.'
          ) : (
            <>
              Elle figure dans le nom des bibliothèques DSFR de vos fichiers (onglet <strong>Assets</strong> puis <strong>Libraries</strong> dans
              Figma). Vos maquettes mêlent plusieurs versions ? Choisissez la plus ancienne.
            </>
          )
        }
        disabled={disabled}
        nativeSelectProps={{ value: disabled ? latestVersion : (value ?? ''), onChange: (event) => onChange(event.currentTarget.value) }}
      >
        <option value="" disabled hidden>
          Sélectionnez une version
        </option>
        <option value={latestVersion}>v{latestVersion} (version installée par ce parcours)</option>
        {previousVersions.map((version) => (
          <option key={version} value={version}>
            v{version}
          </option>
        ))}
        <option value={olderVersionValue}>Version antérieure</option>
      </Select>

      {isOutdated && (
        <Alert
          severity="info"
          title={`Vos maquettes n’utilisent pas la version v${latestVersion} installée par ce parcours`}
          className={fr.cx('fr-mb-4w')}
          description={
            <>
              <p>
                Ce parcours relie tout de même vos maquettes à la v{latestVersion} une fois dans Penpot : la quasi-totalité des composants retrouve
                son lien, mais garde l’apparence de votre version, et les composants retirés ou remaniés depuis seront à reprendre à la main. Deux
                possibilités :
              </p>
              <ul>
                <li>
                  <strong>Le plus fidèle, mais plus long</strong> : passez d’abord vos maquettes en version v{latestVersion} dans Figma en suivant{' '}
                  <a href={figmaLibraryUpdateGuideUrl} target="_blank" rel="noopener noreferrer">
                    le guide « Premiers pas sur Figma » du DSFR
                  </a>{' '}
                  (partie sur la mise à jour des bibliothèques), puis revenez à ce parcours. Selon la taille de vos maquettes, cela peut demander du
                  temps.
                </li>
                <li>
                  <strong>Le plus rapide</strong> : continuez avec votre version actuelle, et vérifiez vos maquettes une fois dans Penpot.
                </li>
              </ul>
            </>
          }
        />
      )}
    </>
  );
}
