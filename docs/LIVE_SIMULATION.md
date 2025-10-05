# 🎮 Simulation en Temps Réel

Interface web interactive pour simuler le trading en temps réel avec contrôle de vitesse.

## 🚀 Démarrage Rapide

### 1. Installer les dépendances

```bash
npm install express socket.io
```

### 2. Lancer la simulation

```bash
npm run live
```

### 3. Ouvrir le navigateur

```
http://localhost:3000
```

## 📊 Interface

### Deux Graphiques

1. **Graphique 1H** (gauche)
   - Affiche les bougies 1 heure
   - Vue d'ensemble du marché
   - FVG 1H visible

2. **Graphique 1M** (droite)
   - Affiche les bougies 1 minute en temps réel
   - Mise à jour bougie par bougie
   - Affichage des ordres actifs

### Contrôles

- **▶️ Démarrer** : Lance la simulation
- **⏸️ Pause** : Met en pause
- **🔄 Reset** : Réinitialise tout
- **Vitesse** : Slider de 0.1x à 10x

### Statistiques en Direct

- **Capital** : Capital actuel
- **P&L** : Profit/Perte total
- **Trades** : Nombre de trades
- **Win Rate** : % de trades gagnants

### Affichage des Ordres

Quand une position est ouverte :

- **Ligne bleue** : Prix d'entrée
- **Ligne rouge pointillée** : Stop Loss
- **Ligne verte pointillée** : Take Profit
- **Panneau info** : Détails de la position (en bas à droite)

## ⚙️ Configuration

Modifiez `live.js` pour personnaliser :

```javascript
const simulator = new LiveSimulator({
  symbol: 'BTC/USDT',      // Paire à trader
  port: 3000,               // Port du serveur
  initialCapital: 10000,    // Capital de départ
  speed: 1,                 // Vitesse initiale
  strategyConfig: {
    higherTimeframe: '1h',
    lowerTimeframe: '1m',
    riskRewardRatio: 2,
    stopLossPercent: 0.5,
    commission: 0.001
  }
});
```

## 🎮 Utilisation

### Scénario typique

1. **Lancer** : `npm run live`
2. **Ouvrir** : http://localhost:3000
3. **Observer** : Les graphiques se chargent
4. **Démarrer** : Cliquer sur ▶️
5. **Accélérer** : Bouger le slider de vitesse
6. **Observer** : Les ordres apparaissent automatiquement

### Contrôle de la Vitesse

- **0.1x** : Très lent (1 bougie toutes les 10 secondes)
- **1.0x** : Normal (1 bougie par seconde)
- **5.0x** : Rapide (5 bougies par seconde)
- **10.0x** : Très rapide (10 bougies par seconde)

### Pause et Reprise

- Cliquez sur **⏸️ Pause** pour arrêter
- Cliquez sur **▶️ Démarrer** pour reprendre
- La simulation reprend exactement où elle s'est arrêtée

### Reset

- Cliquez sur **🔄 Reset** pour tout réinitialiser
- Les données sont rechargées
- Le capital revient à la valeur initiale
- Tous les trades sont effacés

## 📈 Détails Techniques

### Architecture

```
┌─────────────┐
│   Browser   │
│  (Client)   │
└──────┬──────┘
       │ WebSocket
       │ (Socket.IO)
       ▼
┌─────────────┐
│   Server    │
│  (Node.js)  │
│             │
│ ├─ Express  │
│ ├─ Socket.IO│
│ └─ Strategy │
└─────────────┘
```

### Flux de Données

1. **Chargement** : Récupération des données historiques
2. **Connexion** : Client se connecte via WebSocket
3. **Simulation** : Boucle bougie par bougie
4. **Événements** : Envoi en temps réel au client
5. **Affichage** : Mise à jour des graphiques

### Événements Socket.IO

**Client → Serveur :**
- `start` : Démarrer la simulation
- `pause` : Mettre en pause
- `reset` : Réinitialiser
- `set-speed` : Changer la vitesse

**Serveur → Client :**
- `initial-state` : État initial
- `new-candle` : Nouvelle bougie
- `new-order` : Nouvel ordre
- `close-order` : Fermeture d'ordre
- `simulation-complete` : Fin de simulation

## 🎨 Personnalisation

### Changer les Couleurs

Modifiez `public/live.html` :

```css
.stat-value.positive {
    color: #26a69a; /* Vert */
}

.stat-value.negative {
    color: #ef5350; /* Rouge */
}
```

### Ajouter des Indicateurs

Dans `liveSimulator.js`, ajoutez vos indicateurs :

```javascript
// Exemple : Ajouter une SMA
const sma20 = calculateSMA(candles, 20);
socket.emit('indicator', { name: 'SMA20', value: sma20 });
```

### Modifier le Nombre de Bougies Affichées

Dans `public/live.html` :

```javascript
// Garder seulement les X dernières bougies
if (currentCandles1m.length > 200) {  // Changer 200
    currentCandles1m.shift();
}
```

## 🐛 Dépannage

### Le serveur ne démarre pas

```bash
# Vérifier que le port 3000 est libre
lsof -i :3000

# Ou changer le port dans live.js
port: 3001
```

### Les graphiques ne s'affichent pas

1. Vérifier la console du navigateur (F12)
2. Vérifier que Socket.IO est connecté
3. Recharger la page (Ctrl+R)

### La simulation est trop lente

1. Augmenter la vitesse avec le slider
2. Réduire le nombre de bougies affichées
3. Vérifier la connexion internet (données en cache)

### Erreur "Cannot find module"

```bash
npm install express socket.io
```

## 💡 Conseils

### Pour le Développement

- Utilisez une vitesse de 5x-10x pour tester rapidement
- Mettez en pause pour analyser un ordre
- Utilisez Reset pour tester différentes configurations

### Pour la Démonstration

- Utilisez une vitesse de 1x-2x pour une démo réaliste
- Activez le plein écran (F11)
- Préparez plusieurs scénarios intéressants

### Pour l'Analyse

- Mettez en pause quand un ordre est placé
- Observez les niveaux SL/TP
- Notez les patterns qui fonctionnent

## 🚀 Améliorations Futures

### Fonctionnalités Possibles

- ✅ Multi-symboles (plusieurs paires en même temps)
- ✅ Enregistrement vidéo de la simulation
- ✅ Export des trades en CSV
- ✅ Replay d'une simulation
- ✅ Mode "Step by Step" (bougie par bougie manuel)
- ✅ Annotations sur les graphiques
- ✅ Alertes sonores sur les ordres
- ✅ Dashboard avec plusieurs stratégies

## 📚 Exemples

### Exemple 1 : Test Rapide

```bash
# Lancer
npm run live

# Dans le navigateur
# 1. Cliquer sur Démarrer
# 2. Mettre la vitesse à 10x
# 3. Observer les résultats en quelques minutes
```

### Exemple 2 : Analyse Détaillée

```bash
# Lancer
npm run live

# Dans le navigateur
# 1. Cliquer sur Démarrer
# 2. Vitesse à 1x
# 3. Pause quand un ordre apparaît
# 4. Analyser les niveaux
# 5. Reprendre
```

### Exemple 3 : Démonstration

```bash
# Lancer
npm run live

# Dans le navigateur
# 1. F11 pour plein écran
# 2. Démarrer à vitesse 2x
# 3. Expliquer la stratégie en direct
```

## 🎓 Conclusion

La simulation en temps réel permet de :

✅ Visualiser la stratégie en action  
✅ Comprendre le timing des entrées  
✅ Voir les niveaux SL/TP en temps réel  
✅ Tester rapidement différentes configurations  
✅ Faire des démonstrations interactives  

**Amusez-vous bien ! 🎮📈**
