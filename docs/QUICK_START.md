# ⚡ Quick Start - Bot Trading FVG

Guide de démarrage rapide en 5 minutes.

## 🚀 Installation

```bash
cd mon-bot-trading
npm install
```

## 🎯 Commandes principales

### Backtest standard (7 jours)
```bash
npm start
# ou
node main.js
```

### Backtest personnalisé
```bash
# Syntaxe: node examples/backtest_custom.js [période] [symbole]

# 1 jour sur BTC/USDT
node examples/backtest_custom.js 1d BTC/USDT

# 1 mois sur ETH/USDT
node examples/backtest_custom.js 1M ETH/USDT

# 3 mois sur SOL/USDT
node examples/backtest_custom.js 3M SOL/USDT
```

### Comparer plusieurs périodes
```bash
npm run test:periods
```

## 📊 Périodes disponibles

| Code | Durée | Usage |
|------|-------|-------|
| `1d` | 1 jour | Tests rapides |
| `7d` | 7 jours | **Recommandé** |
| `14d` | 14 jours | Tests approfondis |
| `1M` | 1 mois | Validation robuste |
| `3M` | 3 mois | Analyse complète |
| `6M` | 6 mois | Long terme |
| `1y` | 1 an | Très long terme |

## ⚙️ Configuration rapide

Éditez `main.js` :

```javascript
const config = {
  symbol: 'BTC/USDT',        // Paire à trader
  period: '7d',               // Période du backtest
  initialCapital: 10000,      // Capital de départ
  strategyConfig: {
    higherTimeframe: '1h',    // Timeframe principal
    lowerTimeframe: '1m',     // Timeframe d'entrée
    riskRewardRatio: 2,       // Ratio Risk/Reward
    stopLossPercent: 0.5      // Stop Loss en %
  }
};
```

## 📈 Résultats

Après l'exécution, ouvrez dans votre navigateur :
```
backtest_results.html
```

## 🎨 Exemples

### Test rapide
```bash
node examples/backtest_custom.js 1d BTC/USDT
```

### Test standard
```bash
node examples/backtest_custom.js 7d BTC/USDT
```

### Test robuste
```bash
node examples/backtest_custom.js 1M ETH/USDT
```

### Comparer 4 périodes
```bash
npm run test:periods
```

## 📚 Documentation complète

- **README.md** : Documentation complète
- **GUIDE_PRATIQUE.md** : Guide détaillé étape par étape
- **PERIODS.md** : Guide des périodes de backtest

## 🆘 Problèmes courants

### Erreur "Cannot find module"
```bash
npm install
```

### Rate limit exceeded
Attendez quelques secondes entre les requêtes ou augmentez le délai dans `dataFetcher.js`.

### Aucun FVG détecté
Essayez une période plus longue ou un autre symbole.

## ✅ Checklist

- [ ] Node.js installé
- [ ] `npm install` exécuté
- [ ] Premier backtest lancé
- [ ] Graphique visualisé
- [ ] Configuration personnalisée testée

---

**C'est parti ! 🚀**
