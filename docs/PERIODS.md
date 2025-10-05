# 📅 Guide des Périodes de Backtest

Ce document explique comment utiliser le paramètre `period` pour contrôler la durée de vos backtests.

## 🎯 Périodes disponibles

| Code | Durée | Bougies 1H | Bougies 1M | Usage recommandé |
|------|-------|------------|------------|------------------|
| `1d` | 1 jour | 24 | 1,440 | Tests rapides, debug |
| `7d` | 7 jours | 168 | 10,080 | Tests hebdomadaires |
| `14d` | 14 jours | 336 | 20,160 | Tests bi-hebdomadaires |
| `1M` | 1 mois (30j) | 720 | 43,200 | Tests mensuels standard |
| `3M` | 3 mois (90j) | 2,160 | 129,600 | Tests trimestriels |
| `6M` | 6 mois (180j) | 4,320 | 259,200 | Tests semestriels |
| `1y` | 1 an (365j) | 8,760 | 525,600 | Tests annuels |

## 💡 Comment choisir la période ?

### Pour débuter (Tests rapides)
```javascript
period: '1d'  // 1 jour - Idéal pour tester votre configuration
```

### Pour valider la stratégie
```javascript
period: '7d'  // 7 jours - Bon équilibre entre rapidité et fiabilité
```

### Pour des résultats robustes
```javascript
period: '1M'  // 1 mois - Recommandé pour des résultats significatifs
```

### Pour une analyse approfondie
```javascript
period: '3M'  // 3 mois - Capture différentes conditions de marché
```

## 🚀 Exemples d'utilisation

### 1. Configuration dans main.js

```javascript
const config = {
  symbol: 'BTC/USDT',
  period: '1M',  // ← Changer ici
  initialCapital: 10000,
  strategyConfig: {
    higherTimeframe: '1h',
    lowerTimeframe: '1m',
    riskRewardRatio: 2,
    stopLossPercent: 0.5
  }
};
```

### 2. Via ligne de commande

```bash
# Test rapide sur 1 jour
node examples/backtest_custom.js 1d BTC/USDT

# Test standard sur 7 jours
node examples/backtest_custom.js 7d BTC/USDT

# Test approfondi sur 1 mois
node examples/backtest_custom.js 1M BTC/USDT

# Test long terme sur 3 mois
node examples/backtest_custom.js 3M ETH/USDT
```

### 3. Comparer plusieurs périodes

```bash
# Lance automatiquement des tests sur 1d, 7d, 14d et 1M
npm run test:periods
```

## ⚡ Performance et limites

### Limites des exchanges

La plupart des exchanges limitent le nombre de bougies récupérables :
- **Binance** : ~1000 bougies par requête
- **Kraken** : ~720 bougies par requête

Le bot gère automatiquement ces limites.

### Temps d'exécution estimé

| Période | Temps approximatif | Données téléchargées |
|---------|-------------------|----------------------|
| 1d | ~5-10 secondes | ~2 MB |
| 7d | ~10-20 secondes | ~5 MB |
| 1M | ~20-40 secondes | ~10 MB |
| 3M | ~1-2 minutes | ~30 MB |

*Note : Dépend de votre connexion et du rate limit de l'exchange*

## 🎨 Impact sur les résultats

### Période courte (1d - 7d)
- ✅ Rapide à tester
- ✅ Bon pour le debug
- ⚠️ Peu de trades
- ⚠️ Résultats moins fiables

### Période moyenne (14d - 1M)
- ✅ Bon équilibre
- ✅ Nombre de trades significatif
- ✅ Capture plusieurs cycles de marché
- ✅ **Recommandé pour la plupart des cas**

### Période longue (3M - 1y)
- ✅ Résultats très robustes
- ✅ Capture bull/bear markets
- ⚠️ Plus lent à exécuter
- ⚠️ Peut nécessiter plusieurs requêtes API

## 📊 Exemple de comparaison

Résultat typique d'un test multi-périodes :

```
Période | Jours | Return | Trades | Win Rate | Drawdown
--------|-------|--------|--------|----------|----------
1d      |   1.0 |  +2.5% |      2 |    50.0% |     1.2%
7d      |   7.0 |  +8.3% |      8 |    62.5% |     3.5%
14d     |  14.0 | +12.1% |     15 |    60.0% |     5.2%
1M      |  30.0 | +18.7% |     32 |    65.6% |     8.1%
```

**Observation** : Plus la période est longue, plus les statistiques sont fiables.

## 🔧 Personnalisation avancée

### Ajouter une nouvelle période

Modifiez `backtester.js` :

```javascript
periodToCandles(period, timeframe) {
  const periodMap = {
    '1d': 1,
    '7d': 7,
    '14d': 14,
    '1M': 30,
    '2M': 60,      // ← Ajouter ici
    '3M': 90,
    '6M': 180,
    '1y': 365
  };
  // ...
}
```

### Utiliser des dates spécifiques

Pour tester une période précise (ex: crash de mars 2020) :

```javascript
const config = {
  symbol: 'BTC/USDT',
  startDate: new Date('2020-03-01'),
  endDate: new Date('2020-03-31'),
  // period sera ignoré si startDate/endDate sont définis
  initialCapital: 10000,
  // ...
};
```

*Note : Cette fonctionnalité nécessite une implémentation supplémentaire*

## 💡 Recommandations

### Pour le développement
```javascript
period: '1d'  // Tests rapides pendant le développement
```

### Pour la validation
```javascript
period: '7d'  // Validation de la stratégie
```

### Pour la production
```javascript
period: '1M'  // Avant de passer en live
```

### Pour l'optimisation
```bash
npm run test:periods  # Comparer plusieurs périodes
```

## ⚠️ Points d'attention

1. **Rate Limits** : Les périodes longues peuvent déclencher les limites de l'API
2. **Mémoire** : Les périodes très longues consomment plus de RAM
3. **Fiabilité** : Toujours tester sur au moins 7 jours minimum
4. **Conditions de marché** : Une période doit inclure différentes conditions (hausse, baisse, range)

## 🎯 Workflow recommandé

```bash
# 1. Test rapide pour vérifier que tout fonctionne
node examples/backtest_custom.js 1d BTC/USDT

# 2. Test sur une semaine pour valider
node examples/backtest_custom.js 7d BTC/USDT

# 3. Test sur un mois pour des résultats robustes
node examples/backtest_custom.js 1M BTC/USDT

# 4. Comparer plusieurs périodes
npm run test:periods

# 5. Si satisfait, tester sur 3 mois
node examples/backtest_custom.js 3M BTC/USDT
```

---

**Bon trading ! 🚀📈**
