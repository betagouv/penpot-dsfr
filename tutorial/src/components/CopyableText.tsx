import { fr } from '@codegouvfr/react-dsfr';
import { Button } from '@codegouvfr/react-dsfr/Button';
import { useEffect, useState } from 'react';

export interface CopyableTextProps {
  label: string;
  text: string;
}

// Short text to paste elsewhere, displayed so it can be selected by hand when the clipboard is refused (iframe without the permission…)
export function CopyableText({ label, text }: CopyableTextProps) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopyState('copied');
    } catch {
      setCopyState('failed');
    }
  };

  // The confirmation is only a short feedback next to the button
  useEffect(() => {
    if (copyState !== 'copied') return;
    const timeout = setTimeout(() => setCopyState('idle'), 4000);
    return () => clearTimeout(timeout);
  }, [copyState]);

  return (
    <div className={fr.cx('fr-my-2w')}>
      {/* Same grey box as the script listings, the DSFR has no style for code */}
      <code
        style={{
          display: 'block',
          overflowWrap: 'anywhere',
          userSelect: 'all',
          marginBottom: '0.5rem',
          padding: '0.75rem 1rem',
          background: fr.colors.decisions.background.alt.grey.default,
        }}
      >
        {text}
      </code>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem 1rem' }}>
        <Button iconId="fr-icon-clipboard-line" priority="secondary" size="small" onClick={copy}>
          {label}
        </Button>
        {/* Always rendered so screen readers announce its changes */}
        <span role="status" className={fr.cx('fr-text--sm', 'fr-mb-0')}>
          {copyState === 'copied' && <span style={{ color: fr.colors.decisions.text.default.success.default }}>Copié</span>}
          {copyState === 'failed' && 'La copie automatique n’est pas disponible : sélectionnez le texte ci-dessus et copiez-le.'}
        </span>
      </div>
    </div>
  );
}
