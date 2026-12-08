import { fr } from '@codegouvfr/react-dsfr';
import { Button } from '@codegouvfr/react-dsfr/Button';

import { marianneArchiveName, marianneFontUrl } from '@tutorial/src/config/tutorial';

// The texts are linked to the font after the imports, see `FontsStep`
export function BeforeImportStep() {
  return (
    <>
      <p>
        Les fichiers du DSFR ont besoin de la police Marianne pour s’afficher correctement : ajoutez-la à votre équipe avant de les importer, une
        seule fois pour tous ses membres.
      </p>

      <p>Même si la police est déjà installée sur votre ordinateur, Penpot ne l’utilise que si elle a été ajoutée à votre équipe.</p>
      <ol>
        <li>
          Téléchargez la police avec le bouton ci-dessous, puis décompressez l’archive.
          <div className={fr.cx('fr-my-2w')} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem 1rem' }}>
            <Button
              iconId="fr-icon-download-line"
              iconPosition="left"
              priority="secondary"
              linkProps={{ href: `./${marianneArchiveName}`, download: marianneArchiveName }}
            >
              Télécharger la police Marianne
            </Button>
            <em className={fr.cx('fr-text--sm', 'fr-mb-0')}>
              (police réservée à l’État, voir{' '}
              <a href={marianneFontUrl} target="_blank" rel="noopener noreferrer">
                info.gouv.fr
              </a>
              )
            </em>
          </div>
        </li>
        <li>
          Dans Penpot, depuis le tableau de bord de votre équipe, ouvrez la section <strong>Polices</strong> du panneau de gauche.
        </li>
        <li>
          Cliquez sur <strong>Ajouter police personnalisée</strong> et sélectionnez les <strong>12 fichiers</strong> du dossier décompressé.
        </li>
        <li>
          Une fois les variantes listées comme « en attente », cliquez sur <strong>Uploader tout</strong>.
        </li>
      </ol>
    </>
  );
}
