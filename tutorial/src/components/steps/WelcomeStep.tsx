import { fr } from '@codegouvfr/react-dsfr';
import { Button } from '@codegouvfr/react-dsfr/Button';
import { CallOut } from '@codegouvfr/react-dsfr/CallOut';
import { Checkbox } from '@codegouvfr/react-dsfr/Checkbox';
import { ChangeEvent } from 'react';

import { SituationFields } from '@tutorial/src/components/SituationFields';
import { Release, getDsfrVersion } from '@tutorial/src/config/release';
import { penpotSaasUrl, penpotSigUrl, penpotUrl } from '@tutorial/src/config/tutorial';

export interface WelcomeStepProps {
  release: Release;
  hasFigmaFiles: boolean | null;
  onHasFigmaFilesChange: (hasFigmaFiles: boolean) => void;
  dsfrVersion: string | null;
  onDsfrVersionChange: (dsfrVersion: string) => void;
  checkedPrerequisites: string[];
  onCheckedPrerequisitesChange: (checkedPrerequisites: string[]) => void;
}

export function WelcomeStep({
  release,
  hasFigmaFiles,
  onHasFigmaFilesChange,
  dsfrVersion,
  onDsfrVersionChange,
  checkedPrerequisites,
  onCheckedPrerequisitesChange,
}: WelcomeStepProps) {
  const latestDsfrVersion = getDsfrVersion(release);
  const checkboxProps = (id: string) => ({
    name: 'before-starting',
    value: id,
    checked: checkedPrerequisites.includes(id),
    onChange: (event: ChangeEvent<HTMLInputElement>) =>
      onCheckedPrerequisitesChange(
        event.target.checked ? [...checkedPrerequisites, id] : checkedPrerequisites.filter((checkedId) => checkedId !== id)
      ),
  });

  return (
    <>
      <p>
        Ce parcours installe les bibliothèques du Système de Design de l’État (DSFR) dans votre équipe{' '}
        <a href={penpotUrl} target="_blank" rel="noopener noreferrer">
          Penpot
        </a>
        , l’outil de conception libre alternatif à Figma : les pictogrammes, les fondamentaux (couleurs, typographies, icônes…) et les composants,
        puis, si vous le souhaitez, des exemples de pages. Comptez une demi-heure, davantage si vous transférez des maquettes Figma.
      </p>
      <p>
        Il s’adresse à la personne qui installe le DSFR pour son équipe, une seule fois : l’équipe est l’espace Penpot que partagent les membres de
        votre service. Votre équipe utilise déjà le DSFR dans Penpot ? Demandez à y être invité, il n’y a rien à installer.
      </p>

      {/* Testers skipped this choice when it was a list among others, and installed the DSFR on another instance */}
      <CallOut
        title="D’abord : sur quelle instance Penpot travaillez-vous ?"
        iconId="fr-icon-arrow-right-line"
        titleAs="h2"
        bodyAs="div"
        colorVariant="blue-ecume"
        classes={{ text: fr.cx('fr-text--md') }}
      >
        <p>
          Le DSFR s’installe dans l’instance et l’équipe où vous concevrez vos maquettes. Par défaut, utilisez{' '}
          <strong>l’instance interministérielle</strong>, proposée par le Service d’information du Gouvernement (SIG) qui gère le DSFR.
        </p>
        <Button
          iconId="fr-icon-external-link-line"
          iconPosition="right"
          linkProps={{ href: penpotSigUrl, target: '_blank', rel: 'noopener noreferrer' }}
        >
          Ouvrir l’instance interministérielle
        </Button>
        <ul className={fr.cx('fr-mt-2w', 'fr-mb-0', 'fr-text--sm')}>
          <li>Votre administration a sa propre instance ? Utilisez-la en priorité.</li>
          <li>
            L’instance publique{' '}
            <a href={penpotSaasUrl} target="_blank" rel="noopener noreferrer">
              design.penpot.app
            </a>{' '}
            n’est pas destinée aux maquettes de l’administration.
          </li>
        </ul>
      </CallOut>

      {/* A checklist to tick for oneself, not required to go on: the tutorial cannot check any of it */}
      <Checkbox
        legend="Avant de commencer"
        classes={{ root: fr.cx('fr-mt-4w'), legend: fr.cx('fr-h4', 'fr-mb-2w') }}
        options={[
          {
            label: 'Connectez-vous à l’instance choisie, en créant votre compte si vous n’en avez pas encore.',
            nativeInputProps: checkboxProps('account'),
          },
          {
            label: (
              <span>
                Ouvrez l’équipe dans laquelle vous concevrez vos maquettes. Évitez l’espace <strong>Projets personnels</strong>, qui n’est qu’à vous
                et ne peut pas être partagé : si l’équipe de votre service n’existe pas encore, créez-la avec <strong>Créer une équipe</strong> dans
                le menu des équipes en haut à gauche, et invitez-y vos collègues.
              </span>
            ),
            nativeInputProps: checkboxProps('team'),
          },
          {
            label: 'Gardez cette page ouverte à côté de Penpot pendant l’installation, pour suivre les étapes au fur et à mesure.',
            nativeInputProps: checkboxProps('page'),
          },
        ]}
      />

      <h2 className={fr.cx('fr-h4', 'fr-mt-2w')}>Votre situation</h2>
      <SituationFields
        latestDsfrVersion={latestDsfrVersion}
        hasFigmaFiles={hasFigmaFiles}
        onHasFigmaFilesChange={onHasFigmaFilesChange}
        dsfrVersion={dsfrVersion}
        onDsfrVersionChange={onDsfrVersionChange}
      />
    </>
  );
}
