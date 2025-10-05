# 🤖 Bot de Trading FVG - Structure Organisée

Bot de trading automatisé avec stratégie Fair Value Gap (FVG) + Change of Character (CHoCH).

## 🚀 Démarrage Rapide

```bash
# Installation
npm install

# Backtest standard
npm start

# Simulation temps réel
npm run live
```

## 📁 Structure du Projet

```
mon-bot-trading/
├── src/               # Code source
│   ├── core/          # Modules principaux
│   └── server/        # Serveur web
├── scripts/           # Scripts de lancement
├── examples/          # Exemples et tests
├── docs/              # Documentation complète
├── public/            # Interface web
├── config/            # Configuration
└── cache/             # Cache (auto-généré)
```

## 📚 Documentation

Toute la documentation est dans le dossier **docs/** :

- **[docs/README.md](docs/README.md)** - Documentation complète
- **[docs/QUICK_START.md](docs/QUICK_START.md)** - Démarrage rapide
- **[docs/INSTALL.md](docs/INSTALL.md)** - Guide d'installation
- **[docs/GUIDE_PRATIQUE.md](docs/GUIDE_PRATIQUE.md)** - Guide pratique
- **[docs/LIVE_SIMULATION.md](docs/LIVE_SIMULATION.md)** - Simulation temps réel
- **[docs/STRUCTURE.md](docs/STRUCTURE.md)** - Structure du projet

## 🎯 Commandes Principales

```bash
# Backtest
npm start                              # Standard (7 jours)
node examples/backtest_custom.js 1M    # Personnalisé
npm run test:periods                   # Comparer périodes

# Simulation Temps Réel
npm run live                           # http://localhost:3000

# Cache
npm run cache:stats                    # Statistiques
npm run cache:clean                    # Nettoyer
npm run cache:clear                    # Vider

# Tests
npm test                               # Vérifier installation
```

## ⚡ Fonctionnalités

- ✅ Stratégie FVG + CHoCH multi-timeframe
- ✅ Backtest avec périodes configurables
- ✅ Simulation temps réel interactive
- ✅ Système de cache intelligent
- ✅ Gestion des commissions
- ✅ Visualisation professionnelle
- ✅ Documentation complète

## 🎮 Simulation Temps Réel

```bash
npm run live
# Ouvrir http://localhost:3000
```

Interface avec :
- 2 graphiques synchronisés (1H + 1M)
- Contrôle de vitesse (0.1x à 10x)
- Visualisation des ordres (SL/TP)
- Statistiques en direct

## 📊 Exemple de Résultats

```
==================================================
📈 RÉSULTATS DU BACKTEST
==================================================
Période:             7.00 jours
Capital initial:     10000.00 USDT
Capital final:       10460.00 USDT
Rendement total:     4.60%
Win rate:            66.67%
==================================================
```

## 🆘 Support

- Consultez **docs/README.md** pour la documentation complète
- Utilisez **docs/INSTALL.md** si problèmes d'installation
- Lisez **docs/FACTORY_RESET.md** pour réinitialiser

## 📄 Licence

ISC

---

**Bon trading ! 🚀📈**
