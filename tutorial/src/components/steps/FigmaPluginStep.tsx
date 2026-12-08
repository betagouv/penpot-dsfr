import { fr } from '@codegouvfr/react-dsfr';
import { Accordion } from '@codegouvfr/react-dsfr/Accordion';
import { Alert } from '@codegouvfr/react-dsfr/Alert';
import { Button } from '@codegouvfr/react-dsfr/Button';
import { useRef, useState } from 'react';

import figmaPluginExportDoneImage from '@tutorial/src/assets/figma-plugin-export-done.png';
import figmaPluginLibrariesImage from '@tutorial/src/assets/figma-plugin-libraries.png';
import { Screenshot } from '@tutorial/src/components/Screenshot';
import { figmaPluginSourceUrl, figmaPluginUrl, supportEmail } from '@tutorial/src/config/tutorial';

export function FigmaPluginStep() {
  // Rare case kept collapsed, opened by the link of the export instructions
  const [areOtherLibrariesExpanded, setAreOtherLibrariesExpanded] = useState(false);
  const otherLibrariesRef = useRef<HTMLDivElement>(null);

  return (
    <>
      <p>
        Le plugin Figma{' '}
        <a href={figmaPluginUrl} target="_blank" rel="noopener noreferrer">
          Penpot Exporter
        </a>{' '}
        transforme vos maquettes en fichier Penpot. Les composants du DSFR qu’elles utilisent seront ensuite reliés aux bibliothèques DSFR de votre
        équipe à l’étape suivante.
      </p>
      <p className={fr.cx('fr-text--sm')}>
        Ce plugin, publié par Penpot en{' '}
        <a href={figmaPluginSourceUrl} target="_blank" rel="noopener noreferrer">
          open source
        </a>
        , convertit vos maquettes sur votre poste : vous importez ensuite vous-même le fichier obtenu dans Penpot.
      </p>

      <h2 className={fr.cx('fr-h4', 'fr-mt-4w')}>1. Exporter avec le plugin Penpot Exporter</h2>
      <p>
        Le bouton ci-dessous ouvre la page du plugin dans Figma : cliquez sur <strong>Open in…</strong> et choisissez votre fichier de maquettes
        (celui de votre service, pas un fichier du DSFR). Depuis le fichier, vous le retrouverez ensuite avec le bouton <strong>Actions</strong> de la
        barre d’outils, onglet <strong>Plugins & widgets</strong>.
      </p>
      <Button
        iconId="fr-icon-external-link-line"
        iconPosition="right"
        priority="secondary"
        className={fr.cx('fr-mb-3w')}
        linkProps={{ href: figmaPluginUrl, target: '_blank', rel: 'noopener noreferrer' }}
      >
        Ouvrir le plugin Penpot Exporter
      </Button>
      {/* Wrapped so the counter numbering this list stays in this div: in its scope, the list of the accordion below would be numbered "4.1" */}
      <div>
        <ol>
          <li>
            Dans la section <strong>External Libraries</strong>, le plugin liste les bibliothèques utilisées par vos maquettes, chacune avec un champ
            pour son adresse dans Penpot.
          </li>
          <li>
            <strong>Laissez vides les champs des bibliothèques du DSFR</strong> : l’étape suivante relie vos maquettes au DSFR, quelle que soit la
            copie ou la version du DSFR utilisée dans Figma.
          </li>
          <li>
            Pour vos autres bibliothèques (composants maison…), collez dans le plugin le lien de leur fichier une fois transféré dans Penpot : voir{' '}
            <a
              href="#autres-bibliotheques"
              onClick={(event) => {
                event.preventDefault();
                setAreOtherLibrariesExpanded(true);
                otherLibrariesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            >
              plus bas
            </a>
            .
          </li>
          <li>
            Lancez l’export avec <strong>Start Export</strong>, puis enregistrez le fichier <code>.penpot</code> obtenu avec{' '}
            <strong>Download File</strong>. Le plugin peut signaler la police Marianne : elle est déjà ajoutée à votre équipe, il n’y a rien à faire.
          </li>
        </ol>
      </div>

      <Screenshot
        src={figmaPluginLibrariesImage}
        alt="Fenêtre du plugin Penpot Exporter dans Figma : la section External Libraries liste les bibliothèques du fichier, chacune avec un champ où coller son adresse Penpot."
        maxWidth={560}
        copyright="Penpot Exporter"
        caption={
          <>
            La section <strong>External Libraries</strong> du plugin : les champs des bibliothèques DSFR peuvent rester vides.
          </>
        }
      />

      <Screenshot
        src={figmaPluginExportDoneImage}
        alt="Fenêtre du plugin Penpot Exporter une fois l’export terminé : nom et taille du fichier .penpot, police Marianne détectée, et bouton Download File pour l’enregistrer."
        maxWidth={290}
        copyright="Penpot Exporter"
        caption={
          <>
            Une fois l’export terminé, le bouton <strong>Download File</strong> enregistre le fichier à importer dans Penpot.
          </>
        }
      />

      <h2 className={fr.cx('fr-h4', 'fr-mt-4w')}>2. Importer le résultat dans Penpot, sans l’ouvrir</h2>
      <p>
        Comme pour les fichiers DSFR, importez le fichier <code>.penpot</code> obtenu dans le projet de votre choix, dans la même équipe que vos
        bibliothèques DSFR.
      </p>
      <Alert
        severity="warning"
        className={fr.cx('fr-mb-4w')}
        title="N’ouvrez pas encore ce fichier"
        description="Passez directement à l’étape suivante : à la première ouverture, Penpot détache définitivement les composants DSFR qui ne sont pas encore reliés."
      />

      <div id="autres-bibliotheques" ref={otherLibrariesRef} style={{ scrollMarginTop: '1rem' }}>
        <Accordion
          label="Vos maquettes utilisent aussi d’autres bibliothèques Figma ?"
          className={fr.cx('fr-mb-3w')}
          expanded={areOtherLibrariesExpanded}
          onExpandedChange={(expanded) => setAreOtherLibrariesExpanded(expanded)}
        >
          <p>
            Vos propres bibliothèques (composants maison, fichiers d’une autre équipe…) doivent déjà être dans Penpot pour que le lien soit conservé.
            Transférez donc vos fichiers en commençant par ceux dont les autres dépendent :
          </p>
          <ol>
            <li>
              Transférez d’abord ceux qui n’utilisent que le DSFR : exportez-les et importez-les comme ci-dessus, puis reliez-les au DSFR comme
              expliqué à l’étape « Relier vos maquettes au DSFR », avant de les ouvrir.
            </li>
            <li>
              Partagez-les : clic droit dans le tableau de bord, <strong>Ajouter comme bibliothèque partagée</strong>.
            </li>
            <li>
              Pour les fichiers qui les utilisent, collez dans le plugin le lien Penpot de ces bibliothèques (l’adresse affichée par le navigateur
              quand le fichier est ouvert dans Penpot), et ainsi de suite jusqu’à vos maquettes.
            </li>
          </ol>
        </Accordion>
      </div>

      <p className={fr.cx('fr-text--sm')} style={{ color: fr.colors.decisions.text.mention.grey.default }}>
        Les fichiers très volumineux peuvent prendre du temps à exporter : préférez l’application Figma pour ordinateur, ou demandez l’aide d’une
        personne disposant d’un poste plus puissant. En cas de blocage, <a href={`mailto:${supportEmail}`}>contactez-nous</a>.
      </p>
    </>
  );
}
