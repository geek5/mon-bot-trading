# 📘 Guide Pratique - Bot de Trading FVG

Guide complet pour comprendre et utiliser le bot de trading FVG étape par étape.

## 🎯 Objectif

Créer un bot qui :
1. Détecte les Fair Value Gaps (FVG) sur le graphique 1H
2. Attend que le prix entre dans ce FVG
3. Bascule sur le graphique 1M pour trouver un setup d'entrée
4. Exécute des trades automatiquement
5. Affiche les résultats avec des graphiques interactifs

---

## 📚 Partie 1 : Comprendre les Fair Value Gaps (FVG)

### Qu'est-ce qu'un FVG ?

Un **Fair Value Gap** est un déséquilibre de prix qui se forme quand le marché se déplace trop rapidement, laissant un "gap" (écart) dans le carnet d'ordres.

### Détection d'un FVG

Pour détecter un FVG, on analyse **3 bougies consécutives** :

```
Bougie 0 (i-2) : La plus ancienne
Bougie 1 (i-1) : Celle du milieu
Bougie 2 (i)   : La plus récente
```

#### FVG Bullish (Haussier)

Se forme quand : `high[i-2] < low[i]`

```
Prix
 │
 │     ┌─────┐
 │     │  2  │ ← Bougie actuelle (low = 105)
 │     └─────┘
 │              ← GAP = Zone FVG (100-105)
 │  ┌──────┐
 │  │  1   │
 │  └──────┘
 │ ┌────┐
 │ │ 0  │ ← Bougie i-2 (high = 100)
 │ └────┘
 └────────────→ Temps
```

**Interprétation** : Le prix a "sauté" de 100 à 105, créant une zone de déséquilibre. Le marché reviendra souvent combler ce gap.

#### FVG Bearish (Baissier)

Se forme quand : `low[i-2] > high[i]`

```
Prix
 │
 │ ┌────┐
 │ │ 0  │ ← Bougie i-2 (low = 105)
 │ └────┘
 │  ┌──────┐
 │  │  1   │
 │  └──────┘
 │              ← GAP = Zone FVG (100-105)
 │     ┌─────┐
 │     │  2  │ ← Bougie actuelle (high = 100)
 │     └─────┘
 └────────────→ Temps
```

### Code de détection

```javascript
// Exemple simplifié
function detectBullishFVG(candle0, candle1, candle2) {
  if (candle0.high < candle2.low) {
    return {
      type: 'bullish',
      top: candle2.low,
      bottom: candle0.high
    };
  }
  return null;
}
```

---

## 🔧 Partie 2 : Installation et Configuration

### Étape 1 : Vérifier Node.js

```bash
node --version  # Doit être 14+
npm --version
```

### Étape 2 : Installer les dépendances

```bash
cd mon-bot-trading
npm install
```

Dépendances installées :
- **ccxt** : Connexion aux exchanges
- **plotly** : Génération de graphiques
- **winston** : Logging
- **technicalindicators** : Indicateurs techniques

### Étape 3 : Structure des fichiers

```
mon-bot-trading/
├── main.js              ← Exécuter ce fichier
├── dataFetcher.js       ← Récupère les données
├── fvgDetector.js       ← Détecte les FVG
├── fvgStrategy.js       ← Logique de trading
├── backtester.js        ← Simule les trades
├── visualizer.js        ← Génère les graphiques
└── package.json
```

---

## 🚀 Partie 3 : Exécution du Backtest

### Étape 1 : Lancer le backtest

```bash
node main.js
```

### Étape 2 : Comprendre la sortie console

```
🚀 Démarrage du backtest...
Symbol: BTC/USDT
Capital initial: 10000 USDT

📥 Récupération des données 1H...
✓ 500 bougies récupérées

🔍 Analyse du timeframe 1H...

📊 FVG 1H détecté:
🟢 FVG BULLISH
   Date: 2024-10-01T12:00:00.000Z
   Zone: 62500.00 - 63000.00
   Rempli: Non

📥 Récupération des données 1M...
✓ 1000 bougies récupérées

📊 Simulation du trading...

🎯 Prix entré dans le FVG 1H à 62750.00

✅ Setup LONG détecté (FVG 1H + FVG 1M bullish)
🟢 FVG BULLISH
   Date: 2024-10-01T14:23:00.000Z
   Zone: 62700.00 - 62750.00
   Rempli: Non

🔔 LONG ouvert à 62750.00
   SL: 62437.50
   TP: 63375.00

✅ LONG fermé à 63375.00 (TAKE_PROFIT)
   P&L: 625.00 (0.99%)

💰 Capital actuel: 10625.00 USDT

==================================================
📈 RÉSULTATS DU BACKTEST
==================================================
Capital initial:     10000.00 USDT
Capital final:       10625.00 USDT
Rendement total:     6.25%
P&L total:           625.00 USDT
Drawdown max:        2.50%

Nombre de trades:    3
Trades gagnants:     2
Trades perdants:     1
Win rate:            66.67%
P&L moyen/trade:     208.33 USDT
==================================================
```

### Étape 3 : Ouvrir le graphique

```bash
# Le fichier backtest_results.html a été généré
# Ouvrez-le dans votre navigateur
firefox backtest_results.html
# ou
google-chrome backtest_results.html
```

---

## 📊 Partie 4 : Comprendre la Stratégie

### Flux de la stratégie

```
┌─────────────────────────────────────────────────┐
│ 1. ANALYSE TIMEFRAME SUPÉRIEUR (1H)            │
│    - Récupérer 500 bougies 1H                  │
│    - Détecter tous les FVG                     │
│    - Garder le dernier FVG non rempli          │
└────────────────┬────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────┐
│ 2. ATTENDRE L'ENTRÉE DANS LE FVG 1H            │
│    - Surveiller le prix en temps réel          │
│    - Vérifier si prix entre dans la zone FVG   │
└────────────────┬────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────┐
│ 3. BASCULER SUR TIMEFRAME INFÉRIEUR (1M)       │
│    - Récupérer les bougies 1M récentes         │
│    - Détecter les FVG sur 1M                   │
└────────────────┬────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────┐
│ 4. VÉRIFIER L'ALIGNEMENT                       │
│    - FVG 1H bullish + FVG 1M bullish = LONG    │
│    - FVG 1H bearish + FVG 1M bearish = SHORT   │
└────────────────┬────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────┐
│ 5. EXÉCUTER LE TRADE                           │
│    - Entry : Prix actuel                       │
│    - Stop Loss : Bottom du FVG - 0.5%          │
│    - Take Profit : Entry + (Entry-SL) × 2      │
└────────────────┬────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────┐
│ 6. GÉRER LA POSITION                           │
│    - Surveiller chaque bougie 1M               │
│    - Fermer si SL ou TP touché                 │
│    - Enregistrer le résultat                   │
└─────────────────────────────────────────────────┘
```

### Exemple concret

#### Situation initiale (1H)

```
BTC/USDT - Graphique 1H
Prix actuel : 61000 USDT

Bougies récentes :
[497] 2024-10-01 09:00 | O: 60500 H: 60800 L: 60400 C: 60700
[498] 2024-10-01 10:00 | O: 60700 H: 61500 L: 60600 C: 61400
[499] 2024-10-01 11:00 | O: 61400 H: 63200 L: 61300 C: 63000

FVG détecté entre [497] et [499] :
- Type : Bullish
- Bottom : 60800 (high de [497])
- Top : 61300 (low de [499])
```

#### Le prix entre dans le FVG

```
Prix actuel : 61100 USDT
→ 61100 est entre 60800 et 61300
→ ✅ Condition remplie, basculer sur 1M
```

#### Analyse sur 1M

```
BTC/USDT - Graphique 1M
Bougies récentes dans la zone FVG :

[95] 14:20 | O: 61150 H: 61180 L: 61140 C: 61160
[96] 14:21 | O: 61160 H: 61250 L: 61155 C: 61240
[97] 14:22 | O: 61240 H: 61300 L: 61235 C: 61280

FVG 1M détecté entre [95] et [97] :
- Type : Bullish (aligné avec FVG 1H ✅)
- Bottom : 61180
- Top : 61235
```

#### Signal de trade généré

```
✅ SIGNAL LONG
Entry Price : 61280 USDT
Stop Loss   : 61180 - 0.5% = 60874 USDT
Risk        : 61280 - 60874 = 406 USDT
Take Profit : 61280 + (406 × 2) = 62092 USDT
Risk/Reward : 1:2
```

#### Résultat

```
Le prix monte et touche le TP à 62092 USDT
P&L : 62092 - 61280 = 812 USDT
Rendement : (812 / 61280) × 100 = 1.32%
```

---

## 🎨 Partie 5 : Interpréter les Graphiques

### Graphique de prix

Le graphique HTML généré contient :

#### 1. Chandeliers japonais
- **Vert** : Bougie haussière (close > open)
- **Rouge** : Bougie baissière (close < open)

#### 2. Zones FVG
- **Rectangle vert clair** : FVG bullish (zone d'achat)
- **Rectangle rouge clair** : FVG bearish (zone de vente)
- **Lignes pointillées** : Limites du FVG 1H principal

#### 3. Marqueurs de trades
- **Triangle vert vers le haut** (▲) : Entrée LONG
- **Triangle rouge vers le bas** (▼) : Entrée SHORT
- **Croix verte** (✕) : Sortie profitable
- **Croix rouge** (✕) : Sortie en perte
- **Ligne reliant entrée/sortie** : Durée du trade

#### 4. Courbe d'equity
- Graphique en bas montrant l'évolution du capital
- Permet de voir les périodes de gains/pertes

### Interactivité

Le graphique Plotly est interactif :
- **Zoom** : Cliquer-glisser sur une zone
- **Pan** : Maintenir et déplacer
- **Hover** : Survoler pour voir les détails
- **Reset** : Double-clic pour réinitialiser

---

## ⚙️ Partie 6 : Personnalisation

### Changer la paire de trading

```javascript
// Dans main.js
const config = {
  symbol: 'ETH/USDT',  // Au lieu de BTC/USDT
  // ...
};
```

### Changer les timeframes

```javascript
const config = {
  strategyConfig: {
    higherTimeframe: '4h',  // Au lieu de 1h
    lowerTimeframe: '15m',  // Au lieu de 1m
    // ...
  }
};
```

Timeframes disponibles : `'1m'`, `'5m'`, `'15m'`, `'30m'`, `'1h'`, `'4h'`, `'1d'`

### Ajuster le Risk/Reward

```javascript
const config = {
  strategyConfig: {
    riskRewardRatio: 3,  // TP = 3 × SL (au lieu de 2)
    stopLossPercent: 1.0,  // SL à 1% (au lieu de 0.5%)
  }
};
```

### Changer le capital initial

```javascript
const config = {
  initialCapital: 50000,  // 50,000 USDT au lieu de 10,000
};
```

---

## 🔍 Partie 7 : Utilisation Avancée

### Test sur plusieurs paires

```javascript
// test_multiple.js
const Backtester = require('./backtester');
const Visualizer = require('./visualizer');

async function testMultiple() {
  const symbols = ['BTC/USDT', 'ETH/USDT', 'SOL/USDT'];
  
  for (const symbol of symbols) {
    console.log(`\n${'='.repeat(50)}`);
    console.log(`Testing ${symbol}`);
    console.log('='.repeat(50));
    
    const backtester = new Backtester({
      symbol: symbol,
      initialCapital: 10000
    });
    
    const results = await backtester.run();
    Visualizer.generateChart(results, `${symbol.replace('/', '_')}_results.html`);
  }
}

testMultiple();
```

### Optimisation des paramètres

```javascript
// optimize.js
const Backtester = require('./backtester');

async function optimize() {
  const riskRewards = [1.5, 2, 2.5, 3];
  const stopLosses = [0.3, 0.5, 0.8, 1.0];
  
  let bestConfig = null;
  let bestReturn = -Infinity;
  
  for (const rr of riskRewards) {
    for (const sl of stopLosses) {
      const backtester = new Backtester({
        symbol: 'BTC/USDT',
        initialCapital: 10000,
        strategyConfig: {
          riskRewardRatio: rr,
          stopLossPercent: sl
        }
      });
      
      const results = await backtester.run();
      
      if (results.totalReturn > bestReturn) {
        bestReturn = results.totalReturn;
        bestConfig = { rr, sl };
      }
      
      console.log(`RR: ${rr}, SL: ${sl}% → Return: ${results.totalReturn.toFixed(2)}%`);
    }
  }
  
  console.log(`\nMeilleure config: RR=${bestConfig.rr}, SL=${bestConfig.sl}%`);
  console.log(`Rendement: ${bestReturn.toFixed(2)}%`);
}

optimize();
```

### Détection manuelle de FVG

```javascript
// detect_fvg.js
const DataFetcher = require('./dataFetcher');
const FVGDetector = require('./fvgDetector');

async function detectAndLog() {
  const fetcher = new DataFetcher();
  const ohlcv = await fetcher.fetchCandles('BTC/USDT', '1h', 200);
  const candles = fetcher.formatCandles(ohlcv);
  
  const fvgs = FVGDetector.detectFVGs(candles);
  
  console.log(`\n${fvgs.length} FVG détectés sur les 200 dernières heures\n`);
  
  // Afficher les 5 derniers
  fvgs.slice(-5).forEach((fvg, idx) => {
    console.log(`\n--- FVG #${idx + 1} ---`);
    FVGDetector.logFVG(fvg);
  });
  
  // Statistiques
  const bullish = fvgs.filter(f => f.type === 'bullish').length;
  const bearish = fvgs.filter(f => f.type === 'bearish').length;
  
  console.log(`\nStatistiques:`);
  console.log(`Bullish: ${bullish} (${(bullish/fvgs.length*100).toFixed(1)}%)`);
  console.log(`Bearish: ${bearish} (${(bearish/fvgs.length*100).toFixed(1)}%)`);
}

detectAndLog();
```

---

## 🐛 Partie 8 : Dépannage

### Erreur : "Cannot find module 'ccxt'"

```bash
npm install ccxt
```

### Erreur : "Rate limit exceeded"

L'exchange limite le nombre de requêtes. Solution :

```javascript
// Dans dataFetcher.js, augmenter le délai
await this.sleep(2000); // 2 secondes au lieu de 1
```

### Aucun FVG détecté

Causes possibles :
1. Pas assez de bougies récupérées
2. Marché trop stable (pas de gaps)
3. Timeframe inadapté

Solution : Essayer un autre timeframe ou augmenter le nombre de bougies.

### Graphique ne s'affiche pas

Vérifiez que `backtest_results.html` a bien été créé :

```bash
ls -lh backtest_results.html
```

Ouvrez-le directement dans le navigateur.

---

## 📈 Partie 9 : Passer au Trading Réel

### ⚠️ ATTENTION

**NE JAMAIS trader en réel sans avoir :**
1. Testé en simulation pendant plusieurs semaines
2. Compris tous les risques
3. Utilisé un capital que vous pouvez perdre

### Étapes pour le trading réel

#### 1. Créer un compte API

Sur Binance (exemple) :
1. Aller dans "API Management"
2. Créer une nouvelle API Key
3. Activer uniquement "Enable Spot & Margin Trading"
4. Sauvegarder la clé et le secret

#### 2. Configurer les credentials

Créer un fichier `.env` :

```bash
# .env
EXCHANGE_API_KEY=votre_clé_api_ici
EXCHANGE_API_SECRET=votre_secret_ici
```

#### 3. Modifier dataFetcher.js

```javascript
require('dotenv').config();

class DataFetcher {
  constructor(exchangeName = 'binance') {
    this.exchange = new ccxt[exchangeName]({
      apiKey: process.env.EXCHANGE_API_KEY,
      secret: process.env.EXCHANGE_API_SECRET,
      enableRateLimit: true,
    });
  }
  
  // Ajouter une méthode pour passer des ordres
  async createOrder(symbol, type, side, amount, price = undefined) {
    try {
      const order = await this.exchange.createOrder(
        symbol,
        type,    // 'market' ou 'limit'
        side,    // 'buy' ou 'sell'
        amount,
        price
      );
      console.log('✅ Ordre créé:', order.id);
      return order;
    } catch (error) {
      console.error('❌ Erreur ordre:', error.message);
      throw error;
    }
  }
}
```

#### 4. Créer un bot en temps réel

```javascript
// live_bot.js
const DataFetcher = require('./dataFetcher');
const FVGStrategy = require('./fvgStrategy');

class LiveBot {
  constructor(config) {
    this.config = config;
    this.fetcher = new DataFetcher();
    this.strategy = new FVGStrategy(config.strategyConfig);
    this.isRunning = false;
  }
  
  async start() {
    console.log('🤖 Bot démarré en mode LIVE');
    this.isRunning = true;
    
    // Boucle principale
    while (this.isRunning) {
      try {
        await this.tick();
        await this.sleep(60000); // Vérifier toutes les minutes
      } catch (error) {
        console.error('Erreur:', error.message);
      }
    }
  }
  
  async tick() {
    // 1. Récupérer les dernières bougies
    const candles1h = await this.fetcher.fetchCandles(
      this.config.symbol,
      '1h',
      100
    );
    
    // 2. Analyser et trader
    // ... (logique similaire au backtester)
  }
  
  stop() {
    this.isRunning = false;
    console.log('🛑 Bot arrêté');
  }
  
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Utilisation
const bot = new LiveBot({
  symbol: 'BTC/USDT',
  strategyConfig: {
    higherTimeframe: '1h',
    lowerTimeframe: '1m',
    riskRewardRatio: 2,
    stopLossPercent: 0.5
  }
});

bot.start();
```

---

## 📚 Ressources Supplémentaires

### Documentation

- [CCXT Documentation](https://docs.ccxt.com/)
- [Plotly.js Documentation](https://plotly.com/javascript/)
- [Binance API](https://binance-docs.github.io/apidocs/)

### Concepts de trading

- **FVG (Fair Value Gap)** : Déséquilibre de prix
- **Risk/Reward** : Ratio risque/récompense
- **Drawdown** : Perte maximale depuis un pic
- **Win Rate** : Pourcentage de trades gagnants

### Améliorations possibles

1. **Filtres supplémentaires** : Volume, RSI, MACD
2. **Trailing Stop** : Stop Loss qui suit le prix
3. **Gestion de position** : Pyramiding, scaling out
4. **Alertes** : Notifications Telegram/Email
5. **Dashboard** : Interface web en temps réel

---

## ✅ Checklist de démarrage

- [ ] Node.js installé (v14+)
- [ ] Dépendances installées (`npm install`)
- [ ] Compréhension des FVG
- [ ] Premier backtest exécuté (`node main.js`)
- [ ] Graphique visualisé dans le navigateur
- [ ] Paramètres personnalisés testés
- [ ] Résultats analysés et compris

---

## 🎓 Conclusion

Vous avez maintenant un bot de trading complet avec :

✅ Détection automatique des FVG  
✅ Stratégie multi-timeframe  
✅ Backtest avec métriques  
✅ Visualisation interactive  
✅ Code modulaire et extensible  

**Prochaine étape** : Tester différentes configurations et comprendre ce qui fonctionne le mieux pour votre style de trading !

---

**Bon trading ! 🚀📈**
