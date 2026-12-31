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

Depuis le catalogue, utiliser « Connexion » ou l’avatar en bas de la barre latérale. La page permet de choisir un espace et de saisir une adresse e-mail. Cet accès local de démonstration sélectionne un profil existant sans authentification réelle. Il est réservé aux données fictives et à une utilisation locale.

Les données initiales proposent les adresses suivantes, si elles sont présentes dans le stockage utilisé.

- Apprenant : lina@example.test
- Formateur : ahmed@example.test
- Administrateur : admin@forma.test

1. Visiteur : consulter les formations, les domaines et les séances.
2. Créer un profil apprenant ou formateur depuis la page de connexion. Un nouveau profil formateur doit être validé dans l’espace administrateur.
3. Formateur : créer un module avec un titre, une description, un domaine et des chapitres.
4. Administrateur : valider ou refuser le module avec un motif. Un module modifié repasse en attente.
5. Formateur : planifier une séance à partir d’un module validé, puis créer un QCM.
6. Apprenant : consulter ses inscriptions, répondre au QCM et évaluer une séance terminée après confirmation de présence.
7. Formateur : consulter les résultats dans QCM et résultats.

### Présence en temps réel

Pour tester avec deux onglets, ouvrir le profil formateur dans le premier et le profil apprenant dans le second. Depuis Présences, lancer une vérification de 30 secondes pendant une séance à distance en cours. Confirmer dans la vue apprenant. Le suivi affiche les réponses et le taux par apprenant après expiration du délai.

Si la séance de démonstration a expiré, créer une séance à distance dont le début se situe dans le passé et la fin dans le futur, puis inscrire un apprenant. Socket.IO transmet les changements aux onglets connectés.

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
2. Prévoir une authentification personnelle et une gestion réelle des rôles avant toute mise en ligne. L’accès actuel est réservé à la démonstration locale.
3. Normaliser les tables MySQL si une base relationnelle détaillée est attendue.
4. Séparer les vues de `src/main.jsx` en composants lorsque le projet grandit.
5. Préparer une vidéo de démonstration de cinq minutes maximum et vérifier les modalités de remise dans l’énoncé.

## Déroulé proposé pour la vidéo

Présenter le catalogue, inscrire un apprenant, montrer la validation d’un module, créer une séance et un QCM, puis présenter le résultat côté apprenant et formateur. Préparer les données avant l’enregistrement.

## Correspondance avec l’énoncé

| Objectif | Éléments du projet |
|---|---|
| 1. Domaines et sous-domaines | Gestion depuis l’espace administrateur |
| 2. Profils formateurs | Création du profil, spécialités, photo et validation administrative |
| 3. Modules | Éditeur de chapitres et éléments, calcul des durées |
| 4. Validation | Consultation, validation et refus motivé des contenus |
| 5. Séances | Planification, horaires, tarif, mode et capacité |
| 6. Catalogue | Recherche, filtres et programme détaillé |
| 7. Inscriptions | Formulaire visiteur, contrôle des places et doublons, espace apprenant |
| 8. QCM | Création des questions, correction et résultats |
| 9. Avis | Note et commentaire après participation à une séance terminée |
| 10. Présence | Vérifications en temps réel et historique des réponses |

Les technologies de la section 5 de l’énoncé sont recommandées. Cette version utilise React Router, Express, Socket.IO et un client MySQL. Les composants graphiques Forma sont personnalisés, avec Ant Design pour la progression des QCM. Axios centralise les appels HTTP dans `src/api.js`.

L’accès aux profils reste une démonstration locale par e-mail. L’énoncé demande un espace personnel et la validation des formateurs, sans préciser de mécanisme de connexion par mot de passe.

### Avant la remise

- Vérifier les parcours des quatre acteurs avec les données de démonstration.
- Vérifier la persistance sur l’instance MySQL utilisée pour la démonstration.
- Enregistrer la vidéo de cinq minutes maximum et utiliser le formulaire de remise indiqué dans l’énoncé.
