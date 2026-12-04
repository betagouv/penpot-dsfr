import { fr } from '@codegouvfr/react-dsfr';
import { Button } from '@codegouvfr/react-dsfr/Button';
import { Notice } from '@codegouvfr/react-dsfr/Notice';

import { ExtraFontsNotices } from '@tutorial/src/components/steps/ImportFileStep';
import { dsfrFiles } from '@tutorial/src/config/dsfr-files';
import { ReleaseBundle } from '@tutorial/src/config/release';
import { formatFileSize } from '@tutorial/src/utils/format';

export interface ImportCoreStepProps {
  bundle: ReleaseBundle;
}

// The required files at once: Penpot creates them and the links between them, so there is no order to respect
export function ImportCoreStep({ bundle }: ImportCoreStepProps) {
  return (
    <>
      <p>Les 3 bibliothèques essentielles du DSFR sont réunies dans un seul fichier :</p>
      <ul>
        {bundle.fileKeys.map((key) => (
          <li key={key}>
            <strong>{dsfrFiles[key].label}</strong> : {dsfrFiles[key].description}
          </li>
        ))}
      </ul>
      {bundle.fileKeys.map(
        (key) =>
          dsfrFiles[key].note && (
            <p key={key} className={fr.cx('fr-text--sm')}>
              {dsfrFiles[key].note}
            </p>
          )
      )}

      <h2 className={fr.cx('fr-h4', 'fr-mt-4w')}>1. Télécharger le fichier</h2>
      <Button
        iconId="fr-icon-download-line"
        iconPosition="left"
        // A new tab so the tutorial is never replaced (in its iframe too), browsers close it once the download starts
        linkProps={{ href: bundle.downloadUrl, download: bundle.assetName, target: '_blank', rel: 'noopener noreferrer' }}
      >
        Télécharger les bibliothèques ({formatFileSize(bundle.size)})
      </Button>

      <h2 className={fr.cx('fr-h4', 'fr-mt-4w')}>2. L’importer dans Penpot</h2>
      <ol>
        <li>
          Dans Penpot, depuis le tableau de bord de votre équipe, créez un projet nommé par exemple <code>DSFR</code> avec le bouton{' '}
          <strong>+ Nouveau projet</strong>.
        </li>
        <li>
          Survolez ce projet et cliquez sur le bouton d’options <strong>…</strong> qui apparaît.
        </li>
        <li>
          Choisissez <strong>Importer des fichiers Penpot</strong>, sélectionnez le fichier téléchargé et validez.
        </li>
        <li>
          Patientez jusqu’à la fin de l’import, qui peut prendre <strong>plusieurs minutes</strong>, en gardant l’onglet Penpot ouvert.
        </li>
        <li>
          Vérifiez que les 3 fichiers sont listés dans la section <strong>Bibliothèques</strong> du panneau de gauche. Sinon, faites un clic droit sur
          chacun d’eux et choisissez <strong>Ajouter comme bibliothèque partagée</strong>.
        </li>
      </ol>

      <Notice
        className={fr.cx('fr-mt-3w', 'fr-mb-2w')}
        title="Les bibliothèques sont partagées par toute votre équipe : cette installation n’est à faire qu’une fois par équipe. Ne renommez pas leurs fichiers, les fichiers complémentaires et vos maquettes s’y relient en les retrouvant par leur nom."
      />
      {bundle.fileKeys.map((key) => (
        <ExtraFontsNotices key={key} file={dsfrFiles[key]} />
      ))}
    </>
  );
}
