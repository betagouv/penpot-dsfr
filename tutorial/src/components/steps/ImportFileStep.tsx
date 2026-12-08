import { fr } from '@codegouvfr/react-dsfr';
import { Button } from '@codegouvfr/react-dsfr/Button';
import { Notice } from '@codegouvfr/react-dsfr/Notice';

import { DsfrFileDefinition, DsfrFileKey, dsfrFiles } from '@tutorial/src/config/dsfr-files';
import { ReleaseFile } from '@tutorial/src/config/release';
import { formatFileSize, formatList } from '@tutorial/src/utils/format';

export interface ImportFileStepProps {
  file: DsfrFileDefinition;
  releaseFile: ReleaseFile;
  // DSFR files imported in previous steps, the new file is linked to them by Penpot
  previousFileKeys: DsfrFileKey[];
}

export function ImportFileStep({ file, releaseFile, previousFileKeys }: ImportFileStepProps) {
  const previousLabels = formatList(previousFileKeys.map((key) => `« ${dsfrFiles[key].label} »`));

  return (
    <>
      <p>
        {/* The descriptions start with an article ("Les…", "Des…"), also shown alone in lists */}
        Ce fichier contient {file.description.charAt(0).toLowerCase() + file.description.slice(1)}
      </p>
      {file.note && <p className={fr.cx('fr-text--sm')}>{file.note}</p>}

      <h2 className={fr.cx('fr-h4', 'fr-mt-4w')}>1. Télécharger le fichier</h2>
      <Button
        iconId="fr-icon-download-line"
        iconPosition="left"
        // A new tab so the tutorial is never replaced (in its iframe too), browsers close it once the download starts
        linkProps={{ href: releaseFile.downloadUrl, download: releaseFile.assetName, target: '_blank', rel: 'noopener noreferrer' }}
      >
        Télécharger « {file.label} » ({formatFileSize(releaseFile.size)})
      </Button>

      <h2 className={fr.cx('fr-h4', 'fr-mt-4w')}>2. L’importer dans Penpot</h2>
      <ol>
        {/* The first imported file needs the project, created right before so its purpose is obvious */}
        {previousFileKeys.length === 0 && (
          <li>
            Dans Penpot, depuis le tableau de bord de votre équipe, créez un projet nommé par exemple <code>DSFR</code> avec le bouton{' '}
            <strong>+ Nouveau projet</strong> en haut à droite.
          </li>
        )}
        <li>
          Dans Penpot, survolez votre projet <code>DSFR</code> et cliquez sur le bouton d’options <strong>…</strong> qui apparaît.
        </li>
        <li>
          Choisissez <strong>Importer fichiers</strong>, sélectionnez le fichier téléchargé et validez.
          {releaseFile.size > 50 * 1024 * 1024 && ' Ce fichier est volumineux, l’import peut prendre plusieurs minutes.'}
        </li>
        <li>
          Une fois importé, faites un clic droit sur le fichier <strong>{releaseFile.fileName}</strong> et choisissez{' '}
          <strong>Ajouter comme bibliothèque partagée</strong>.
        </li>
      </ol>

      {previousFileKeys.length > 0 ? (
        <p>
          Penpot relie ce fichier aux bibliothèques {previousLabels} grâce à leur nom, ou vous demande lesquelles utiliser s’il en trouve plusieurs.
        </p>
      ) : (
        <p>Ce premier fichier ne dépend d’aucun autre. Le partager comme bibliothèque permettra aux fichiers suivants de s’y relier.</p>
      )}

      {/* Only when the required files are imported one by one (release without their bundle): the next ones depend on this one */}
      {!file.optional && (
        <Notice
          className={fr.cx('fr-mb-2w')}
          title="Importez un seul fichier à la fois et attendez la fin de l’import : plusieurs imports simultanés peuvent échouer. Le partage en bibliothèque est indispensable pour que les fichiers suivants puissent s’y relier."
        />
      )}
      <ExtraFontsNotices file={file} />
    </>
  );
}

// Proprietary fonts used by a file besides Marianne, to add to the team from the user computer
export function ExtraFontsNotices({ file }: { file: DsfrFileDefinition }) {
  return (
    <>
      {file.extraFonts?.map((font) => (
        <Notice
          key={font.family}
          className={fr.cx('fr-mb-2w')}
          title={
            <>
              Ce fichier utilise aussi la police {font.family} {font.usage}, seulement en {formatList(font.variants)}. Propriétaire, elle ne peut pas
              être fournie : elle est installée d’office sous Windows et macOS, ajoutez à votre équipe le fichier{' '}
              {formatList(font.fileNames.map((fileName) => `« ${fileName} »`))} comme pour la police Marianne. Il se trouve dans{' '}
              <code>{'C:\\Windows\\Fonts'}</code> sous Windows et dans <code>/System/Library/Fonts/Supplemental</code> sous macOS (dans la fenêtre de
              sélection, <kbd style={{ whiteSpace: 'nowrap' }}>Cmd + Maj + G</kbd> permet de saisir ce chemin). Sans elle (sous Linux par exemple),
              Penpot affichera ces textes avec une police de remplacement.
            </>
          }
        />
      ))}
    </>
  );
}
