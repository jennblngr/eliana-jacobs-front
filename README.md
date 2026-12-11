# Eliana Jacobs (front)

Site vitrine de l'artiste Eliana Pliskin-Jacobs, en ligne sur [eliana-arts.com](https://eliana-arts.com) : présentation de l'artiste, projets classés par catégorie et filtrables, actualités et formulaire de contact.

<!-- TODO : ajouter une capture d'écran du site, par exemple docs/screenshot.png
![Page d'accueil du site](docs/screenshot.png)
-->

Projet client, réalisé en tant que développeuse full-stack et DevOps : site Vue, CMS Strapi, serveur et déploiement continu. Le site est en production et l'artiste en gère elle-même le contenu.

## Points techniques

- **CMS headless** : tout le contenu (textes, projets, catégories, actualités, liens vers les réseaux sociaux) vient d'un Strapi, interrogé en GraphQL avec Apollo. L'artiste met son site à jour sans toucher au code.
- **Animations** : ouverture du menu animée avec GSAP (déploiement du panneau, apparition des liens en cascade), écran de chargement et transitions avec les transitions Vue et CSS.
- **Routage côté client** : Vue Router en mode historique, avec un `.htaccess` qui renvoie toutes les routes vers `index.html` pour que les URL profondes restent accessibles au rechargement.
- **Intégration et déploiement continus** : chaque PR passe le lint, la vérification des types et le build. Chaque fusion sur `main` est déployée automatiquement sur le serveur, avec une clé de déploiement limitée au seul dossier du site.
- **Formulaire de contact** sans backend dédié, grâce à EmailJS.

## Stack

Vue 3 (`<script setup>` et TypeScript), Vite, Vue Router, Pinia, SASS, GSAP, Apollo Client, EmailJS. ESLint et `vue-tsc` pour la qualité du code, GitHub Actions pour la CI/CD.

## Arborescence

```
src/
  views/        une vue par page (accueil, à propos, contact, actualités et articles, projets, mentions légales)
  components/   composants communs, shared-components/, et <page>-components/ pour ceux propres à une page
  router/       routes et chargement initial des données avant chaque navigation
  store/        store Pinia (contenus généraux, réseaux sociaux, catégorie courante…)
  requests/     requêtes GraphQL
  utils/        client Apollo, GSAP, formatage de dates, slugify…
  common/       constantes, enums et types partagés
  assets/       polices, icônes, images et styles SASS
public/         fichiers copiés tels quels dans le build, dont le .htaccess
.github/        workflows CI/CD et vérification du titre des PR
```

## Démarrage en local

1. Utiliser Node 24 : `nvm use` (version fixée dans `.nvmrc`).
2. Copier `.env.example` en `.env` et remplir les valeurs (voir ci-dessous).
3. Installer les dépendances : `npm ci`
4. Lancer le site : `npm run dev`

| Variable                   | Rôle                                                 |
| -------------------------- | ---------------------------------------------------- |
| `VITE_API_URL`             | URL du Strapi (sans `/graphql`, ajouté par le code)  |
| `VITE_EMAILJS_SERVICE_ID`  | Service EmailJS utilisé par le formulaire de contact |
| `VITE_EMAILJS_TEMPLATE_ID` | Modèle EmailJS du message envoyé                     |
| `VITE_EMAILJS_USER_ID`     | Clé publique du compte EmailJS                       |

Les variables `VITE_*` sont intégrées au JavaScript servi aux visiteurs : elles sont publiques par nature et ne doivent contenir aucune clé secrète.

## Commandes

| Commande             | Rôle                                                           |
| -------------------- | -------------------------------------------------------------- |
| `npm run dev`        | Serveur de développement avec rechargement à chaud             |
| `npm run build`      | Build de production dans `dist/`                               |
| `npm run preview`    | Servir localement le contenu de `dist/`                        |
| `npm run lint`       | ESLint avec correction automatique                             |
| `npm run lint:check` | ESLint sans modification (celui de la CI)                      |
| `npm run type-check` | Vérification des types avec `vue-tsc`, fichiers `.vue` compris |

## Déploiement

Le workflow `.github/workflows/ci.yml` s'exécute sur chaque PR et chaque push sur `main` :

1. **Lint, types and build** : si une étape échoue, rien n'est déployé.
2. **Deploy to the VPS** (sur `main` uniquement) : envoi du build sur le serveur, puis vérification que le site répond.

Les conventions de développement (format des commits et des PR, gestion des dépendances, vérifications) sont décrites dans [`CLAUDE.md`](CLAUDE.md).

## Droits

Le code est visible à titre de démonstration. Les contenus, logos et visuels appartiennent à Eliana Pliskin-Jacobs et ne sont pas réutilisables.
