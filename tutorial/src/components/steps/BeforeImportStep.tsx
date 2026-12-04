import { fr } from '@codegouvfr/react-dsfr';
import { Button } from '@codegouvfr/react-dsfr/Button';
import { Notice } from '@codegouvfr/react-dsfr/Notice';

import { marianneFontArchiveUrl, marianneFontUrl } from '@tutorial/src/config/tutorial';

// Settings the DSFR files need to be displayed correctly, so before the imports: someone could open a file right after
// importing it, and the classic renderer breaks some of their layouts. The texts are linked to the font after the imports,
// see `FontsStep`
export function BeforeImportStep() {
  return (
    <>
      <p>Les fichiers du DSFR ont besoin de deux réglages pour s’afficher correctement : faites-les avant de les importer.</p>
      {/* Seen before acting, so a colleague joining later knows only the second one is left to do */}
      <Notice
        className={fr.cx('fr-mt-2w')}
        title="La police s’ajoute une seule fois pour toute l’équipe, alors que le rendu WebGL s’active sur le compte de chaque personne : invitez les membres de votre équipe à l’activer aussi."
      />

      <h2 className={fr.cx('fr-h4', 'fr-mt-4w')}>1. Ajouter la police Marianne à l’équipe</h2>
      <p>Même si la police est déjà installée sur votre ordinateur, Penpot ne l’utilise que si elle a été ajoutée à votre équipe.</p>
      <ol>
        <li>
          Téléchargez la police avec le bouton ci-dessous, puis décompressez l’archive.
          {/* The source page next to the archive, to find it again if its address changes */}
          <div className={fr.cx('fr-my-2w')} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem 1rem' }}>
            <Button
              iconId="fr-icon-download-line"
              iconPosition="left"
              priority="secondary"
              linkProps={{ href: marianneFontArchiveUrl, target: '_blank', rel: 'noopener noreferrer' }}
            >
              Télécharger la police Marianne
            </Button>
            <em className={fr.cx('fr-text--sm', 'fr-mb-0')}>
              (hébergée par{' '}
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
          Cliquez sur <strong>Ajouter police personnalisée</strong> et sélectionnez les <strong>12 fichiers</strong> du dossier décompressé{' '}
          <strong>Marianne_2022 &gt; fontes desktop &gt; TTF</strong>.
        </li>
        <li>
          Une fois les variantes listées comme « en attente », cliquez sur <strong>Tout téléverser</strong>.
        </li>
      </ol>

      <h2 className={fr.cx('fr-h4', 'fr-mt-4w')}>2. Activer le rendu WebGL sur votre compte</h2>
      <p>
        Ce moteur de rendu de Penpot est bien plus fluide sur les gros fichiers du DSFR, et sans lui la mise en page de certains éléments, comme les
        bordures des champs de formulaire, s’affiche mal : activez-le avant d’ouvrir le moindre fichier.
      </p>
      <ol>
        <li>
          Depuis le tableau de bord, ouvrez le menu de votre profil en bas à gauche, puis <strong>Votre compte</strong>.
        </li>
        <li>
          Allez dans <strong>Configuration</strong>, section <strong>Rendu WebGL</strong>, et activez-le.
        </li>
      </ol>
    </>
  );
}
