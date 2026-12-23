# sillage.

Un deuxième cerveau et un planning qui suit votre énergie, pas l'horloge. Une seule page, sans compte ni serveur distant.

**Essayer en ligne :** https://abdoulkarim23.github.io/sillage/

## Ce qu'on y trouve

- **Maintenant** : une seule intention, un minuteur qui respire, et le contexte préparé (étapes, notes, idées liées).
- **Le Courant** : la journée en rivière. Sa largeur est votre énergie, la hauteur d'un galet sa charge mentale. « Simuler un imprévu » recompose la journée et explique ses choix.
- **Capture** (`⌘K`) : écrivez en vrac, les étiquettes apparaissent pendant la frappe.
- **Constellation** : vos projets, notes, idées et tâches reliés, et une question à poser à tout cela.

## Lancer chez soi, avec l'IA locale (gratuite)

Il faut [Node](https://nodejs.org) 18 ou plus et [Ollama](https://ollama.com).

```bash
ollama pull qwen2.5:14b   # environ 9 Go, une seule fois ; prévoir 16 Go de mémoire ou plus
ollama serve              # inutile si l'application Ollama tourne déjà
npm start
```

Puis ouvrez http://localhost:4747. L'IA se connecte seule ; rien ne quitte l'ordinateur. Sans Ollama, l'application marche avec des règles locales.

Pourquoi pas Docker : sur Mac, un conteneur n'a pas accès à la puce graphique, et le modèle y serait bien plus lent.

## Utiliser l'IA locale depuis la version en ligne

Ollama refuse par défaut les sites web. Pour autoriser celui-ci, relancez Ollama avec :

```bash
OLLAMA_ORIGINS=https://abdoulkarim23.github.io ollama serve
```

Puis, dans Sillage, ouvrez « Mémoire » et cliquez sur « Connecter ». Le navigateur peut demander l'accès au réseau local. Cela autorise toutes les pages de `abdoulkarim23.github.io` à interroger votre Ollama. Safari bloque cet accès : préférez la version locale.

## Comment il « apprend »

Le modèle n'est pas réentraîné. Sillage tient une mémoire qu'il lui rappelle à chaque demande :

- vos corrections d'étiquettes (énergie, durée, projet) ;
- le temps réellement passé, mesuré par le minuteur, par projet.

Tout est visible et effaçable dans « Mémoire ».

## Vos données

Elles restent dans le navigateur (`localStorage`). La version en ligne et la version locale ont des mémoires **séparées** : passez de l'une à l'autre avec « Exporter » et « Importer ». Une sauvegarde contient tout ce que vous avez écrit : ne la publiez pas.

## Limites

Prototype : une journée à la fois (8 h à 18 h 30), pas de synchronisation, glisser-déposer à la souris. La page charge React, Tailwind, Lucide, Babel et les polices depuis des serveurs publics. L'IA peut se tromper : les réponses citent leurs sources.
