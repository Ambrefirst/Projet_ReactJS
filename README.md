# Forma — Centre de formation

Projet de fin de module React.js. Cette base de démonstration couvre les parcours métier principaux avec React, Vite, Express et un stockage local persistant ou MySQL.

La navigation utilise React Router. Socket.IO transmet les changements aux onglets connectés.

## Démarrage

Installer Node.js 22.12 ou supérieur, puis ouvrir un terminal dans ce dossier.

```powershell
npm install
npm run dev
```

Ouvrir l’adresse affichée par Vite, généralement http://localhost:5173. L’API écoute sur le port 3001. Au premier lancement, les données de démonstration sont créées dans `data/state.json`.

Pour une version compilée, lancer `npm run build` puis `npm start` et ouvrir http://127.0.0.1:3001.

## MySQL

Créer une base nommée `centre_formation` dans MySQL. Dans le même terminal PowerShell, définir les variables avant de démarrer.

```powershell
$env:DB_HOST="127.0.0.1"
$env:DB_PORT="3306"
$env:DB_USER="votre_utilisateur"
$env:DB_PASSWORD="votre_mot_de_passe"
$env:DB_NAME="centre_formation"
npm run dev
```

Le serveur crée une table `app_state` contenant un document JSON. Les modifications sont enregistrées dans une transaction. Ce choix simplifie la reprise du projet. Une évolution possible consiste à normaliser les tables et leurs relations. Les données locales et MySQL sont indépendantes.

### Test MySQL ou MariaDB

Créer une base de test dédiée dont le nom se termine par `_test`, puis définir ces variables dans le terminal. Le test ajoute une entrée temporaire, la relit et la retire.

```powershell
$env:DB_TEST_HOST="127.0.0.1"
$env:DB_TEST_PORT="3306"
$env:DB_TEST_USER="votre_utilisateur"
$env:DB_TEST_PASSWORD="votre_mot_de_passe"
$env:DB_TEST_NAME="centre_formation_test"
npm run test:mysql
```

Le test crée la table `app_state` si elle manque. Utiliser une base réservée aux essais.

Le test a été exécuté avec succès sur MariaDB 10.4 dans une instance isolée. Une instance MySQL distincte reste à vérifier.

## Parcours de démonstration

Le menu « Vue de démonstration » permet de changer de rôle. Les formateurs et apprenants peuvent modifier leurs coordonnées dans « Mon profil ». Les profils restent sélectionnés dans le menu de démonstration. Il n’existe pas encore de connexion personnelle. Cette application est destinée à une démonstration locale avec des données fictives. Une véritable gestion des identités et des autorisations reste nécessaire avant toute mise en ligne.

1. Visiteur : rechercher React, ouvrir le programme et inscrire un apprenant à la séance proposée.
2. Formateur : créer un profil dans Profil. Dans la vue administrateur, valider ce profil. Sélectionner ensuite ce formateur et créer un module avec chapitres et éléments.
3. Administrateur : valider ou refuser le module avec un motif. Un module modifié repasse en attente et disparaît du catalogue public.
4. Formateur : planifier une séance à partir d’un module validé, puis créer un QCM pour la séance.
5. Apprenant : sélectionner une inscription et répondre au QCM. La note de séance devient disponible après sa fin.
6. Formateur : consulter les résultats dans QCM et résultats.

Les nouvelles données de démonstration comprennent une séance future et une séance passée avec Lina Exemple. Dans la vue apprenant, sélectionner Lina pour répondre au QCM et noter la séance. Les fichiers de données existants sont conservés lors des mises à jour du code.

La notation exige désormais une présence confirmée. Pour la séance passée de Lina, utiliser « Présences » côté formateur et noter sa présence sur place avant de l’évaluer.

### Présence en temps réel

Les nouvelles données incluent aussi une séance à distance en cours pendant deux heures après leur création. Dans deux onglets, sélectionner le formateur dans le premier et Lina dans le second. Depuis « Présences », lancer une vérification de 30 secondes. Confirmer dans la vue apprenant. Le suivi affiche les réponses et le taux par apprenant après expiration du délai.

Si la séance de démonstration a expiré, créer une nouvelle séance à distance dont le début se situe dans le passé et la fin dans le futur, puis inscrire un apprenant. Socket.IO transmet les changements aux onglets connectés.

## Organisation

- `src/main.jsx` contient les vues et formulaires React.
- `src/ui.jsx` regroupe les champs, formulaires et cartes réutilisables.
- `src/style.css` contient la présentation responsive.
- `server/index.js` contient les routes de l’API.
- `server/actions.js` contient les actions métier.
- `server/attendance.js` gère les vérifications de présence et les délais.
- `src/Dashboard.jsx` et `src/Presence.jsx` affichent les tableaux de bord et le suivi des présences.
- `server/logic.js` contient les règles de durée, d’inscription, de notation et de score.
- `server/store.js` gère la persistance locale ou MySQL.
- `server/seed.js` fournit les données initiales.
- `server/logic.test.js` contient les tests unitaires.
- `server/workflow.test.js` vérifie les parcours de validation et de formation.
- `server/attendance.test.js` vérifie les délais et les confirmations.

## Reprendre le travail

Lancer `npm test` pour les tests métier, puis `npm run build` pour vérifier la compilation. Les changements de données sont persistants. Pour repartir de zéro en mode local, arrêter le serveur et renommer `data/state.json` en sauvegarde avant de redémarrer.

Priorités restantes

1. Vérifier les autres parcours dans le navigateur et avec MySQL.
2. Ajouter une connexion personnelle et une gestion réelle des rôles. Les profils actuels sont sélectionnés en mode démonstration.
3. Normaliser les tables MySQL si une base relationnelle détaillée est attendue.
4. Séparer les vues de `src/main.jsx` en composants lorsque le projet grandit.
5. Préparer une vidéo de démonstration de cinq minutes maximum et vérifier les modalités de remise dans l’énoncé.

## Déroulé proposé pour la vidéo

Présenter le catalogue, inscrire un apprenant, montrer la validation d’un module, créer une séance et un QCM, puis présenter le résultat côté apprenant et formateur. Préparer les données avant l’enregistrement.
