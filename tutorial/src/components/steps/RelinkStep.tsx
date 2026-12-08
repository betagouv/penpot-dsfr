import { fr } from '@codegouvfr/react-dsfr';
import { Alert } from '@codegouvfr/react-dsfr/Alert';

import { OpenConsoleInstructions } from '@tutorial/src/components/ConsoleScript';
import { olderVersionValue } from '@tutorial/src/components/DsfrVersionSelect';
import { relinkCopiesScript } from '@tutorial/src/console-scripts';

export interface RelinkStepProps {
  // The version installed in Penpot, and the one of the mockups as given on the welcome step
  latestDsfrVersion: string | null;
  dsfrVersion: string | null;
}

export function RelinkStep({ latestDsfrVersion, dsfrVersion }: RelinkStepProps) {
  const isOutdated = !!latestDsfrVersion && !!dsfrVersion && dsfrVersion !== latestDsfrVersion;
  const mockupsVersionLabel = dsfrVersion === olderVersionValue ? 'une ancienne version du DSFR' : `la v${dsfrVersion}`;

  return (
    <>
      <Alert
        severity="warning"
        as="h2"
        title="Étape temporaire en attendant l’échange de bibliothèque dans Penpot"
        className={fr.cx('fr-mb-4w')}
        description="Vos maquettes utilisent les composants de votre fichier DSFR dans Figma, qui n’est pas celui converti pour Penpot : une fois importés, leurs composants ont un lien cassé vers le DSFR. Penpot ne sait pas encore rebrancher des maquettes sur une autre bibliothèque."
      />

      <p>
        Pour réparer ces liens, un script retrouve le composant DSFR de chaque élément de vos maquettes, grâce aux identifiants de ses calques
        identiques dans toutes les copies et versions des fichiers DSFR de Figma. Il relie au passage le fichier aux bibliothèques DSFR de votre
        équipe : inutile de les ajouter vous-même dans l’onglet <strong>Ressources</strong>. Il relie aussi les textes à la police Marianne de votre
        équipe. Vos personnalisations (libellés, icônes échangées…) sont conservées.
      </p>
      <Alert
        severity="info"
        small
        className={fr.cx('fr-mb-4w')}
        description="Lancez le script avant d’ouvrir le fichier de maquettes : à la première ouverture, Penpot détache définitivement les composants dont il ne trouve pas la bibliothèque. Si vous l’avez déjà ouvert, supprimez-le et importez-le à nouveau."
      />

      <h2 className={fr.cx('fr-h4', 'fr-mt-4w')}>1. Exécuter le script</h2>
      <ol>
        <li>Dans Penpot, ouvrez le tableau de bord de l’équipe où vous avez importé le DSFR et vos maquettes, sans ouvrir de fichier.</li>
        {/* Pasting was allowed with the fonts script, run before in the same browser */}
        <OpenConsoleInstructions script={relinkCopiesScript} pastingAlreadyAllowed />
        <li>
          Le navigateur vous demande alors, dans deux fenêtres successives :
          <ul>
            <li>le numéro de votre fichier de maquettes ;</li>
            <li>
              les numéros des bibliothèques à relier, séparés par des virgules. La version la plus récente des fichiers du DSFR est proposée :
              ajoutez-y vos propres bibliothèques si vos maquettes en utilisent.
            </li>
          </ul>
        </li>
        <li>
          Patientez jusqu’au message <strong>« Terminé : vous pouvez ouvrir le fichier »</strong>, en général moins d’une minute : le plus long est le
          chargement des bibliothèques DSFR. Gardez l’onglet ouvert pendant ce temps.
        </li>
      </ol>

      <h2 className={fr.cx('fr-h4', 'fr-mt-4w')}>2. Vérifier le résultat</h2>
      <p>
        La console indique combien de composants ont été reliés au DSFR. Ceux qu’elle signale comme non reliés gardent leur apparence mais ne sont
        plus des composants : une fois le fichier ouvert, remplacez-les si besoin par leur équivalent DSFR depuis l’onglet <strong>Ressources</strong>
        .
      </p>
      <p>
        Si Penpot affiche « <strong>Il y a des mises à jour dans les Bibliothèques Partagées</strong> », cliquez sur <strong>Mettre à jour</strong>.
      </p>

      {/* Mockups made with the installed version already look like it: Penpot only updates copies when their library changes afterwards */}
      {isOutdated && (
        <>
          <h2 className={fr.cx('fr-h4', 'fr-mt-4w')}>Maquettes faites avec {mockupsVersionLabel}</h2>
          <p>
            Une fois reliés, vos composants gardent l’apparence de {mockupsVersionLabel}. Pour passer l’un d’eux à la v{latestDsfrVersion}, faites un
            clic droit dessus puis <strong>Annuler les modifications</strong> : ses personnalisations (libellé, icône…) sont alors perdues.
          </p>
          <p>
            Les rares composants retirés ou très remaniés depuis ne peuvent pas être reliés : ils gardent leur apparence, et le script les signale.
          </p>
        </>
      )}
    </>
  );
}
