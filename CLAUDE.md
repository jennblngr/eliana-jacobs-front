# Guide du dépôt

Ce fichier donne à un agent ce qu'il doit savoir avant de modifier le dépôt. Le `README.md` présente le projet ; pour les règles de travail, c'est ce fichier qui fait référence.

## Le projet

Site vitrine de l'artiste Eliana Pliskin-Jacobs, **en production** sur `https://eliana-arts.com`. C'est le site d'une cliente : chaque PR fusionnée sur `main` est déployée aussitôt, et ce que voient les visiteurs doit rester fiable.

- Frontend seul, Node 24 (`.nvmrc`). Vue 3.5 (composants `<script setup lang="ts">`), Vite 8, Vue Router 5, Pinia, SASS, GSAP.
- Le contenu vient d'un Strapi (dépôt `eliana-jacobs-cms`), interrogé en GraphQL via Apollo sur `https://api.eliana-arts.com` (`src/utils/graphql.ts`, requêtes dans `src/requests`). Strapi 5 répond à plat : les champs d'une entrée sont directement sur l'objet, sans `data` ni `attributes`, et une entrée est identifiée par `documentId` ; les types du contenu sont dans `src/common/types.ts`. Toute évolution du contenu ou de son modèle se fait côté Strapi, pas ici.
- Le formulaire de contact envoie les messages avec EmailJS (`src/views/contact-view.vue`).

Organisation de `src/` :

- `views/` : une vue par page, routes dans `router/index.js` (accueil, à propos, contact, actualités et articles, projets par catégorie et filtre, mentions légales).
- `components/` : composants communs à la racine et dans `shared-components/`, composants propres à une page dans `<page>-components/`.
- `store/` : store Pinia (`singleTypes`, réseaux sociaux…). `common/` : constantes, enums et types partagés. `utils/` : fonctions utilitaires.
- `public/` : copié tel quel dans `dist/`, dont le `.htaccess` qui renvoie toutes les routes vers `index.html` (sans lui, recharger une page autre que l'accueil donne une 404).

Autres points à connaître :

- Langues : README et `CLAUDE.md` en français ; code, commentaires, commits, titres et descriptions de PR en anglais.
- Secrets : jamais dans le dépôt, qui est **public**. Seul `.env.example` est versionné, avec des valeurs vides ; les valeurs de build sont dans les variables GitHub et le `.env` local.
- Les variables `VITE_*` sont intégrées au JavaScript servi aux visiteurs : elles sont donc publiques. Ne jamais y mettre une vraie clé secrète (clé d'API privée, mot de passe).

## Commandes

| Commande                              | Rôle                                                                    |
| ------------------------------------- | ----------------------------------------------------------------------- |
| `npm ci`                              | Installer exactement ce que fixe `package-lock.json`                    |
| `npm run dev`                         | Lancer le site en local (`.env` requis, voir `.env.example`)            |
| `npm run build`                       | Build de production dans `dist/`                                        |
| `npm run lint` / `npm run lint:check` | ESLint avec correction automatique / sans modification (celui de la CI) |
| `npm run type-check`                  | Vérification des types avec `vue-tsc`, fichiers `.vue` compris          |

## Vérifier un changement

- Avant d'ouvrir une PR : `npm run lint`, `npm run type-check`, `npm run build`.
- Checks d'une PR : `PR title` (format du titre, voir plus bas) et `Lint, types and build` (workflow `CI/CD`, `.github/workflows/ci.yml`).
- Il n'y a **aucun test**. Des checks verts prouvent seulement que le code se compile, pas que le site s'affiche correctement :
  - changement d'interface : lancer `npm run dev` et vérifier la page concernée dans un navigateur, en largeur mobile et desktop, ainsi que les animations GSAP et les transitions de page si elles sont touchées ;
  - changement de routes : vérifier aussi l'accès direct à l'URL (rechargement de la page), qui passe par le `.htaccess` en production ;
  - en local, le site lit l'API indiquée par `VITE_API_URL` : en général celle de production, sans risque en lecture. Le formulaire de contact, lui, envoie un **vrai email** via EmailJS : avec les identifiants de production, il arrive au même destinataire que les messages du site. Ne pas le soumettre pour tester sans l'accord de la personne.
- Dire dans la description de la PR ce qui a été vérifié et ce qui ne l'a pas été.

## Déploiement

- `.github/workflows/ci.yml` : à chaque push sur `main`, relance les checks, construit `dist/` avec les variables GitHub `VITE_*`, l'envoie sur le VPS avec `rsync --delete`, puis vérifie que `https://eliana-arts.com` répond.
- Côté VPS, Apache sert `/var/www/frontend/dist`. La clé SSH de l'utilisateur `deploy` est limitée par `rrsync` à ce seul dossier et ne permet aucune autre commande. Pour GitHub, la destination `/` désigne donc ce dossier.
- Secrets et variables GitHub utilisés : `SSH_PRIVATE_KEY` et `SSH_KNOWN_HOSTS` sont des secrets de l'environnement `production`, accessible seulement depuis `main` ; `DEPLOY_HOST`, `DEPLOY_USER` et les `VITE_*` sont des variables du dépôt. Le jeton des workflows est en lecture seule par défaut : un workflow qui a besoin de plus le déclare dans `permissions`. Ajouter une variable `VITE_*` au code implique de l'ajouter aussi dans GitHub **et** dans l'étape `Build` du workflow.
- Le même VPS fait tourner le Strapi. L'accès au serveur et son administration sont décrits dans le dépôt privé `jennblngr/infra-notes`, fiche `eliana-arts/server.md` (pas ici : ce dépôt est public). Le cloner à côté de celui-ci et lire la fiche avant toute opération sur le serveur ; s'il n'est pas accessible, le demander à la personne. Toute modification faite sur le serveur se reporte dans cette fiche.
- Sur le VPS, rester en lecture seule tant que rien n'est décidé, demander l'accord avant toute modification, et ne jamais faire coller de secret dans la conversation.

## Dépendances

- Les versions sont **fixées exactement** dans `package.json` (pas de `^` ni de `~`) : installer avec `npm install --save-exact`.
- Il n'y a pas de Dependabot : les mises à jour se font à la main, une PR par sujet.
- TypeScript reste en 6.x : TypeScript 7 est le compilateur natif, sans l'API JavaScript dont `vue-tsc` et `typescript-eslint` ont besoin. Le passer en 7 quand ces deux outils le prendront en charge.
- Mise à jour majeure : lire le changelog, mettre à jour ensemble les paquets qui vont de pair (un paquet et ses `@types/…`, `vue` et `vue-tsc`, `vite` et `@vitejs/plugin-vue`), vérifier avec `npm ls <paquet>` qu'une seule version est installée, puis vérifier le site dans un navigateur comme décrit plus haut.
- `@emailjs/browser` tire `@typescript-eslint` en version 5 : `@typescript-eslint/parser` reste donc en 5.x tant que cette dépendance n'est pas mise à jour ou remplacée.
- `package-lock.json` ne se modifie jamais à la main. Après un conflit ou une fusion, le régénérer avec `npm install`, puis vérifier qu'un second `npm install --package-lock-only` ne le modifie plus.

## Commits et pull requests

Les PR sont fusionnées avec un **commit de fusion** qui prend le **titre de la PR** (seule méthode activée sur le dépôt ; la branche est supprimée après la fusion). L'historique de `main` se lit donc ainsi : un commit de fusion qui nomme la PR, suivi de ses commits de développement.

```
feature(contact): tell visitors whether their message was sent    ← commit de fusion = titre de la PR
feature(contact): show a confirmation once EmailJS accepts the message
bugfix(contact): show the error message when sending fails
```

### Format commun

Titres de PR et messages de commit suivent le même format, en anglais :

```
type(scope): description
```

- `type` : l'un des six suivants, écrit tel quel (pas `feat`, `fix`, `refacto`, `ci`…).
  - `feature` : nouvelle fonctionnalité ou évolution visible d'une fonctionnalité.
  - `bugfix` : correction d'un comportement incorrect.
  - `refactoring` : réorganisation du code sans changement de comportement.
  - `test` : ajout ou modification de tests uniquement.
  - `docs` : documentation uniquement (README, `CLAUDE.md`, commentaires).
  - `chore` : tout le reste (CI, dépendances, configuration, outillage).
- `scope` : la partie du site concernée, en minuscules avec tirets. Partir des pages et des briques du site : `home`, `about`, `contact`, `news`, `projects`, `navbar`, `footer`, `legal-notices`, `store`, `api`, `ci`, `deps`. La liste n'est pas fermée : regarder l'historique (`git log --format=%s`) avant d'en créer un nouveau. Omettre le scope seulement pour un changement vraiment transversal.
- `description` : à l'impératif, sans majuscule initiale ni point final, 72 caractères maximum pour la ligne entière.

### Titre de la PR

Il décrit le **résultat d'ensemble**, du point de vue d'une personne qui visite le site (ou de la cliente) : ce que la PR apporte ou corrige, pas comment.

Son format est vérifié automatiquement par le check `PR title` (`.github/workflows/pr-title.yml`, script `.github/scripts/check-pr-title.mjs`) : une PR dont le titre ne respecte pas le format commun est signalée en échec jusqu'à ce qu'il soit corrigé.

### Commits de développement

Chacun décrit **son étape précise**, plus concrète que le titre de la PR. Un commit ne porte jamais le même titre que sa PR, pour ne pas créer de doublon avec le commit de fusion.

- PR à plusieurs commits : un commit par étape cohérente, chacun avec son propre titre.
- PR à un seul commit : le commit décrit le changement technique, la PR décrit l'effet visible.

  ```
  PR     : bugfix(projects): blank page when reloading a project
  commit : bugfix(projects): copy .htaccess to dist through public/
  ```

- Pas de commits fourre-tout (`wip`, `fix typo`, `address review`). Avant le premier push, intégrer les retouches au commit concerné. Après le push, ne pas réécrire l'historique : ajouter un commit au titre descriptif.

### Contenu d'une PR

- Une PR = un sujet. Un changement sans rapport va dans une autre PR.
- Description en anglais, courte : le problème ou le besoin, ce qui change, comment ça a été vérifié.
- Chaque nouvelle PR part d'une branche à jour avec `main`. Ne pas réutiliser une branche déjà fusionnée sans la repartir de `main`.

## Lint et formatage

- Avant chaque commit, lancer `npm run lint` et corriger les erreurs signalées. La CI refuse une PR qui a une erreur ESLint ou de type.
- ESLint ne vérifie que la qualité du code (`eslint:recommended`, `plugin:vue/vue3-essential`) ; la mise en forme relève de Prettier (`.prettierrc.cjs` : tabulations, guillemets doubles, 180 caractères, un attribut par ligne).
- Prettier n'a pas encore de script ni de check en CI, et une douzaine de fichiers de `src/` ne le respectent pas. Formater avec Prettier les fichiers que l'on modifie, mais ne jamais mélanger un reformatage massif avec un changement de code : le reformatage va dans un commit à part, qui ne contient rien d'autre, et son hash est ajouté à `.git-blame-ignore-revs` dans le commit suivant.
