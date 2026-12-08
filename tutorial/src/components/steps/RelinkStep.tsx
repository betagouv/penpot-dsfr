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
        identiques dans toutes les copies et versions des fichiers DSFR de Figma. Il relie au passage vos fichiers aux bibliothèques DSFR de votre
        équipe : inutile de les ajouter vous-même dans l’onglet <strong>Ressources</strong>. Il relie aussi les textes à la police Marianne de votre
        équipe. Vos personnalisations (libellés, icônes échangées…) sont conservées.
      </p>

      <h2 className={fr.cx('fr-h4', 'fr-mt-4w')}>1. Exécuter le script</h2>
      <ol>
        <li>Si vos maquettes sont ouvertes dans Penpot, fermez leurs onglets.</li>
        <li>Dans Penpot, ouvrez le tableau de bord de l’équipe où vous avez importé le DSFR et vos maquettes.</li>
        {/* Pasting was allowed with the fonts script, run before in the same browser */}
        <OpenConsoleInstructions script={relinkCopiesScript} pastingAlreadyAllowed />
        <li>
          Le navigateur vous demande alors, dans deux fenêtres successives :
          <ul>
            <li>
              les numéros de vos fichiers de maquettes, par exemple <code>1, 2, 5-8</code> : les derniers importés sont en premier ;
            </li>
            <li>
              les numéros des bibliothèques à relier, séparés par des virgules. La version la plus récente des fichiers du DSFR est proposée :
              acceptez-la telle quelle, vos propres bibliothèques converties avec vos maquettes y sont déjà reliées.
            </li>
          </ul>
        </li>
        <li>
          Patientez jusqu’au message <strong>« Terminé : vous pouvez ouvrir vos fichiers »</strong>, en général moins d’une minute par fichier. Gardez
          l’onglet ouvert pendant ce temps.
        </li>
      </ol>

      <h2 className={fr.cx('fr-h4', 'fr-mt-4w')}>2. Vérifier le résultat</h2>
      <p>
        La console indique combien de composants ont été reliés au DSFR. Ceux qu’elle signale comme non reliés gardent leur apparence mais ne sont
        plus des composants : une fois vos fichiers ouverts, remplacez-les si besoin par leur équivalent DSFR depuis l’onglet{' '}
        <strong>Ressources</strong>.
      </p>
      <p>
        Si Penpot affiche « <strong>Il y a des mises à jour dans les Bibliothèques Partagées</strong> », cliquez sur <strong>Mettre à jour</strong>.
      </p>

      <h2 className={fr.cx('fr-h4', 'fr-mt-4w')}>3. Ne garder comme bibliothèques que les fichiers utiles</h2>
      <p>
        Par précaution, tous vos fichiers ont été convertis en bibliothèques partagées. Pour ceux dont les composants ne servent pas à d’autres
        fichiers, faites un clic droit dans le tableau de bord puis <strong>Supprimer la bibliothèque</strong> : malgré son nom, cette action ne
        supprime pas le fichier.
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
