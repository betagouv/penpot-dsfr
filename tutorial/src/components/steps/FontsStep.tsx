import { fr } from '@codegouvfr/react-dsfr';
import { Alert } from '@codegouvfr/react-dsfr/Alert';

import { OpenConsoleInstructions } from '@tutorial/src/components/ConsoleScript';
import { relinkFontsScript } from '@tutorial/src/console-scripts';

// Temporary step, until Penpot links the texts of imported files to the fonts of the team
export function FontsStep() {
  return (
    <>
      <Alert
        severity="warning"
        as="h2"
        title="Étape temporaire en attendant une correction dans Penpot"
        className={fr.cx('fr-mb-4w')}
        description="Chaque équipe a sa propre police Marianne, et Penpot ne relie les textes importés à celle de votre équipe qu’à l’ouverture de chaque page, jamais dans les bibliothèques. Sans ce script, ils s’affichent en « Police supprimée »."
      />
      <p>Un script relie en une fois les textes de tous les fichiers de votre équipe, depuis votre navigateur et avec votre session Penpot.</p>

      <h2 className={fr.cx('fr-h4', 'fr-mt-4w')}>Exécuter le script</h2>
      <ol>
        <li>Fermez les onglets où des fichiers du DSFR sont ouverts dans Penpot.</li>
        <li>Dans Penpot, ouvrez le tableau de bord de l’équipe où vous avez importé le DSFR.</li>
        <OpenConsoleInstructions script={relinkFontsScript} />
        <li>
          Patientez jusqu’au message <strong>« Terminé : vous pouvez ouvrir vos fichiers »</strong>, 2 à 3 minutes, en gardant l’onglet ouvert. S’il
          détecte un problème, il l’explique dans un message orange : suivez ses indications.
        </li>
      </ol>

      <p>
        Si Penpot propose ensuite des mises à jour des typographies de <em>Fondamentaux</em> («{' '}
        <strong>Il y a des mises à jour dans les Bibliothèques Partagées</strong> »), acceptez-les sans risque.
      </p>
    </>
  );
}
