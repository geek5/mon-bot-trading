# 🤖 Bot de Trading FVG - Node.js + CCXT

Bot de trading automatisé utilisant la stratégie Fair Value Gap (FVG) multi-timeframe avec détection de changement de structure (CHoCH), backtest, visualisation et gestion complète des périodes et commissions.

> **⭐ Dernière mise à jour** : Stratégie améliorée avec détection de changement de structure (CHoCH) pour des signaux plus fiables !  
> **⭐ Autres fonctionnalités** : Périodes configurables, calcul des commissions, système de cache, récupération multi-batch, documentation enrichie !

## 📋 Table des matières

- [Fonctionnalités](#fonctionnalités)
- [Installation](#installation)
- [Structure du projet](#structure-du-projet)
- [Stratégie de trading](#stratégie-de-trading)
- [Utilisation](#utilisation)
- [Configuration](#configuration)
- [Exemples](#exemples)
- [API Reference](#api-reference)

## ✨ Fonctionnalités

### 🎯 Détection et Trading
- ✅ **Détection automatique des FVG** (Fair Value Gap) sur tous les timeframes
- ✅ **Stratégie multi-timeframe** (1H → 1M)
- ✅ **Alignement des signaux** (FVG 1H + FVG 1M)
- ✅ **Gestion automatique** Stop Loss et Take Profit

### 📊 Backtest et Analyse
- ✅ **Backtest complet** avec métriques de performance
- ✅ **Périodes configurables** (1d, 7d, 1M, 3M, 6M, 1y) ⭐ NOUVEAU
- ✅ **Calcul du nombre de jours** de la période testée ⭐ NOUVEAU
- ✅ **Gestion des commissions** (frais de trading réalistes) ⭐ NOUVEAU
- ✅ **Récupération multi-batch** (>1000 bougies) ⭐ NOUVEAU
- ✅ **Système de cache intelligent** (accélère les backtests) ⭐ NOUVEAU
- ✅ **Métriques détaillées** : Win rate, Drawdown, P&L brut/net

### 🎨 Visualisation
- ✅ **Graphiques en chandeliers japonais** avec Plotly.js
- ✅ **Rectangles FVG** dessinés automatiquement
- ✅ **Marqueurs d'entrée/sortie** des trades
- ✅ **Courbe d'equity** en temps réel
- ✅ **Statistiques interactives** avec 8 cartes métriques

### 🔧 Flexibilité
- ✅ **Support de tous les exchanges** via CCXT
- ✅ **Configuration complète** via fichier ou CLI
- ✅ **Scripts d'exemples** prêts à l'emploi
- ✅ **Documentation exhaustive** (5 guides)

## 🚀 Installation

### Prérequis

- Node.js 14+ 
- npm ou yarn

### Étapes

```bash
# 1. Cloner ou créer le projet
cd mon-bot-trading

# 2. Installer les dépendances (déjà fait si package.json existe)
npm install

# 3. Exécuter le backtest
node main.js
```

## ⚡ Commandes rapides

```bash
# Backtest standard (7 jours)
npm start

# Backtest personnalisé (période + symbole)
node examples/backtest_custom.js 1M BTC/USDT
node examples/backtest_custom.js 7d ETH/USDT
node examples/backtest_custom.js 3M SOL/USDT

# Comparer plusieurs périodes
npm run test:periods

# Gestion du cache ⭐ NOUVEAU
npm run cache:stats   # Statistiques du cache
npm run cache:clean   # Nettoyer les fichiers expirés
npm run cache:clear   # Vider tout le cache
```

## 📁 Structure du projet

```
mon-bot-trading/
├── 📄 Fichiers principaux
│   ├── main.js                 # Point d'entrée principal
│   ├── dataFetcher.js          # Récupération données CCXT (multi-batch + cache)
│   ├── cacheManager.js         # Gestionnaire de cache ⭐ NOUVEAU
│   ├── fvgDetector.js          # Détection des Fair Value Gaps
│   ├── fvgStrategy.js          # Logique de trading + commissions
│   ├── backtester.js           # Moteur de backtest + périodes
│   └── visualizer.js           # Génération graphiques HTML
│
├── 📂 examples/
│   ├── backtest_custom.js      # Backtest CLI personnalisé ⭐ NOUVEAU
│   ├── test_periods.js         # Comparaison de périodes ⭐ NOUVEAU
│   └── manage_cache.js         # Gestion du cache ⭐ NOUVEAU
│
├── 📚 Documentation
│   ├── README.md               # Documentation complète (ce fichier)
│   ├── GUIDE_PRATIQUE.md       # Guide étape par étape
│   ├── PERIODS.md              # Guide des périodes ⭐ NOUVEAU
│   ├── COMMISSIONS.md          # Guide des commissions ⭐ NOUVEAU
│   ├── CACHE.md                # Guide du système de cache ⭐ NOUVEAU
│   ├── QUICK_START.md          # Démarrage rapide ⭐ NOUVEAU
│   └── SUMMARY.md              # Résumé complet ⭐ NOUVEAU
│
└── 📦 Configuration
    ├── package.json            # Dépendances + scripts npm
    └── node_modules/           # Dépendances installées
```

## 📊 Stratégie de trading

### Concept : Fair Value Gap (FVG)

Un **FVG** est un déséquilibre de prix qui se forme quand il y a un "gap" entre 3 bougies consécutives :

- **FVG Bullish** : `high[i-2] < low[i]` → Zone d'achat potentielle
- **FVG Bearish** : `low[i-2] > high[i]` → Zone de vente potentielle

### Logique de la stratégie

1. **Analyse 1H** : Détecter le dernier FVG sur le graphique 1 heure
2. **Attente** : Surveiller si le prix entre dans ce FVG 1H
3. **Basculement 1M** : Quand le prix entre dans le FVG 1H, analyser le graphique 1 minute
4. **Setup** : Chercher un FVG 1M aligné avec le FVG 1H
   - FVG 1H bullish + FVG 1M bullish → **LONG**
   - FVG 1H bearish + FVG 1M bearish → **SHORT**
5. **Gestion** : Stop Loss et Take Profit automatiques (Risk/Reward = 2:1)

### Exemple visuel

```
1H Chart:
  │
  │     ┌─────┐
  │     │     │ ← FVG 1H Bullish détecté
  │     └─────┘
  │  ┌──────────┐
  │  │          │
  │  └──────────┘
  │           ↓ Prix entre dans le FVG
  │
  └──────────────────→ Temps

1M Chart (zoom):
  │
  │  ┌──┐
  │  │  │ ← FVG 1M Bullish → SIGNAL LONG
  │  └──┘
  │ ┌────┐
  │ │    │
  │ └────┘
  │
  └──────────────────→ Temps
```

## 🎯 Utilisation

### 1. Exécution basique

```bash
node main.js
```

Cela va :
- Récupérer les données BTC/USDT depuis Binance
- Exécuter le backtest
- Générer `backtest_results.html`
- Afficher les statistiques dans le terminal

### 2. Personnalisation

Modifiez `main.js` pour changer les paramètres :

```javascript
const config = {
  symbol: 'ETH/USDT',           // Changer la paire
  period: '1M',                  // Période: '1d', '7d', '14d', '1M', '3M', '6M', '1y'
  initialCapital: 50000,         // Capital de départ
  strategyConfig: {
    higherTimeframe: '4h',       // Timeframe supérieur
    lowerTimeframe: '5m',        // Timeframe inférieur
    riskRewardRatio: 3,          // Risk/Reward
    stopLossPercent: 1.0         // Stop Loss en %
  }
};
```

### 3. Backtest avec période personnalisée en ligne de commande

```bash
# Backtest sur 1 mois pour BTC/USDT
node examples/backtest_custom.js 1M BTC/USDT

# Backtest sur 7 jours pour ETH/USDT
node examples/backtest_custom.js 7d ETH/USDT

# Backtest sur 3 mois pour SOL/USDT
node examples/backtest_custom.js 3M SOL/USDT
```

### 4. Tester plusieurs périodes

```bash
# Compare automatiquement 1d, 7d, 14d et 1M
node examples/test_periods.js
```

### 3. Visualisation

Ouvrez `backtest_results.html` dans votre navigateur pour voir :

- 📈 **Graphique de prix** avec chandeliers
- 🟩 **Zones FVG** en vert (bullish) et rouge (bearish)
- 📍 **Points d'entrée** (triangles) et sortie (croix)
- 💰 **Courbe d'equity** en bas
- 📊 **Statistiques** détaillées

## ⚙️ Configuration

### Paramètres de backtest

| Paramètre | Description | Défaut | Options |
|-----------|-------------|--------|---------|
| `symbol` | Paire de trading | `'BTC/USDT'` | Toute paire disponible |
| `period` | Période du backtest | `'7d'` | `'1d'`, `'7d'`, `'14d'`, `'1M'`, `'3M'`, `'6M'`, `'1y'` |
| `initialCapital` | Capital de départ | `10000` | Nombre positif |

### Paramètres de stratégie

| Paramètre | Description | Défaut |
|-----------|-------------|--------|
| `higherTimeframe` | Timeframe pour détecter le FVG principal | `'1h'` |
| `lowerTimeframe` | Timeframe pour le setup d'entrée | `'1m'` |
| `riskRewardRatio` | Ratio Risk/Reward (TP/SL) | `2` |
| `stopLossPercent` | Stop Loss en % du prix d'entrée | `0.5` |
| `commission` | Frais de trading par trade (entrée + sortie) | `0.001` (0.1%) |

### Exchanges supportés

Grâce à CCXT, vous pouvez utiliser n'importe quel exchange :

```javascript
const DataFetcher = require('./dataFetcher');

// Binance (défaut)
const fetcher = new DataFetcher('binance');

// Autres exchanges
const fetcherKraken = new DataFetcher('kraken');
const fetcherCoinbase = new DataFetcher('coinbase');
const fetcherBybit = new DataFetcher('bybit');
```

## 📚 Exemples

### Exemple 1 : Détecter les FVG manuellement

```javascript
const DataFetcher = require('./dataFetcher');
const FVGDetector = require('./fvgDetector');

async function detectFVGs() {
  const fetcher = new DataFetcher();
  const ohlcv = await fetcher.fetchCandles('BTC/USDT', '1h', 100);
  const candles = fetcher.formatCandles(ohlcv);
  
  const fvgs = FVGDetector.detectFVGs(candles);
  
  console.log(`${fvgs.length} FVG détectés`);
  fvgs.forEach(fvg => FVGDetector.logFVG(fvg));
}

detectFVGs();
```

### Exemple 2 : Récupérer des données multi-timeframe

```javascript
const DataFetcher = require('./dataFetcher');

async function fetchMultiTF() {
  const fetcher = new DataFetcher();
  const data = await fetcher.fetchMultiTimeframe(
    'ETH/USDT',
    ['1h', '15m', '5m', '1m'],
    500
  );
  
  console.log('Données récupérées:');
  Object.keys(data).forEach(tf => {
    console.log(`${tf}: ${data[tf].length} bougies`);
  });
}

fetchMultiTF();
```

### Exemple 3 : Backtest personnalisé

```javascript
const Backtester = require('./backtester');
const Visualizer = require('./visualizer');

async function customBacktest() {
  const backtester = new Backtester({
    symbol: 'SOL/USDT',
    initialCapital: 5000,
    strategyConfig: {
      higherTimeframe: '4h',
      lowerTimeframe: '15m',
      riskRewardRatio: 3,
      stopLossPercent: 0.8
    }
  });
  
  const results = await backtester.run();
  Visualizer.generateChart(results, 'sol_backtest.html');
}

customBacktest();
```

## 🔧 API Reference

### DataFetcher

```javascript
const fetcher = new DataFetcher('binance');

// Récupérer des bougies
await fetcher.fetchCandles(symbol, timeframe, limit, since);

// Multi-timeframe
await fetcher.fetchMultiTimeframe(symbol, ['1h', '1m'], limit);

// Formater les données
const formatted = fetcher.formatCandles(ohlcv);
```

### FVGDetector

```javascript
// Détecter tous les FVG
const fvgs = FVGDetector.detectFVGs(candles);

// Dernier FVG non rempli
const lastFVG = FVGDetector.getLastUnfilledFVG(fvgs);

// Vérifier si le prix est dans un FVG
const isIn = FVGDetector.isPriceInFVG(fvg, price);

// Mettre à jour le statut
FVGDetector.updateFVGStatus(fvgs, candles);
```

### FVGStrategy

```javascript
const strategy = new FVGStrategy(config);

// Analyser le timeframe supérieur
const h1FVG = strategy.analyzeHigherTimeframe(candles1h);

// Vérifier si dans le FVG
const isIn = strategy.isPriceInH1FVG(currentCandle);

// Chercher un setup
const signal = strategy.findLowerTimeframeSetup(candles1m, price);

// Exécuter un trade
strategy.executeTrade(signal, candle);

// Obtenir les stats
const stats = strategy.getStats();
```

### Backtester

```javascript
const backtester = new Backtester(config);
const results = await backtester.run();

// Résultats disponibles :
// - results.finalCapital
// - results.totalReturn
// - results.maxDrawdown
// - results.trades
// - results.winRate
```

### Visualizer

```javascript
// Générer un graphique HTML
Visualizer.generateChart(results, 'output.html');
```

## 📈 Métriques du backtest

Le backtest calcule automatiquement :

- **Période** : Nombre de jours testés ⭐ NOUVEAU
- **Capital final** : Valeur du portefeuille à la fin
- **Rendement total** : % de gain/perte
- **P&L brut** : Profit/perte avant commissions ⭐ NOUVEAU
- **Commissions** : Total des frais de trading ⭐ NOUVEAU
- **P&L net** : Profit/perte après commissions ⭐ NOUVEAU
- **Drawdown maximum** : Plus grande perte depuis un pic
- **Nombre de trades** : Total des positions ouvertes
- **Win rate** : % de trades gagnants
- **P&L moyen** : Profit/perte moyen par trade (net)

## 🎨 Personnalisation des graphiques

Modifiez `visualizer.js` pour personnaliser :

- Couleurs des FVG
- Style des chandeliers
- Marqueurs des trades
- Layout du graphique

## ⚠️ Avertissements

- **Ce bot est à des fins éducatives** - Testez toujours en simulation avant le trading réel
- **Les performances passées ne garantissent pas les résultats futurs**
- **Utilisez un capital que vous pouvez vous permettre de perdre**
- **Les marchés crypto sont très volatils**

## 🔄 Prochaines étapes

Pour passer au trading en réel :

1. **Créer un compte API** sur votre exchange
2. **Ajouter les clés API** dans un fichier `.env` :
   ```
   EXCHANGE_API_KEY=votre_clé
   EXCHANGE_API_SECRET=votre_secret
   ```
3. **Modifier `dataFetcher.js`** pour inclure les credentials
4. **Implémenter l'exécution d'ordres** avec `exchange.createOrder()`
5. **Ajouter la gestion des erreurs** et reconnexions
6. **Mettre en place des alertes** (email, Telegram, etc.)

## 🆕 Nouveautés (Dernière mise à jour)

### ⭐ Gestion des périodes
- **Paramètre `period`** : Configurez la durée du backtest (`'1d'`, `'7d'`, `'1M'`, `'3M'`, etc.)
- **Calcul automatique** : Le nombre de bougies est calculé automatiquement
- **Affichage** : Nombre de jours affiché dans les statistiques
- **Scripts CLI** : `backtest_custom.js` et `test_periods.js`
- **Documentation** : Guide complet dans `PERIODS.md`

### 💰 Gestion des commissions
- **Calcul réaliste** : Frais d'entrée + sortie pour chaque trade
- **Configurable** : Adaptez aux frais de votre exchange (Binance, Kraken, etc.)
- **Affichage détaillé** : P&L brut, commissions, P&L net
- **Impact visible** : Comparez les résultats avec/sans frais
- **Documentation** : Guide complet dans `COMMISSIONS.md`

### 📊 Récupération de données améliorée
- **Multi-batch** : Récupération automatique de >1000 bougies
- **Optimisé** : Gestion du rate limit des exchanges
- **Flexible** : Support de toutes les périodes longues (3M, 6M, 1y)

### 🗄️ Système de cache
- **Cache intelligent** : Sauvegarde automatique des données OHLCV
- **Accélération** : Backtests jusqu'à 90% plus rapides
- **Gestion facile** : Scripts npm pour stats/clean/clear
- **Configurable** : Durée de vie et dossier personnalisables
- **Documentation** : Guide complet dans `CACHE.md`

### 📚 Documentation enrichie
- **QUICK_START.md** : Démarrage en 5 minutes
- **PERIODS.md** : Guide complet des périodes
- **COMMISSIONS.md** : Guide des frais de trading
- **SUMMARY.md** : Résumé complet du projet
- **README.md** : Documentation mise à jour

### 🎨 Visualisation améliorée
- **8 cartes statistiques** : Période, Rendement, Capital, Trades, Win Rate, Commissions, Drawdown, P&L Moyen
- **Affichage des commissions** : Nouvelle carte dédiée
- **Période visible** : Durée du backtest affichée

## 📚 Documentation complète

- **README.md** (ce fichier) : Vue d'ensemble et référence
- **QUICK_START.md** : Démarrage rapide en 5 minutes
- **GUIDE_PRATIQUE.md** : Guide détaillé étape par étape
- **PERIODS.md** : Tout sur les périodes de backtest
- **COMMISSIONS.md** : Tout sur les frais de trading
- **CACHE.md** : Tout sur le système de cache ⭐ NOUVEAU
- **SUMMARY.md** : Résumé complet du projet

## 📞 Support

Pour toute question ou amélioration, n'hésitez pas à ouvrir une issue !

## 📄 Licence

ISC

---

**Bon trading ! 🚀📈**
