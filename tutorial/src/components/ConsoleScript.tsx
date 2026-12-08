import { fr } from '@codegouvfr/react-dsfr';
import { Accordion } from '@codegouvfr/react-dsfr/Accordion';
import { Button } from '@codegouvfr/react-dsfr/Button';
import { useEffect, useRef, useState } from 'react';

import consoleAllowPastingImage from '@tutorial/src/assets/console-allow-pasting.png';
import consolePasteImage from '@tutorial/src/assets/console-paste.png';
import consolePastedScriptImage from '@tutorial/src/assets/console-pasted-script.png';
import { Screenshot } from '@tutorial/src/components/Screenshot';

export interface ConsoleScriptProps {
  // Source code of the script to paste into the browser console
  script: string;
  // Where the script runs
  site?: ConsoleScriptSite;
}

export type ConsoleScriptSite = 'penpot' | 'figma';

// Copy button and readable source of a script the user pastes into the browser console
export function ConsoleScript({ script, site = 'penpot' }: ConsoleScriptProps) {
  const codeRef = useRef<HTMLPreElement>(null);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  // Incremented on each successful copy, so a new click shows the confirmation for the full duration again
  const [copyCount, setCopyCount] = useState(0);
  const [isCodeExpanded, setIsCodeExpanded] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(script);
      setCopyState('copied');
      setCopyCount((count) => count + 1);
    } catch {
      // The clipboard can be refused (iframe without the permission, old browser): the code is shown and selected to be copied by hand
      setCopyState('failed');
      setIsCodeExpanded(true);
    }
  };

  // The confirmation is only a short feedback next to the button
  useEffect(() => {
    if (copyState !== 'copied') return;
    const timeout = setTimeout(() => setCopyState('idle'), 4000);
    return () => clearTimeout(timeout);
  }, [copyState, copyCount]);

  useEffect(() => {
    const selection = window.getSelection();
    if (copyState === 'failed' && isCodeExpanded && codeRef.current && selection) {
      selection.selectAllChildren(codeRef.current);
    }
  }, [copyState, isCodeExpanded]);

  return (
    <>
      <div className={fr.cx('fr-my-2w')} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem 1rem' }}>
        <Button iconId="fr-icon-clipboard-line" priority="secondary" onClick={copy}>
          Copier le script
        </Button>
        {/* Always rendered so screen readers announce its changes */}
        <span role="status" className={fr.cx('fr-text--sm', 'fr-mb-0')}>
          {copyState === 'copied' && (
            <span style={{ color: fr.colors.decisions.text.default.success.default }}>
              <span className={fr.cx('fr-icon-check-line', 'fr-icon--sm', 'fr-mr-1v')} aria-hidden="true" />
              Script copié, collez-le dans la console
            </span>
          )}
          {copyState === 'failed' &&
            'La copie automatique n’est pas disponible : le script est sélectionné ci-dessous, copiez-le avec Ctrl + C (Cmd + C sous macOS).'}
        </span>
      </div>

      <Accordion
        label="Voir le script"
        className={fr.cx('fr-mb-2w')}
        expanded={isCodeExpanded}
        onExpandedChange={(expanded) => setIsCodeExpanded(expanded)}
      >
        <p className={fr.cx('fr-text--sm')}>
          Coller du code dans la console donne accès à votre compte : ne le faites qu’avec un code de confiance. Celui-ci n’échange qu’avec{' '}
          {site === 'figma' ? 'Figma' : 'votre instance Penpot'}, et vous pouvez le relire ci-dessous.
        </p>
        <pre
          ref={codeRef}
          style={{
            maxHeight: '24rem',
            overflow: 'auto',
            padding: '1rem',
            fontSize: '0.75rem',
            background: fr.colors.decisions.background.alt.grey.default,
          }}
        >
          <code>{script}</code>
        </pre>
      </Accordion>
    </>
  );
}

export interface OpenConsoleInstructionsProps extends ConsoleScriptProps {
  // The browser asks once to allow pasting into its console: steps after a first script skip it
  pastingAlreadyAllowed?: boolean;
}

// Shared instructions to open the console and paste a script, its copy button in the step that uses it. The screenshots
// are taken with Firefox, the prompt and the warning of Chrome and Edge being at the same place
export function OpenConsoleInstructions({ script, site = 'penpot', pastingAlreadyAllowed = false }: OpenConsoleInstructionsProps) {
  return (
    <>
      <li>
        Dans l’onglet {site === 'figma' ? 'Figma' : 'Penpot'} (pas celui de ce tutoriel), ouvrez la console du navigateur : <kbd>F12</kbd> puis
        l’onglet <strong>Console</strong>. Sous macOS, utilisez <kbd style={{ whiteSpace: 'nowrap' }}>Cmd + Option + J</kbd> avec les navigateurs
        Chrome et Edge, ou <kbd style={{ whiteSpace: 'nowrap' }}>Cmd + Option + K</kbd> avec Firefox.
      </li>
      <li>
        Copiez le script avec le bouton ci-dessous. Dans la console, videz les messages déjà affichés avec le bouton en haut à gauche (une corbeille
        dans Firefox, un cercle barré dans Chrome et Edge), puis cliquez sur la ligne qui commence par <code>»</code> ou <code>&gt;</code> et collez-y
        le script.
        <ConsoleScript script={script} site={site} />
        <Screenshot
          src={consolePasteImage}
          alt="Console de Firefox : le bouton corbeille en haut à gauche est entouré avec la mention « 1. Videz la console », et la dernière ligne, qui commence par », avec la mention « 2. Cliquez ici, puis collez le script »."
          maxWidth={720}
          copyright="Mozilla Firefox"
          caption="Vider la console, puis coller le script sur sa dernière ligne"
        />
        {!pastingAlreadyAllowed && (
          <>
            <p className={fr.cx('fr-mt-2w', 'fr-mb-1w')}>
              <strong>Le navigateur refuse le collage ?</strong> C’est une protection de Chrome, Edge et Firefox la première fois : tapez au clavier
              la phrase qu’il indique (<code>autoriser le collage</code> ou <code>allow pasting</code>), appuyez sur <kbd>Entrée</kbd> si elle le
              demande, puis collez à nouveau.
            </p>
            <Screenshot
              src={consoleAllowPastingImage}
              alt="Console de Firefox : le message « Attention aux fraudes » demande de saisir « autoriser le collage » ; la ligne en dessous est entourée avec la mention « Tapez « autoriser le collage » ici, puis collez à nouveau »."
              maxWidth={720}
              copyright="Mozilla Firefox"
              caption="Le message affiché par Firefox au premier collage"
            />
          </>
        )}
      </li>
      <li>
        Appuyez sur <kbd>Entrée</kbd> pour lancer le script.
        <Screenshot
          src={consolePastedScriptImage}
          alt="Console de Firefox : le script collé occupe la zone de saisie, entourée avec la mention « Script collé : appuyez sur Entrée »."
          maxWidth={720}
          copyright="Mozilla Firefox"
          caption="Le script collé, prêt à être lancé"
        />
      </li>
    </>
  );
}
