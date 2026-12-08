---
id: penpot
title: Concevoir avec Penpot
shortTitle: Penpot
description: Installer et utiliser les bibliothèques du Système de Design de l’État dans Penpot, l’outil de conception libre et open source.
shortDescription: Utiliser le DSFR dans l’outil de conception libre Penpot.
keywords: penpot, figma, maquette, conception, bibliothèque, open source, souveraineté, DSFR, design
cover: ./_asset/files_preview.png
excerpt: Le DSFR est disponible pour Penpot. Un parcours interactif vous guide pour l’installer dans votre équipe et y transférer vos maquettes existantes.
summary: Penpot est un outil de conception d’interfaces libre, open source et auto-hébergeable. Pour y utiliser le DSFR, ses bibliothèques Figma (Fondamentaux, Composants, Pictogrammes, Modèles et Bêta) sont converties automatiquement pour Penpot. Un parcours interactif guide leur installation et le transfert de maquettes existantes depuis Figma. Cette page présente aussi les limites connues de cette expérimentation.
order: 10
---

# Concevoir avec Penpot

[Penpot](https://penpot.app/) est un outil de conception d’interfaces libre et open source, alternative à Figma. Les bibliothèques Figma du DSFR (couleurs, typographies, composants…) sont recréées pour Penpot à chaque nouvelle version du DSFR : vous pouvez donc concevoir vos maquettes avec le DSFR dans Penpot, comme dans Figma.

Penpot étant open source et auto-hébergeable, l’administration peut garder la maîtrise de son outil de conception et de ses maquettes.

Un parcours interactif vous guide pour installer le DSFR dans votre équipe Penpot, puis, si vous en avez, pour y transférer vos maquettes Figma. Comptez une demi-heure, davantage avec des maquettes à transférer. Une seule personne l’installe pour toute l’équipe : si le DSFR est déjà installé dans la vôtre, demandez simplement à y être invité.

::dsfr-doc-iframe-modal[Lancer le parcours d’installation]{src="https://betagouv.github.io/penpot-dsfr/" title="Installer le DSFR sur Penpot"}

![Aperçu des fichiers du DSFR dans Penpot](./_asset/files_preview.png)

## Penpot en quelques mots

Penpot est proche de Figma dans son usage : pages, calques, composants et variantes, bibliothèques partagées, prototypes interactifs et commentaires.

- **Libre et open source** : son code est publié sous licence [MPL 2.0](https://github.com/penpot/penpot), développé par l’entreprise Kaleidos et une communauté de contributeurs.
- **Dans le navigateur** : aucune installation n’est nécessaire sur votre poste, et plusieurs personnes peuvent travailler en même temps sur un fichier.
- **Une instance interministérielle** : le Service d’information du Gouvernement (SIG) propose [une instance Penpot](https://penpot.systeme-de-design.gouv.fr/) à toutes les administrations. Penpot peut aussi être [hébergé](https://help.penpot.app/technical-guide/getting-started/) sur les serveurs de votre administration, pour des maquettes sensibles.

## Limites connues

Penpot est moins performant que Figma sur les très gros fichiers. Pour rester utilisables, les fichiers convertis ont été allégés :

- **Le fichier _Composants_ ne contient pas les planches d’exemples** présentant chaque composant en contexte (desktop et mobile, thèmes clair et sombre) : elles représentaient la moitié du fichier. Tous les composants sont bien présents, en thème clair comme en thème sombre.
- **Certaines propriétés de composants ne sont pas disponibles** : dans Penpot, on ne peut pas encore afficher ou masquer un élément d’un composant (une icône par exemple), ni modifier son texte depuis le panneau de droite. Le texte se modifie directement dans la maquette.
- **Les textes trop longs ne sont pas tronqués** : Penpot ne sait pas encore les raccourcir avec des points de suspension.

Pour découvrir le DSFR en détail, consultez la documentation des composants sur ce site ou [les fichiers Figma du DSFR](https://www.figma.com/@gouvfr), consultables sans abonnement.

## Questions fréquentes

:::fr-accordion[Pourquoi Penpot est-il parfois lent ?]{id='accordion-penpot-slow'}

Activez le nouveau moteur de rendu (**Votre compte**, **Configuration**, **Rendu WebGL**), préférez Chrome ou Edge s’ils sont installés sur votre poste, et utilisez les fichiers du DSFR comme bibliothèques plutôt que de les ouvrir.

:::

:::fr-accordion[Les composants sont-ils nommés comme dans le code ?]{id='accordion-penpot-names'}

Les composants reprennent les noms des fichiers Figma, en français : « En-tête » (_Header_), « Pied de page » (_Footer_), « Bouton »…

:::

:::fr-accordion[Le DSFR est déjà installé dans mon équipe, comment l’utiliser ?]{id='accordion-penpot-use'}

Dans votre fichier, ouvrez l’onglet **Ressources** et cliquez sur **Ajouter une bibliothèque** (ou **Gérer la bibliothèque** si le fichier contient déjà des éléments). Dans l’onglet **Bibliothèques** de la fenêtre, les fichiers du DSFR importés dans votre équipe sont déjà listés sous **Bibliothèques partagées** : cliquez sur **+** en face de _Composants_, _Fondamentaux_ et _Pictogrammes_. À refaire pour chaque nouveau fichier.

Le parcours interactif détaille cette étape et les bonnes pratiques : la liste de ses étapes permet d’y accéder directement.

:::

:::fr-accordion[Comment mettre à jour le DSFR dans mon espace ?]{id='accordion-penpot-update'}

Ce n’est pas encore simple. Installer une nouvelle version dans un nouveau projet (par exemple `DSFR v1.16`) fonctionne, mais Penpot ne permet pas encore de remplacer facilement une bibliothèque par une autre dans des fichiers existants. Cette étape reste à éprouver et sera documentée au fil des évolutions de Penpot.

:::

:::fr-accordion[À qui signaler un problème ?]{id='accordion-penpot-support'}

Cette conversion est une expérimentation portée par [beta.gouv.fr](https://beta.gouv.fr/). Écrivez à [penpot-dsfr@beta.gouv.fr](mailto:penpot-dsfr@beta.gouv.fr) ou ouvrez un ticket sur [le dépôt penpot-dsfr](https://github.com/betagouv/penpot-dsfr/issues).

:::
