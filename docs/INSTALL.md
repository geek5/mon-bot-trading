# 🚀 Guide d'Installation Complet

## 📋 Prérequis

- **Node.js** : Version 16 ou supérieure
- **npm** : Gestionnaire de paquets Node.js
- **Connexion internet** : Pour télécharger les données de marché

## 🔧 Installation

### 1. Vérifier Node.js

```bash
node --version
# Doit afficher v16.x.x ou supérieur

npm --version
# Doit afficher 8.x.x ou supérieur
```

### 2. Installer les dépendances

```bash
npm install
```

Cela installera :
- `ccxt` - Connexion aux exchanges
- `express` - Serveur web
- `socket.io` - WebSocket temps réel
- Et toutes les autres dépendances

### 3. Vérifier l'installation

```bash
node test_installation.js
```

Ce script vérifie que tous les fichiers sont présents.

## ✅ Test Rapide

### Test 1 : Backtest Simple

```bash
npm start
```

Cela lance un backtest sur 7 jours de BTC/USDT.

**Résultat attendu** :
- Téléchargement des données
- Exécution du backtest
- Génération de `backtest_results.html`
- Affichage des statistiques dans la console

### Test 2 : Simulation Temps Réel

```bash
npm run live
```

Puis ouvrez http://localhost:3000 dans votre navigateur.

**Résultat attendu** :
- Page web avec 2 graphiques
- Boutons de contrôle (Play, Pause, Reset)
- Slider de vitesse

## 🐛 Dépannage

### Erreur : "Cannot find module"

```bash
# Réinstaller les dépendances
rm -rf node_modules
npm install
```

### Erreur : "EACCES: permission denied"

```bash
# Sur Linux/Mac
sudo npm install

# Ou changer les permissions
sudo chown -R $USER:$USER .
```

### Erreur : "Port 3000 already in use"

```bash
# Trouver et tuer le processus
lsof -i :3000
kill -9 <PID>

# Ou changer le port dans live.js
port: 3001
```

### Graphiques ne s'affichent pas

1. Vérifier la console du navigateur (F12)
2. Vider le cache (Ctrl+F5)
3. Vérifier que Lightweight Charts est chargé

### Pas de données

1. Vérifier la connexion internet
2. Vérifier que CCXT peut accéder à Binance
3. Essayer un autre exchange

## 📁 Structure après Installation

```
mon-bot-trading/
├── node_modules/          ✅ Créé après npm install
├── cache/                 ✅ Créé automatiquement
├── backtest_results.html  ✅ Créé après npm start
├── main.js
├── live.js
├── package.json
└── ... (autres fichiers)
```

## 🎯 Commandes Principales

```bash
# Backtest
npm start                              # Standard (7 jours)
node examples/backtest_custom.js 1M    # 1 mois
npm run test:periods                   # Comparer périodes

# Simulation
npm run live                           # Temps réel

# Cache
npm run cache:stats                    # Statistiques
npm run cache:clean                    # Nettoyer
npm run cache:clear                    # Vider

# Utilitaires
node examples/show_fvgs.js BTC/USDT 1h 200  # Voir FVG
node test_installation.js              # Vérifier installation
```

## 🔐 Configuration API (Optionnel)

Pour le trading réel (pas le backtest), créez un fichier `.env` :

```bash
# .env
EXCHANGE=binance
API_KEY=votre_clé_api
API_SECRET=votre_secret_api
```

**⚠️ ATTENTION** : Ne commitez JAMAIS vos clés API !

## 📊 Premier Backtest

### Étape par étape

1. **Lancer le backtest**
   ```bash
   npm start
   ```

2. **Attendre le téléchargement**
   ```
   📥 Chargement des données...
   ✅ 168 bougies 1H chargées
   ✅ 10080 bougies 1M chargées
   ```

3. **Voir les résultats**
   ```
   ==================================================
   📈 RÉSULTATS DU BACKTEST
   ==================================================
   Période:             7.00 jours
   Capital initial:     10000.00 USDT
   Capital final:       10460.00 USDT
   Rendement total:     4.60%
   ...
   ```

4. **Ouvrir le graphique**
   ```bash
   # Ouvrir backtest_results.html dans le navigateur
   firefox backtest_results.html
   # ou
   google-chrome backtest_results.html
   ```

## 🎮 Première Simulation

### Étape par étape

1. **Lancer le serveur**
   ```bash
   npm run live
   ```

2. **Ouvrir le navigateur**
   ```
   http://localhost:3000
   ```

3. **Utiliser les contrôles**
   - Cliquer sur **▶️ Démarrer**
   - Ajuster la vitesse avec le slider
   - Observer les graphiques

4. **Voir les ordres**
   - Les ordres apparaissent automatiquement
   - Ligne rouge = Stop Loss
   - Ligne verte = Take Profit
   - Ligne bleue = Entrée

## 📚 Documentation

Après l'installation, consultez :

1. **QUICK_START.md** - Démarrage rapide
2. **README.md** - Documentation complète
3. **GUIDE_PRATIQUE.md** - Guide détaillé
4. **PERIODS.md** - Guide des périodes
5. **COMMISSIONS.md** - Guide des commissions
6. **CACHE.md** - Guide du cache
7. **LIVE_SIMULATION.md** - Guide simulation
8. **CHANGELOG.md** - Historique des changements

## ✅ Checklist d'Installation

- [ ] Node.js installé (v16+)
- [ ] npm installé
- [ ] Dépendances installées (`npm install`)
- [ ] Test d'installation réussi (`node test_installation.js`)
- [ ] Premier backtest réussi (`npm start`)
- [ ] Graphique généré (`backtest_results.html`)
- [ ] Simulation lancée (`npm run live`)
- [ ] Graphiques affichés dans le navigateur

## 🎓 Prochaines Étapes

Une fois l'installation terminée :

1. **Tester différentes périodes**
   ```bash
   npm run test:periods
   ```

2. **Optimiser les paramètres**
   - Modifier `main.js`
   - Ajuster `riskRewardRatio`, `stopLossPercent`, etc.

3. **Analyser les résultats**
   - Ouvrir les graphiques HTML
   - Étudier les trades
   - Identifier les patterns

4. **Lire la documentation**
   - Comprendre la stratégie FVG
   - Apprendre les concepts (CHoCH, etc.)

## 🆘 Support

Si vous rencontrez des problèmes :

1. Vérifier les logs dans la console
2. Lire les messages d'erreur
3. Consulter la section Dépannage
4. Vérifier que tous les fichiers sont présents

## 🎉 Félicitations !

Si vous êtes arrivé ici, votre bot est installé et prêt !

**Bon trading ! 🚀📈**
