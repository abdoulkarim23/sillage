# sillage. : architecture

## Quatre dimensions

| Dimension | Rôle |
|---|---|
| Maintenant | Une seule intention, minuteur organique, contexte préparé (étapes, notes, idées, documents). « Commencer » lance l'immersion. |
| Le Courant | Rivière horizontale : la largeur est l'énergie (rives à tirer), la hauteur d'un galet est la charge mentale. La Baie reçoit les reports. |
| Capture (`⌘K` ou barre du Courant) | Étiquettes détectées pendant la frappe, corrigeables d'un clic. |
| Constellation | Graphe des projets, intentions, notes et idées ; tiroir et « Injecter dans le Courant ». |

**Pile** : un seul fichier ; React 18, Tailwind (CDN), lucide-react et Babel chargés en ligne. Babel compile dans le navigateur : bon pour un prototype, à précompiler pour un produit.

**Moteur** (`<script id="engine">`, fonctions pures) : `parseThought`, `compose` (urgence, puis accord entre effort et énergie ; les gros morceaux vont au pic), `layout`, `disrupt`, `deposit`, `related`.

**Données** (clé `sillage.v2`) : `items` (`task`, `note`, `idea` ; `projectId`, `links`, `people`, et pour une tâche `duration`, `energy`, `load`, `due`, `essential`, `fixedAt`, `steps`, `status` parmi `today`, `sas`, `later`, `done`), `projects`, `order`, `day` (courbe, respirations, imprévus).

**Règles de report** : rendez-vous et respirations ne bougent pas ; ce qui est essentiel ou dû d'ici demain n'est jamais reporté automatiquement ; si l'essentiel ne tient pas, l'application le dit et laisse choisir.

**IA locale** (`<script id="brain">`) : la page appelle Ollama sur `localhost:11434` avec un schéma JSON imposé (`captureRequest`, `askRequest`). Les règles gardent la priorité sur les dates, heures et durées écrites ; le modèle apporte le titre, le découpage, les liens et les réponses aux questions.

**Mémoire** : `memory.examples` (corrections, 60 au plus) et `memory.times` (prévu / passé). Elles sont rejouées dans la consigne du modèle et dans les règles locales ; le modèle n'est pas réentraîné.

**Espace personnel** : `sillage.vault` contient l'état chiffré (AES-GCM, clé PBKDF2 à 600 000 tours, gardée en mémoire seulement). L'IA n'est appelée qu'une fois connecté ; le modèle est déchargé à la déconnexion et à la fermeture de l'onglet.

**Actions de l'IA** : la Constellation reçoit `projects`, `add`, `move` ; `planFrom` les vérifie (pas de doublon, dates relues dans la phrase), la personne valide, `applyPlan` les applique. Aucune suppression.

**Servie par le Mac** : `serveur.mjs` marque la page (`SILLAGE_MAC`), garde le coffre chiffré (version = empreinte du contenu, 409 si elle a changé) et relaie trois appels vers Ollama. Accès : localhost, ou Tailscale avec identité ; les autres sites sont bloqués par l'en-tête `X-Sillage`.

**Limites** : une journée à la fois (8 h - 18 h 30), pas de synchronisation (export et import en JSON), documents joints fictifs, glisser-déposer à la souris (au toucher, on passe par la fiche).
