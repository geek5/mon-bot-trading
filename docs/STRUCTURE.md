# 📁 Structure du Projet

## 🎯 Organisation Actuelle vs Nouvelle

### ❌ Avant (Désorganisé)

```
mon-bot-trading/
├── main.js
├── live.js
├── dataFetcher.js
├── cacheManager.js
├── fvgDetector.js
├── structureDetector.js
├── fvgStrategy.js
├── backtester.js
├── visualizer.js
├── liveSimulator.js
├── test_installation.js
├── README.md
├── GUIDE_PRATIQUE.md
├── ... (20+ fichiers à la racine)
├── examples/
│   └── ...
└── public/
    └── live.html
```

**Problèmes** :
- ❌ Trop de fichiers à la racine
- ❌ Difficile de trouver un fichier
- ❌ Pas de séparation logique
- ❌ Maintenance compliquée

### ✅ Après (Organisé)

```
mon-bot-trading/
│
├── 📂 src/                    # Code source
│   ├── core/                  # Modules principaux
│   │   ├── dataFetcher.js     # Récupération données
│   │   ├── cacheManager.js    # Gestion du cache
│   │   ├── fvgDetector.js     # Détection FVG
│   │   ├── structureDetector.js # Détection CHoCH
│   │   ├── fvgStrategy.js     # Stratégie de trading
│   │   ├── backtester.js      # Moteur de backtest
│   │   └── visualizer.js      # Génération graphiques
│   │
│   └── server/                # Serveur web
│       └── liveSimulator.js   # Simulation temps réel
│
├── 📂 scripts/                # Scripts de lancement
│   ├── main.js                # Backtest standard
│   ├── live.js                # Simulation temps réel
│   └── test_installation.js  # Test d'installation
│
├── 📂 examples/               # Exemples et utilitaires
│   ├── backtest_custom.js     # Backtest personnalisé
│   ├── test_periods.js        # Comparaison périodes
│   ├── manage_cache.js        # Gestion du cache
│   └── show_fvgs.js           # Affichage des FVG
│
├── 📂 docs/                   # Documentation
│   ├── README.md              # Documentation principale
│   ├── INSTALL.md             # Guide d'installation
│   ├── GUIDE_PRATIQUE.md      # Guide pratique
│   ├── QUICK_START.md         # Démarrage rapide
│   ├── PERIODS.md             # Guide des périodes
│   ├── COMMISSIONS.md         # Guide des commissions
│   ├── CACHE.md               # Guide du cache
│   ├── LIVE_SIMULATION.md     # Guide simulation
│   ├── CHANGELOG.md           # Historique
│   ├── SUMMARY.md             # Résumé
│   ├── FINAL_SUMMARY.md       # Résumé final
│   ├── FACTORY_RESET.md       # Factory reset
│   └── STRUCTURE.md           # Ce fichier
│
├── 📂 public/                 # Interface web
│   └── live.html              # Page de simulation
│
├── 📂 config/                 # Configuration
│   ├── package.json           # Dépendances npm
│   └── .gitignore             # Fichiers ignorés
│
├── 📂 cache/                  # Cache (auto-généré)
│   └── *.json                 # Fichiers de cache
│
├── 📂 node_modules/           # Dépendances (auto-généré)
│
├── reorganize.js              # Script de réorganisation
└── backtest_results.html      # Résultats (auto-généré)
```

**Avantages** :
- ✅ Structure claire et logique
- ✅ Facile de trouver un fichier
- ✅ Séparation par fonction
- ✅ Maintenance simplifiée
- ✅ Scalable pour l'avenir

## 🔄 Comment Réorganiser

### Option 1 : Script Automatique

```bash
node reorganize.js
```

Ce script va :
1. Créer tous les dossiers
2. Déplacer tous les fichiers
3. Afficher un rapport

⚠️ **ATTENTION** : Après la réorganisation, vous devrez mettre à jour les imports !

### Option 2 : Manuel

```bash
# Créer les dossiers
mkdir -p src/core src/server scripts examples docs public config

# Déplacer les fichiers core
mv dataFetcher.js src/core/
mv cacheManager.js src/core/
mv fvgDetector.js src/core/
mv structureDetector.js src/core/
mv fvgStrategy.js src/core/
mv backtester.js src/core/
mv visualizer.js src/core/

# Déplacer le serveur
mv liveSimulator.js src/server/

# Déplacer les scripts
mv main.js scripts/
mv live.js scripts/
mv test_installation.js scripts/

# Déplacer la documentation
mv *.md docs/

# Déplacer la config
mv package.json config/
mv .gitignore config/
```

## 📝 Mise à Jour des Imports

Après la réorganisation, vous devez mettre à jour les chemins d'import.

### Exemple : scripts/main.js

**Avant** :
```javascript
const Backtester = require('./backtester');
const Visualizer = require('./visualizer');
```

**Après** :
```javascript
const Backtester = require('../src/core/backtester');
const Visualizer = require('../src/core/visualizer');
```

### Exemple : src/core/backtester.js

**Avant** :
```javascript
const DataFetcher = require('./dataFetcher');
const FVGStrategy = require('./fvgStrategy');
```

**Après** :
```javascript
const DataFetcher = require('./dataFetcher'); // Même dossier
const FVGStrategy = require('./fvgStrategy'); // Même dossier
```

### Exemple : scripts/live.js

**Avant** :
```javascript
const LiveSimulator = require('./liveSimulator');
```

**Après** :
```javascript
const LiveSimulator = require('../src/server/liveSimulator');
```

## 🎯 Logique de l'Organisation

### src/core/
**Modules principaux du bot**
- Logique métier
- Algorithmes de trading
- Détection de patterns
- Gestion des données

### src/server/
**Serveur web et WebSocket**
- Simulation temps réel
- API REST (futur)
- WebSocket handlers

### scripts/
**Points d'entrée de l'application**
- Scripts de lancement
- Scripts de test
- Scripts utilitaires

### examples/
**Exemples et cas d'usage**
- Exemples de configuration
- Scripts de test
- Utilitaires

### docs/
**Documentation complète**
- Guides utilisateur
- Références techniques
- Tutoriels

### public/
**Interface web**
- HTML
- CSS (futur)
- JavaScript client (futur)

### config/
**Configuration du projet**
- package.json
- .gitignore
- .env (futur)

## 🚀 Commandes Après Réorganisation

Les commandes npm restent identiques :

```bash
npm start              # Lance scripts/main.js
npm run live           # Lance scripts/live.js
npm test               # Lance scripts/test_installation.js
npm run test:periods   # Lance examples/test_periods.js
```

## 📊 Comparaison

| Aspect | Avant | Après |
|--------|-------|-------|
| Fichiers à la racine | 25+ | 2 |
| Dossiers | 2 | 7 |
| Clarté | ⭐⭐ | ⭐⭐⭐⭐⭐ |
| Maintenance | Difficile | Facile |
| Scalabilité | Limitée | Excellente |

## 🎓 Bonnes Pratiques

### ✅ À Faire

- Garder les modules core indépendants
- Séparer la logique métier de la présentation
- Documenter chaque dossier
- Utiliser des noms de dossiers clairs

### ❌ À Éviter

- Mélanger code et documentation
- Mettre trop de fichiers à la racine
- Créer des dossiers trop profonds
- Utiliser des noms ambigus

## 🔮 Évolutions Futures

### Possibles Ajouts

```
mon-bot-trading/
├── src/
│   ├── core/
│   ├── server/
│   ├── strategies/      # Nouvelles stratégies
│   ├── indicators/      # Indicateurs techniques
│   └── utils/           # Utilitaires
│
├── tests/               # Tests unitaires
│   ├── unit/
│   └── integration/
│
├── data/                # Données de test
│   └── fixtures/
│
└── logs/                # Logs de l'application
```

## 📚 Références

- **src/core/** : Cœur de l'application
- **src/server/** : Serveur et API
- **scripts/** : Points d'entrée
- **examples/** : Exemples d'utilisation
- **docs/** : Documentation
- **public/** : Interface utilisateur
- **config/** : Configuration

## ✅ Checklist de Réorganisation

- [ ] Exécuter `node reorganize.js`
- [ ] Vérifier que tous les fichiers sont déplacés
- [ ] Mettre à jour les imports dans scripts/
- [ ] Mettre à jour les imports dans src/
- [ ] Mettre à jour package.json si nécessaire
- [ ] Tester : `npm test`
- [ ] Tester : `npm start`
- [ ] Tester : `npm run live`
- [ ] Commit les changements

## 🎉 Résultat

Après la réorganisation, le projet est :
- ✅ Plus clair
- ✅ Plus maintenable
- ✅ Plus professionnel
- ✅ Prêt pour l'avenir

---

**Bonne réorganisation ! 📁✨**
