# sillage.

Un deuxième cerveau et un planning qui suit votre énergie, pas l'horloge. Une seule page, sans serveur distant.

**Essayer en ligne :** https://abdoulkarim23.github.io/sillage/

## Ce qu'on y trouve

- **Maintenant** : une seule intention, un minuteur qui respire, et le contexte préparé (étapes, notes, idées liées).
- **Le Courant** : la journée en rivière. Sa largeur est votre énergie, la hauteur d'un galet sa charge mentale. « Simuler un imprévu » recompose la journée et explique ses choix.
- **Capture** (`⌘K`) : écrivez en vrac, les étiquettes apparaissent pendant la frappe.
- **Constellation** : vos projets, notes, idées et tâches reliés. Posez une question à l'IA, ou demandez-lui de créer des projets et des tâches : rien n'est appliqué sans votre validation.

## Votre espace

Le bouton en forme de personne, en haut, crée un espace protégé par mot de passe.

- Les données sont chiffrées dans le navigateur (AES-GCM, clé dérivée du mot de passe). Il n'y a pas de compte en ligne.
- **Un mot de passe oublié ne peut pas être récupéré.**
- L'IA ne s'allume qu'une fois connecté. Le modèle quitte la mémoire à la déconnexion ou à la fermeture de l'onglet, sinon après 10 minutes sans demande. Ollama lui-même reste ouvert.
- Sans connexion, on ne voit que la démo, sans IA.
- L'espace appartient à un navigateur et à une adresse : la version en ligne et la version locale sont distinctes. Le mot de passe ne protège ni Ollama ni les autres programmes de l'ordinateur.

## Lancer chez soi, avec l'IA locale (gratuite)

Il faut [Node](https://nodejs.org) 18 ou plus et [Ollama](https://ollama.com).

```bash
ollama pull qwen2.5:14b   # environ 9 Go, une seule fois ; prévoir 16 Go de mémoire ou plus
ollama serve              # inutile si l'application Ollama tourne déjà
npm start
```

Puis ouvrez http://localhost:4747 et connectez-vous à votre espace : l'IA s'allume, rien ne quitte l'ordinateur. Sans Ollama, l'application marche avec des règles locales.

Pourquoi pas Docker : sur Mac, un conteneur n'a pas accès à la puce graphique, et le modèle y serait bien plus lent.

## Utiliser l'IA locale depuis la version en ligne

Ollama refuse par défaut les sites web. Pour autoriser celui-ci, relancez Ollama avec :

```bash
OLLAMA_ORIGINS=https://abdoulkarim23.github.io ollama serve
```

Puis connectez-vous à votre espace dans Sillage. Le navigateur peut demander l'accès au réseau local. Cela autorise toutes les pages de `abdoulkarim23.github.io` à interroger votre Ollama. Safari bloque cet accès : préférez la version locale.

## Comment il « apprend »

Le modèle n'est pas réentraîné. Sillage tient une mémoire qu'il lui rappelle à chaque demande :

- vos corrections d'étiquettes (énergie, durée, projet) ;
- le temps réellement passé, mesuré par le minuteur, par projet.

Tout est visible et effaçable dans « Mémoire ».

## Vos données

Elles restent dans le navigateur (`localStorage`), chiffrées une fois votre espace créé. Le fichier exporté, lui, ne l'est pas. La version en ligne et la version locale ont des mémoires **séparées** : passez de l'une à l'autre avec « Exporter » et « Importer ». Une sauvegarde contient tout ce que vous avez écrit : ne la publiez pas.

## Limites

Prototype : une journée à la fois (8 h à 18 h 30), pas de synchronisation, glisser-déposer à la souris. La page charge React, Tailwind, Lucide, Babel et les polices depuis des serveurs publics. L'IA peut se tromper : les réponses citent leurs sources.

## Sur votre téléphone (Tailscale)

Votre Mac sert l'application, l'IA et votre espace chiffré ; [Tailscale](https://tailscale.com) les rend accessibles à vos seuls appareils, en HTTPS.

1. Installez Tailscale sur le Mac et le téléphone, avec le même compte.
2. Sur le Mac, lancez Ollama puis, dans ce dossier, `node serveur.mjs`.
3. Une seule fois : `/Applications/Tailscale.app/Contents/MacOS/Tailscale serve --bg 4747`, qui affiche l'adresse `https://…ts.net` à ouvrir sur le téléphone.

Activer le HTTPS inscrit le nom de la machine dans un registre public de certificats : renommez-la d'abord si ce nom vous identifie.

L'espace est rangé chiffré dans `~/.sillage/coffre.json`. Les appareils connectés se mettent à jour toutes les 5 secondes ; en cas de modification simultanée, la première enregistrée gagne et l'application vous le dit. Le Mac doit rester allumé. N'activez pas « Funnel », qui ouvre à tout Internet (le serveur le refuse).

