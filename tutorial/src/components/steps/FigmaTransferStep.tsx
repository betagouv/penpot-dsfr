import { fr } from '@codegouvfr/react-dsfr';
import { Button } from '@codegouvfr/react-dsfr/Button';
import { RadioButtons } from '@codegouvfr/react-dsfr/RadioButtons';

import figmaSaveLocalCopyImage from '@tutorial/src/assets/figma-save-local-copy.png';
import importerDownloadImage from '@tutorial/src/assets/importer-download.png';
import importerLibraryLinksImage from '@tutorial/src/assets/importer-library-links.png';
import importerOptionsImage from '@tutorial/src/assets/importer-options.png';
import { OpenConsoleInstructions } from '@tutorial/src/components/ConsoleScript';
import { CopyableText } from '@tutorial/src/components/CopyableText';
import { Screenshot } from '@tutorial/src/components/Screenshot';
import { ConversionPlace, FigmaExportMethod } from '@tutorial/src/components/tutorial/model';
import { importerDockerCommand, importerLocalUrl, importerPlaceholderLink, importerUrl, supportEmail } from '@tutorial/src/config/tutorial';
import { exportFigmaFilesScript } from '@tutorial/src/console-scripts';

export interface FigmaTransferStepProps {
  exportMethod: FigmaExportMethod | null;
  onExportMethodChange: (exportMethod: FigmaExportMethod) => void;
  conversionPlace: ConversionPlace;
  onConversionPlaceChange: (conversionPlace: ConversionPlace) => void;
}

export function FigmaTransferStep({ exportMethod, onExportMethodChange, conversionPlace, onConversionPlaceChange }: FigmaTransferStepProps) {
  return (
    <>
      <p>
        Vous allez enregistrer vos fichiers Figma sur votre ordinateur, les convertir avec l’outil en ligne de Penpot, puis les importer dans votre
        équipe.
      </p>

      <h2 className={fr.cx('fr-h4', 'fr-mt-4w')}>1. Enregistrer vos fichiers Figma</h2>
      <p>
        Si vos maquettes utilisent des bibliothèques, enregistrez aussi les fichiers de ces bibliothèques, et ainsi de suite si elles en utilisent
        d’autres. Seule exception : le DSFR, si vous l’avez déjà installé aux étapes précédentes.
      </p>
      <p>
        Par exemple, si vos maquettes « Mon site » utilisent votre bibliothèque « Mes composants », qui utilise elle-même le DSFR, enregistrez{' '}
        <strong>les deux fichiers</strong> : les maquettes « Mon site » et la bibliothèque « Mes composants ».
      </p>
      <RadioButtons
        legend="Combien de fichiers avez-vous à transférer ?"
        name="figma-export-method"
        options={[
          {
            label: 'Quelques fichiers',
            hintText: 'Je les enregistre un par un depuis Figma, c’est le plus simple.',
            illustration: <span className={fr.cx('fr-icon-file-line', 'fr-icon--lg')} aria-hidden="true" />,
            nativeInputProps: { value: 'manual', checked: exportMethod === 'manual', onChange: () => onExportMethodChange('manual') },
          },
          {
            label: 'Beaucoup de fichiers',
            hintText: 'Un script à coller dans le navigateur les enregistre tous à ma place.',
            illustration: <span className={fr.cx('fr-icon-folder-2-line', 'fr-icon--lg')} aria-hidden="true" />,
            nativeInputProps: { value: 'script', checked: exportMethod === 'script', onChange: () => onExportMethodChange('script') },
          },
        ]}
      />

      {exportMethod === 'manual' && <ManualExport />}
      {exportMethod === 'script' && <ScriptExport />}

      {/* The rest only makes sense with the files at hand */}
      {exportMethod && (
        <>
          <h2 className={fr.cx('fr-h4', 'fr-mt-4w')}>2. Les convertir pour Penpot</h2>
          <RadioButtons
            legend="Où convertir vos fichiers ?"
            name="conversion-place"
            options={[
              {
                label: 'Avec l’outil en ligne de Penpot',
                hintText: 'Le plus simple. Vos fichiers passent par les serveurs de Penpot, une entreprise espagnole, le temps de la conversion.',
                illustration: <span className={fr.cx('fr-icon-cloud-line', 'fr-icon--lg')} aria-hidden="true" />,
                nativeInputProps: { value: 'online', checked: conversionPlace === 'online', onChange: () => onConversionPlaceChange('online') },
              },
              {
                label: 'Sur un ordinateur de mon organisation',
                hintText: 'Pour les maquettes confidentielles, avec l’aide d’une personne technique.',
                illustration: <span className={fr.cx('fr-icon-lock-line', 'fr-icon--lg')} aria-hidden="true" />,
                nativeInputProps: { value: 'local', checked: conversionPlace === 'local', onChange: () => onConversionPlaceChange('local') },
              },
            ]}
          />
          {conversionPlace === 'local' && <LocalImporter />}
          <ol>
            <li>
              {conversionPlace === 'local'
                ? 'Sur l’ordinateur où il est lancé, ouvrez l’outil de conversion, en anglais :'
                : 'Ouvrez l’outil de conversion de Penpot, en anglais :'}
              <div className={fr.cx('fr-mt-2w', 'fr-mb-3w')}>
                <Button
                  iconId="fr-icon-external-link-line"
                  iconPosition="right"
                  linkProps={{ href: conversionPlace === 'local' ? importerLocalUrl : importerUrl, target: '_blank', rel: 'noopener noreferrer' }}
                >
                  Ouvrir l’outil de conversion
                </Button>
              </div>
            </li>
            <li>
              Déposez-y <strong>tous vos fichiers</strong> <code>.fig</code> <strong>en même temps</strong>, pour qu’ils restent reliés entre eux,
              puis cliquez sur <strong>Continue</strong>.
            </li>
            <li>
              En bas de la page, <strong>cochez les trois cases</strong>, mais ne cliquez pas sur <strong>Convert</strong> : les liens de vos
              maquettes vers le DSFR seraient perdus.
            </li>
            <li>
              En face du premier fichier de la liste, cliquez sur <strong>Split &amp; libraries…</strong>
              <Screenshot
                src={importerOptionsImage}
                alt="Outil de conversion de Penpot : en face du fichier, le bouton « Split & libraries… » est entouré ; en dessous, les cases « Export as shared library », « Allow small design changes » et « Download only » sont cochées et entourées."
                maxWidth={720}
                copyright="Penpot"
                caption={
                  <>
                    Les trois cases à cocher, puis le bouton <strong>Split &amp; libraries…</strong>
                  </>
                }
                bordered
              />
            </li>
            <li>
              Copiez ce lien :
              <CopyableText label="Copier le lien" text={importerPlaceholderLink} />
              Dans <strong>External libraries</strong>, pour <strong>chaque bibliothèque listée</strong>, choisissez{' '}
              <strong>Link to a Penpot file</strong> et collez-y toujours ce même lien. S’il n’y a pas de bibliothèque listée, passez à la suite.
              <Screenshot
                src={importerLibraryLinksImage}
                alt="Section « External libraries » de l’outil de conversion : pour chaque bibliothèque, le choix « Link to a Penpot file » est sélectionné et le même lien est collé dans le champ « Penpot file URL »."
                maxWidth={720}
                copyright="Penpot"
                caption="Le même lien pour toutes les bibliothèques"
                bordered
              />
              <p className={fr.cx('fr-text--sm', 'fr-mt-2w')}>
                Ce lien sert seulement à ce que l’outil garde vos composants au lieu de les détacher. L’étape suivante retrouve ensuite le bon fichier
                du DSFR pour chacun : composants, icônes ou pictogrammes. Les bibliothèques ont des noms peu clairs, et certaines ne vous diront rien
                (Figma en ajoute par défaut) : si vous avez déposé tous vos fichiers, inutile de les identifier.
              </p>
            </li>
            <li>
              Tout en bas de <strong>cette même page</strong>, cliquez sur <strong>Convert</strong>, patientez, puis enregistrez le résultat avec{' '}
              <strong>Download</strong>. S’il y en a plusieurs, gardez leur ordre pour l’import.
              <Screenshot
                src={importerDownloadImage}
                alt="Outil de conversion une fois terminé : le message « Your file is ready » et le fichier .penpot, avec son bouton « Download » entouré."
                maxWidth={720}
                copyright="Penpot"
                caption={
                  <>
                    La conversion est terminée : <strong>Download</strong> enregistre le fichier à importer
                  </>
                }
                bordered
              />
            </li>
            <li>
              Si la liste contenait d’autres fichiers, revenez-y avec <strong>Back to files</strong> et recommencez à partir de{' '}
              <strong>Split &amp; libraries…</strong> pour chacun.
            </li>
          </ol>

          <h2 className={fr.cx('fr-h4', 'fr-mt-4w')}>3. Les importer dans Penpot</h2>
          <p>
            Comme pour les fichiers du DSFR, importez les fichiers <code>.penpot</code> obtenus dans le projet de votre choix, dans la même équipe que
            vos bibliothèques DSFR.
          </p>
          <p className={fr.cx('fr-text--sm')} style={{ color: fr.colors.decisions.text.mention.grey.default }}>
            Les fichiers très volumineux peuvent prendre plusieurs minutes à convertir. En cas de blocage,{' '}
            <a href={`mailto:${supportEmail}`}>contactez-nous</a>.
          </p>
        </>
      )}
    </>
  );
}

// For confidential mockups: the same tool, run with Docker so the files never leave the organization
function LocalImporter() {
  return (
    <div className={fr.cx('fr-mb-4w')}>
      <p>
        Le plus simple est de voir ça avec <strong>une personne technique de votre organisation</strong> : envoyez-lui vos fichiers <code>.fig</code>{' '}
        et cette page, et restez avec elle pendant la conversion si besoin. Rien à installer à part Docker, et aucun fichier ne sort de son
        ordinateur.
      </p>
      <p>
        Sur un ordinateur puissant, avec <strong>Docker</strong>, elle lance cette commande :
      </p>
      <CopyableText label="Copier la commande" text={importerDockerCommand} />
      <p>
        Toujours sur cet ordinateur, l’outil s’ouvre ensuite à l’adresse <code>{importerLocalUrl}</code>, avec le bouton{' '}
        <strong>Ouvrir l’outil de conversion</strong> ci-dessous.
      </p>
      <p className={fr.cx('fr-text--sm')}>
        Laissez au moins 8 Go de mémoire à Docker : les gros fichiers en ont besoin. Arrêtez l’outil avec <kbd>Ctrl</kbd> + <kbd>C</kbd> une fois
        terminé. Une question ? Écrivez-nous : <a href={`mailto:${supportEmail}`}>{supportEmail}</a>. Nous étudions la possibilité de proposer cet
        outil sur les serveurs de l’État, pour éviter cette étape.
      </p>
    </div>
  );
}

function ManualExport() {
  return (
    <>
      <p>Pour chaque fichier à transférer :</p>
      {/* Wrapped so the counters of the lists do not mix */}
      <div>
        <ol>
          <li>Ouvrez-le dans Figma.</li>
          <li>
            En haut à gauche, cliquez sur l’icône de Figma, puis <strong>Fichier</strong> et <strong>Enregistrer une copie locale</strong>.
          </li>
          <li>
            Patientez jusqu’au téléchargement du fichier <code>.fig</code>.
          </li>
        </ol>
      </div>
      <Screenshot
        src={figmaSaveLocalCopyImage}
        alt="Menu de Figma ouvert depuis son icône : l’entrée « Fichier » est dépliée, et « Enregistrer une copie locale » est sélectionnée."
        maxWidth={560}
        copyright="Figma"
        caption={
          <>
            Le menu <strong>Fichier</strong>, puis <strong>Enregistrer une copie locale</strong>
          </>
        }
      />
    </>
  );
}

function ScriptExport() {
  return (
    <>
      <p>
        Figma ne permet pas d’enregistrer plusieurs fichiers à la fois : ce script ouvre chacun d’eux en arrière-plan et l’enregistre. Utilisez de
        préférence <strong>Chrome</strong> ou <strong>Edge</strong>, où il peut ranger les fichiers comme dans vos dossiers Figma.
      </p>
      <div>
        <ol>
          <li>
            Dans votre navigateur (pas dans l’application Figma), ouvrez{' '}
            <a href="https://www.figma.com/files" target="_blank" rel="noopener noreferrer">
              vos fichiers Figma
            </a>{' '}
            et affichez l’équipe ou le dossier qui contient vos maquettes.
          </li>
          <OpenConsoleInstructions script={exportFigmaFilesScript} site="figma" />
          <li>
            Un panneau s’affiche sur la page Figma : dépliez vos dossiers avec les flèches, cochez ceux à transférer, ou seulement certains de leurs
            fichiers, puis cliquez sur <strong>Exporter</strong>.
          </li>
          <li>
            Choisissez le dossier de votre ordinateur où les enregistrer, et acceptez que le site y modifie des fichiers. Si votre navigateur ne le
            propose pas, les fichiers arrivent dans vos téléchargements : acceptez d’en télécharger plusieurs.
          </li>
          <li>Gardez l’onglet ouvert jusqu’à la fin : comptez au moins 10 secondes par fichier.</li>
        </ol>
      </div>
    </>
  );
}
