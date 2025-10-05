# 🗄️ Guide du Système de Cache

Le bot intègre un système de cache intelligent pour sauvegarder les données OHLCV localement et accélérer les backtests.

## 🎯 Pourquoi utiliser le cache ?

### Avantages

✅ **Vitesse** : Pas besoin de télécharger les mêmes données plusieurs fois  
✅ **Rate Limit** : Évite de dépasser les limites de l'API de l'exchange  
✅ **Offline** : Possibilité de travailler sans connexion  
✅ **Économie** : Moins de requêtes API = moins de bande passante  

### Exemple de gain

**Sans cache :**
```
Backtest 1 : 30 secondes (téléchargement)
Backtest 2 : 30 secondes (téléchargement)
Backtest 3 : 30 secondes (téléchargement)
Total : 90 secondes
```

**Avec cache :**
```
Backtest 1 : 30 secondes (téléchargement + mise en cache)
Backtest 2 : 2 secondes (lecture du cache)
Backtest 3 : 2 secondes (lecture du cache)
Total : 34 secondes
```

**Gain : 62% plus rapide !**

## ⚙️ Configuration

### Configuration par défaut

Le cache est **activé automatiquement** avec ces paramètres :

```javascript
{
  enabled: true,           // Cache activé
  cacheDir: './cache',     // Dossier de stockage
  maxAge: 3600000         // Durée de vie : 1 heure (en ms)
}
```

### Personnaliser la configuration

Dans `main.js` ou vos scripts :

```javascript
const DataFetcher = require('./dataFetcher');

// Configuration personnalisée du cache
const fetcher = new DataFetcher('binance', {
  enabled: true,
  cacheDir: './my-cache',
  maxAge: 7200000  // 2 heures
});
```

### Désactiver le cache

```javascript
const fetcher = new DataFetcher('binance', {
  enabled: false
});
```

## 📊 Fonctionnement

### 1. Clé de cache unique

Chaque requête génère une clé unique basée sur :
- Symbole (`BTC/USDT`)
- Timeframe (`1h`, `1m`)
- Nombre de bougies (`1000`)
- Timestamp de début (`since`)

**Exemple :**
```
BTC/USDT + 1h + 1000 + latest → MD5 → a3f5c8d9e2b1...
```

### 2. Vérification du cache

Avant chaque requête API :
1. Génération de la clé de cache
2. Vérification si le fichier existe
3. Vérification si le fichier n'est pas expiré
4. Si valide → lecture du cache
5. Sinon → requête API + sauvegarde

### 3. Stockage

Les données sont sauvegardées dans `./cache/` au format JSON :

```
cache/
├── a3f5c8d9e2b1.json  # BTC/USDT 1h
├── b7e2f4a8c3d5.json  # ETH/USDT 1m
└── c9d1e5b2a4f6.json  # SOL/USDT 4h
```

### 4. Expiration

Les fichiers expirent après `maxAge` (1 heure par défaut).

## 🛠️ Gestion du cache

### Via npm (recommandé)

```bash
# Afficher les statistiques
npm run cache:stats

# Nettoyer les fichiers expirés
npm run cache:clean

# Vider tout le cache
npm run cache:clear
```

### Via node

```bash
# Afficher les statistiques
node examples/manage_cache.js stats

# Nettoyer les fichiers expirés
node examples/manage_cache.js clean

# Vider tout le cache
node examples/manage_cache.js clear
```

### Dans le code

```javascript
const fetcher = new DataFetcher();

// Afficher les stats
fetcher.printCacheStats();

// Nettoyer les fichiers expirés
fetcher.cleanCache();

// Vider tout le cache
fetcher.clearCache();

// Obtenir les stats (objet)
const stats = fetcher.getCacheStats();
console.log(stats);
```

## 📈 Statistiques du cache

### Exemple de sortie

```
==================================================
📦 STATISTIQUES DU CACHE
==================================================
Fichiers totaux:     15
Fichiers valides:    12
Fichiers expirés:    3
Taille totale:       2.45 MB
Durée de vie:        60 minutes
==================================================
```

### Informations disponibles

- **Fichiers totaux** : Nombre de fichiers dans le cache
- **Fichiers valides** : Fichiers non expirés
- **Fichiers expirés** : Fichiers à nettoyer
- **Taille totale** : Espace disque utilisé
- **Durée de vie** : Temps avant expiration

## 🔍 Cas d'usage

### 1. Développement et tests

Pendant le développement, le cache accélère considérablement les tests :

```javascript
// Premier lancement : téléchargement
node main.js  // 30 secondes

// Lancements suivants : cache
node main.js  // 2 secondes
node main.js  // 2 secondes
```

### 2. Optimisation de paramètres

Tester différentes configurations sans retélécharger :

```javascript
// Test 1 : RR 2
node examples/backtest_custom.js 1M BTC/USDT  // Cache

// Test 2 : RR 3 (mêmes données)
// Modifier la config dans main.js
node main.js  // Utilise le cache → rapide
```

### 3. Comparaison de périodes

```bash
# Toutes les périodes utilisent le cache si disponible
npm run test:periods
```

### 4. Travail offline

Une fois les données en cache, vous pouvez travailler sans connexion :

```javascript
// Télécharger les données
node main.js

// Déconnecter internet
// Relancer → fonctionne avec le cache
node main.js
```

## ⚠️ Limitations et considérations

### 1. Données en temps réel

Le cache n'est **pas adapté** pour le trading en temps réel :
- Les données sont figées pendant `maxAge`
- Pour du live trading, désactivez le cache

```javascript
// Trading live : désactiver le cache
const fetcher = new DataFetcher('binance', {
  enabled: false
});
```

### 2. Espace disque

Le cache peut occuper de l'espace :
- ~100 KB par fichier (1000 bougies)
- 100 fichiers = ~10 MB
- Nettoyez régulièrement avec `npm run cache:clean`

### 3. Données obsolètes

Si le marché évolue rapidement :
- Réduire `maxAge` (ex: 30 minutes)
- Ou vider le cache : `npm run cache:clear`

### 4. Clés de cache

Deux requêtes avec des paramètres différents = 2 caches :
```javascript
// Cache 1
fetchCandles('BTC/USDT', '1h', 1000)

// Cache 2 (différent car limit différent)
fetchCandles('BTC/USDT', '1h', 500)
```

## 🎛️ Configuration avancée

### Durée de vie personnalisée

```javascript
const fetcher = new DataFetcher('binance', {
  maxAge: 1800000  // 30 minutes
});
```

### Dossier personnalisé

```javascript
const fetcher = new DataFetcher('binance', {
  cacheDir: '/tmp/trading-cache'
});
```

### Cache par environnement

```javascript
const isDev = process.env.NODE_ENV === 'development';

const fetcher = new DataFetcher('binance', {
  enabled: isDev,  // Cache uniquement en dev
  maxAge: isDev ? 7200000 : 300000  // 2h en dev, 5min en prod
});
```

## 🧹 Maintenance

### Nettoyage automatique

Le cache ne se nettoie **pas automatiquement**. Nettoyez régulièrement :

```bash
# Tous les jours
npm run cache:clean

# Ou avant un backtest important
npm run cache:clear
node main.js
```

### Surveillance de l'espace

```bash
# Vérifier la taille
npm run cache:stats

# Si trop gros (>100 MB)
npm run cache:clear
```

## 📊 Bonnes pratiques

### ✅ À faire

- Activer le cache en développement
- Nettoyer régulièrement les fichiers expirés
- Vider le cache avant un backtest sur données récentes
- Surveiller l'espace disque

### ❌ À éviter

- Utiliser le cache pour du trading live
- Garder des fichiers expirés trop longtemps
- Modifier manuellement les fichiers de cache
- Versionner le dossier `cache/` dans Git

## 🔧 Dépannage

### Le cache ne fonctionne pas

```javascript
// Vérifier que le cache est activé
const stats = fetcher.getCacheStats();
console.log(stats.enabled);  // Doit être true
```

### Données obsolètes

```bash
# Vider le cache
npm run cache:clear

# Relancer le backtest
node main.js
```

### Erreur de lecture/écriture

```bash
# Vérifier les permissions
ls -la cache/

# Recréer le dossier
rm -rf cache/
mkdir cache
```

### Cache trop volumineux

```bash
# Voir la taille
npm run cache:stats

# Nettoyer
npm run cache:clean

# Ou vider complètement
npm run cache:clear
```

## 📚 Exemples

### Exemple 1 : Backtest avec cache

```javascript
const Backtester = require('./backtester');

async function backtestWithCache() {
  // Le cache est activé par défaut
  const backtester = new Backtester({
    symbol: 'BTC/USDT',
    period: '1M'
  });
  
  // Premier run : téléchargement + cache
  console.time('Premier backtest');
  await backtester.run();
  console.timeEnd('Premier backtest');  // ~30s
  
  // Second run : lecture du cache
  console.time('Second backtest');
  await backtester.run();
  console.timeEnd('Second backtest');   // ~2s
}

backtestWithCache();
```

### Exemple 2 : Désactiver le cache

```javascript
const DataFetcher = require('./dataFetcher');

// Désactiver le cache
const fetcher = new DataFetcher('binance', {
  enabled: false
});

// Toujours télécharger les données fraîches
const candles = await fetcher.fetchCandles('BTC/USDT', '1h', 1000);
```

### Exemple 3 : Gestion programmatique

```javascript
const DataFetcher = require('./dataFetcher');

const fetcher = new DataFetcher();

// Afficher les stats
const stats = fetcher.getCacheStats();
console.log(`Cache: ${stats.totalFiles} fichiers, ${stats.totalSizeMB} MB`);

// Nettoyer si trop gros
if (stats.totalSize > 100 * 1024 * 1024) {  // 100 MB
  console.log('Cache trop volumineux, nettoyage...');
  fetcher.cleanCache();
}

// Vider si trop vieux
if (stats.expiredFiles > 10) {
  console.log('Trop de fichiers expirés, nettoyage...');
  fetcher.cleanCache();
}
```

## 🎓 Conclusion

Le système de cache est un outil puissant pour :

✅ Accélérer le développement  
✅ Économiser les requêtes API  
✅ Travailler offline  
✅ Optimiser les backtests  

**Utilisez-le intelligemment et nettoyez-le régulièrement !**

---

**Bon trading ! 🚀📈**
